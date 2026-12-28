package main

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"errors"
	"fmt"
	"io/fs"
	"path"
	"strings"
	"time"

	"github.com/hajimehoshi/ekuma"
)

// game runs the server's JavaScript, the same files that Node runs. Node gives them a clock, timers, random numbers and
// connections; here that comes from Go. JavaScript only ever runs on the goroutine of run.
type game struct {
	vm     ekuma.VM
	calls  chan func() error
	timers map[int]*timer
	lastID int // of timers and connections
	conns  map[int]*conn

	opened, received, closed ekuma.Value // functions of server/embedded.js
}

type timer struct {
	id int
	at time.Time
	fn ekuma.Value
}

// newGame loads the game. urls are the addresses the lobby shows for other players.
func newGame(files fs.FS, urls []string, log func(string)) (*game, error) {
	g := &game{calls: make(chan func() error, 64), timers: map[int]*timer{}, conns: map[int]*conn{}}
	g.provide(urls, log)
	exports, err := g.load(files, "server/embedded.js")
	if err != nil {
		return nil, explain(err)
	}
	for name, v := range map[string]*ekuma.Value{"opened": &g.opened, "received": &g.received, "closed": &g.closed} {
		if *v, err = exports.Get(context.Background(), name); err != nil {
			return nil, explain(err)
		}
	}
	return g, nil
}

// load runs a JavaScript module with everything it imports and returns what it exports.
func (g *game) load(files fs.FS, entry string) (exports ekuma.Value, err error) {
	modules := map[string]*ekuma.Module{}
	read := func(ctx context.Context, name string) (*ekuma.Module, error) {
		if m := modules[name]; m != nil {
			return m, nil
		}
		src, err := fs.ReadFile(files, name)
		if err != nil {
			return nil, err
		}
		m, err := g.vm.ParseModule(ctx, name, string(src))
		if err != nil {
			return nil, fmt.Errorf("%s: %w", name, err)
		}
		modules[name] = m
		return m, nil
	}
	g.vm.SetModuleLoader(func(ctx context.Context, req ekuma.ModuleRequest) (*ekuma.Module, error) {
		if !strings.HasPrefix(req.Specifier, ".") {
			return nil, fmt.Errorf("%s imports %q, which only exists in Node", req.ReferrerName, req.Specifier)
		}
		return read(ctx, path.Join(path.Dir(req.ReferrerName), req.Specifier))
	})
	ctx := context.Background()
	m, err := read(ctx, entry)
	if err != nil {
		return exports, err
	}
	done, err := m.Evaluate(ctx)
	if err != nil {
		return exports, err
	}
	if state, reason := done.PromiseState(); state != ekuma.PromiseFulfilled {
		return exports, &ekuma.ScriptError{Value: reason}
	}
	return m.Namespace(ctx)
}

// provide sets the globals that the JavaScript expects: those that Node and browsers have, and `host` for embedded.js.
func (g *game) provide(urls []string, log func(string)) {
	ctx := context.Background()
	set := func(name string, v any) {
		if err := g.vm.Global().Set(ctx, name, v); err != nil {
			panic(err) // a fresh global object accepts everything
		}
	}
	fn := func(f func(args []ekuma.Value) any) ekuma.Func {
		return func(_ context.Context, _ ekuma.Value, args []ekuma.Value) (any, error) { return f(args), nil }
	}
	list := make([]any, len(urls))
	for i, u := range urls {
		list[i] = u
	}

	set("performance", map[string]any{
		"now": fn(func([]ekuma.Value) any { return float64(clock()) / float64(time.Millisecond) }),
	})
	set("setTimeout", fn(func(args []ekuma.Value) any {
		at := time.Now()
		if len(args) > 1 && args[1].Type() == ekuma.TypeNumber {
			at = at.Add(time.Duration(args[1].Float() * float64(time.Millisecond)))
		}
		g.lastID++
		g.timers[g.lastID] = &timer{g.lastID, at, args[0]}
		return g.lastID
	}))
	set("clearTimeout", fn(func(args []ekuma.Value) any {
		if len(args) > 0 && args[0].Type() == ekuma.TypeNumber {
			delete(g.timers, args[0].Int())
		}
		return ekuma.Undefined()
	}))
	set("crypto", map[string]any{
		"getRandomValues": ekuma.Func(func(ctx context.Context, _ ekuma.Value, args []ekuma.Value) (any, error) {
			size, err := args[0].Get(ctx, "byteLength")
			if err != nil {
				return nil, err
			}
			b := make([]byte, size.Int())
			rand.Read(b)
			ekuma.CopyBytesToJS(args[0], b)
			return args[0], nil
		}),
	})
	set("btoa", ekuma.Func(func(_ context.Context, _ ekuma.Value, args []ekuma.Value) (any, error) {
		text := args[0].String()
		b := make([]byte, 0, len(text))
		for _, r := range text {
			if r > 255 {
				return nil, errors.New("btoa: a character does not fit into one byte")
			}
			b = append(b, byte(r))
		}
		return base64.StdEncoding.EncodeToString(b), nil
	}))
	set("host", map[string]any{
		"urls": list,
		"log": fn(func(args []ekuma.Value) any {
			log(args[0].String())
			return ekuma.Undefined()
		}),
		"send": fn(func(args []ekuma.Value) any {
			if c := g.conns[args[0].Int()]; c != nil {
				c.send(args[1].String())
			}
			return ekuma.Undefined()
		}),
		"drop": fn(func(args []ekuma.Value) any {
			if c := g.conns[args[0].Int()]; c != nil {
				c.terminate()
			}
			return ekuma.Undefined()
		}),
		"silence": fn(func(args []ekuma.Value) any {
			if c := g.conns[args[0].Int()]; c != nil {
				return float64(c.silence()) / float64(time.Millisecond)
			}
			return 0
		}),
	})
}

// run plays until ctx ends or the JavaScript fails.
func (g *game) run(ctx context.Context) error {
	wake := time.NewTimer(0)
	defer wake.Stop()
	for {
		next := g.nextTimer()
		if next != nil {
			wake.Reset(time.Until(next.at))
		} else {
			wake.Stop()
		}
		var err error
		select {
		case <-ctx.Done():
			return nil
		case f := <-g.calls:
			err = f()
		case <-wake.C:
			if next != nil {
				delete(g.timers, next.id)
				_, err = next.fn.Invoke(context.Background())
			}
		}
		if err != nil {
			return explain(err)
		}
	}
}

func (g *game) nextTimer() *timer {
	var next *timer
	for _, t := range g.timers {
		if next == nil || t.at.Before(next.at) || t.at.Equal(next.at) && t.id < next.id {
			next = t
		}
	}
	return next
}

// serve reports a connection and everything it says to the game, until it ends.
func (g *game) serve(ctx context.Context, c *conn) {
	do := func(f func() error) {
		select {
		case g.calls <- f:
		case <-ctx.Done():
			c.terminate()
		}
	}
	var id int
	do(func() error {
		g.lastID++
		id = g.lastID
		g.conns[id] = c
		_, err := g.opened.Invoke(context.Background(), id)
		return err
	})
	c.read(func(text string) {
		do(func() error {
			_, err := g.received.Invoke(context.Background(), id, text)
			return err
		})
	})
	do(func() error {
		delete(g.conns, id)
		_, err := g.closed.Invoke(context.Background(), id)
		return err
	})
}

// explain adds where in the JavaScript an error happened.
func explain(err error) error {
	var script *ekuma.ScriptError
	if errors.As(err, &script) && script.Value.Type() == ekuma.TypeObject {
		if stack, e := script.Value.Get(context.Background(), "stack"); e == nil && stack.Type() == ekuma.TypeString {
			return errors.New(stack.String())
		}
	}
	return err
}
