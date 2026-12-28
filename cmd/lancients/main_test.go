package main

import (
	"bufio"
	"compress/gzip"
	"context"
	"encoding/binary"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"math"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	lancients "github.com/xsoroton/dota"
)

// host starts the whole program, except for its messages and the browser.
func host(t *testing.T) *httptest.Server {
	t.Helper()
	g, err := newGame(lancients.Files, []string{"http://192.0.2.1:8080"}, func(string) {})
	if err != nil {
		t.Fatal(err)
	}
	ctx, stop := context.WithCancel(context.Background())
	s := httptest.NewServer(handler(ctx, g, lancients.Files))
	ended := make(chan error, 1)
	go func() { ended <- g.run(ctx) }()
	t.Cleanup(func() {
		stop()
		s.CloseClientConnections()
		s.Close()
		if err := <-ended; err != nil {
			t.Errorf("the game stopped: %v", err)
		}
	})
	return s
}

func TestFiles(t *testing.T) {
	s := host(t)
	ask := func(method, path string, header ...string) (*http.Response, []byte) {
		r, _ := http.NewRequest(method, s.URL, nil)
		r.URL.Opaque = path // as it is, with all its dots
		for i := 0; i < len(header); i += 2 {
			r.Header.Set(header[i], header[i+1])
		}
		res, err := (&http.Transport{DisableCompression: true}).RoundTrip(r)
		if err != nil {
			t.Fatal(path, err)
		}
		defer res.Body.Close()
		body, _ := io.ReadAll(res.Body)
		return res, body
	}
	for path, kind := range map[string]string{
		"/": "text/html", "/client/main.js": "text/javascript", "/shared/heroes.js": "text/javascript", "/client/style.css": "text/css",
		"/favicon.ico": "image/svg+xml", "/client/sound/effects.bank": "application/octet-stream",
	} {
		if res, _ := ask("GET", path); res.StatusCode != 200 || !strings.HasPrefix(res.Header.Get("Content-Type"), kind) {
			t.Errorf("%s: %d %s", path, res.StatusCode, res.Header.Get("Content-Type"))
		}
	}
	for _, path := range []string{
		"/server/index.js", "/server/sim/world.js", "/package.json", "/client", "/client/", "/client/nothing.js", "/client/../server/index.js",
		"/client/..%2fserver/index.js", "/client/%2e%2e/server/index.js", "/client/..%5cserver%5cindex.js", "/%00", "/clientele/x.js",
	} {
		if res, body := ask("GET", path); res.StatusCode == 200 || strings.Contains(string(body), "import") {
			t.Errorf("%s: %d, %.40s", path, res.StatusCode, body)
		}
	}
	if res, _ := ask("POST", "/"); res.StatusCode != 405 {
		t.Errorf("POST: %d", res.StatusCode)
	}

	// large files travel compressed, and unchanged ones not at all
	for _, name := range []string{"client/style.css", "client/models.bin", "client/sound/effects.bank"} {
		want, _ := fs.ReadFile(lancients.Files, name)
		plain, body := ask("GET", "/"+name)
		if string(body) != string(want) || plain.ContentLength != int64(len(want)) || plain.Header.Get("Content-Encoding") != "" {
			t.Errorf("%s: plain answer is wrong", name)
		}
		small, body := ask("GET", "/"+name, "Accept-Encoding", "gzip, deflate, br")
		if strings.HasSuffix(name, ".bank") { // already compressed
			if string(body) != string(want) || small.Header.Get("Content-Encoding") != "" {
				t.Errorf("%s: should travel as it is", name)
			}
		} else {
			z, err := gzip.NewReader(strings.NewReader(string(body)))
			if err != nil || small.Header.Get("Content-Encoding") != "gzip" || len(body) > len(want)*6/10 {
				t.Fatalf("%s: not compressed well, %d of %d bytes, %v", name, len(body), len(want), err)
			}
			if unpacked, _ := io.ReadAll(z); string(unpacked) != string(want) {
				t.Errorf("%s: compressed answer is wrong", name)
			}
		}
		if again, body := ask("GET", "/"+name, "If-None-Match", small.Header.Get("ETag")); again.StatusCode != 304 || len(body) != 0 {
			t.Errorf("%s: %d for an unchanged file", name, again.StatusCode)
		}
		if head, body := ask("HEAD", "/"+name); head.StatusCode != 200 || len(body) != 0 || head.ContentLength != int64(len(want)) {
			t.Errorf("%s: HEAD %d, %d bytes", name, head.StatusCode, len(body))
		}
	}
}

// raw opens a WebSocket without any help, to send frames that a browser would not.
func raw(t *testing.T, s *httptest.Server) (net.Conn, *bufio.Reader) {
	t.Helper()
	c, err := net.Dial("tcp", s.Listener.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { c.Close() })
	c.SetDeadline(time.Now().Add(20 * time.Second))
	io.WriteString(c, "GET /ws HTTP/1.1\r\nHost: x\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==\r\nSec-WebSocket-Version: 13\r\n\r\n")
	in := bufio.NewReader(c)
	res, err := http.ReadResponse(in, nil)
	if err != nil {
		t.Fatal(err)
	}
	if res.StatusCode != 101 || res.Header.Get("Sec-WebSocket-Accept") != "s3pPLMBiTxaQ9kYGzzhZRbK+xOo=" { // from the RFC
		t.Fatal(res.Status, res.Header)
	}
	return c, in
}

// masked encodes a frame as clients send it. b0 holds the opcode and the flags.
func masked(b0 byte, data string) []byte {
	b := []byte{b0}
	switch n := len(data); {
	case n < 126:
		b = append(b, 0x80|byte(n))
	case n < 1<<16:
		b = binary.BigEndian.AppendUint16(append(b, 0x80|126), uint16(n))
	default:
		b = binary.BigEndian.AppendUint64(append(b, 0x80|127), uint64(n))
	}
	key := []byte{1, 2, 3, 4}
	b = append(b, key...)
	for i := range len(data) {
		b = append(b, data[i]^key[i&3])
	}
	return b
}

// next reads a frame from the server.
func next(in *bufio.Reader) (op byte, data []byte, err error) {
	var head [2]byte
	if _, err = io.ReadFull(in, head[:]); err != nil {
		return
	}
	size := uint64(head[1])
	if size == 126 {
		var n uint16
		err = binary.Read(in, binary.BigEndian, &n)
		size = uint64(n)
	} else if size == 127 {
		err = binary.Read(in, binary.BigEndian, &size)
	}
	if err != nil {
		return
	}
	data = make([]byte, size)
	_, err = io.ReadFull(in, data)
	return head[0] & 0x0f, data, err
}

func TestFrames(t *testing.T) {
	s := host(t)

	// a message in two parts with a ping in between, one byte at a time
	c, in := raw(t, s)
	hello := `{"t":"hello","name":"Frag"}`
	all := append(append(masked(0x01, hello[:7]), masked(0x89, "hi")...), masked(0x80, hello[7:])...)
	for _, b := range all {
		c.Write([]byte{b})
	}
	var pong, welcome bool
	for !pong || !welcome {
		op, data, err := next(in)
		if err != nil {
			t.Fatal(err)
		}
		pong = pong || op == opPong && string(data) == "hi"
		welcome = welcome || op == opText && strings.Contains(string(data), `"welcome"`) && strings.Contains(string(data), "Frag")
	}

	for name, bad := range map[string]struct {
		bytes []byte
		code  uint16
	}{
		"too big, by its head":    {[]byte{0x81, 0xff, 0, 0, 0, 0, 0x7f, 0, 0, 0, 0, 0, 0, 0}, 1009},
		"too big, in many parts":  {append(append(masked(0x01, strings.Repeat("a", 40000)), masked(0x00, strings.Repeat("b", 30000))...), masked(0x80, "")...), 1009},
		"not masked":              {[]byte{0x81, 0x02, 'h', 'i'}, 1002},
		"reserved bit":            {masked(0xc1, "hi"), 1002},
		"continuation of nothing": {masked(0x80, "hi"), 1002},
		"goodbye":                 {masked(0x88, "\x03\xe8"), 1000},
	} {
		t.Run(name, func(t *testing.T) {
			c, in := raw(t, s)
			go c.Write(bad.bytes)
			for {
				op, data, err := next(in)
				if err != nil {
					t.Fatal("no goodbye:", err)
				}
				if op == opClose {
					if code := binary.BigEndian.Uint16(data); code != bad.code {
						t.Errorf("closed with %d, not %d", code, bad.code)
					}
					break
				}
			}
			if _, _, err := next(in); err == nil {
				t.Error("still open after the goodbye")
			}
		})
	}
}

// player is a small client that keeps what a browser would keep.
type player struct {
	t     *testing.T
	c     net.Conn
	mu    sync.Mutex
	last  map[string]map[string]any // the latest message of each type
	units map[float64][]any         // id -> [head, values]
	me    map[string]any
	times []float64
	gone  bool
}

func join(t *testing.T, s *httptest.Server, name, token string) *player {
	t.Helper()
	c, in := raw(t, s)
	p := &player{t: t, c: c, last: map[string]map[string]any{}, units: map[float64][]any{}, me: map[string]any{}}
	go func() {
		for {
			op, data, err := next(in)
			if err != nil {
				p.mu.Lock()
				p.gone = true
				p.mu.Unlock()
				return
			}
			if op == opText {
				p.on(data)
			}
		}
	}()
	p.send(map[string]any{"t": "hello", "name": name, "token": token, "page": name})
	p.until("the lobby", func() bool { return p.last["lobby"] != nil })
	return p
}

func (p *player) send(m map[string]any) {
	b, _ := json.Marshal(m)
	p.c.Write(masked(0x81, string(b)))
}

func (p *player) on(data []byte) {
	var m map[string]any
	if err := json.Unmarshal(data, &m); err != nil {
		p.t.Errorf("not JSON: %v in %.80s", err, data)
		return
	}
	p.mu.Lock()
	defer p.mu.Unlock()
	kind := m["t"].(string)
	p.last[kind] = m
	if kind == "start" {
		p.units, p.me = map[float64][]any{}, map[string]any{}
	}
	if kind != "start" && kind != "s" {
		return
	}
	p.times = append(p.times, m["T"].(float64))
	fresh, _ := m["n"].([]any)
	for _, n := range fresh {
		u := n.([]any)
		p.units[u[0].([]any)[0].(float64)] = u
	}
	changed, _ := m["u"].([]any)
	for _, c := range changed {
		c := c.([]any)
		u := p.units[c[0].(float64)]
		if u == nil {
			p.t.Error("news about an unknown unit")
			continue
		}
		mask, i := int(c[1].(float64)), 2
		for f := range u[1].([]any) {
			if mask&(1<<f) != 0 {
				u[1].([]any)[f] = c[i]
				i++
			}
		}
	}
	removed, _ := m["r"].([]any)
	for _, id := range removed {
		delete(p.units, id.(float64))
	}
	private, _ := m["m"].(map[string]any)
	for k, v := range private {
		p.me[k] = v
	}
}

func (p *player) until(what string, ok func() bool) {
	p.t.Helper()
	for end := time.Now().Add(15 * time.Second); time.Now().Before(end); time.Sleep(5 * time.Millisecond) {
		p.mu.Lock()
		done := ok()
		p.mu.Unlock()
		if done {
			return
		}
	}
	p.t.Fatalf("timeout waiting for %s", what)
}

// heroes counts the visible heroes by team.
func (p *player) heroes() (count [2]int) {
	for _, u := range p.units {
		if head := u[0].([]any); head[1].(float64) == 0 { // K.HERO
			count[int(head[3].(float64))]++
		}
	}
	return
}

// own returns where the player's hero is.
func (p *player) own() (x, y float64) {
	for _, u := range p.units {
		if head := u[0].([]any); head[1].(float64) == 0 && head[4] == p.last["start"]["you"] {
			v := u[1].([]any)
			return v[0].(float64), v[1].(float64)
		}
	}
	return math.NaN(), math.NaN()
}

func TestMatch(t *testing.T) {
	s := host(t)
	ann := join(t, s, "Ann", "")
	ben := join(t, s, "Ben<script>", "")
	ann.until("both online", func() bool { return len(ann.last["lobby"]["online"].([]any)) == 2 })
	if urls := ann.last["lobby"]["urls"].([]any); len(urls) != 1 || urls[0] != "http://192.0.2.1:8080" {
		t.Error("addresses in the lobby:", urls)
	}
	if name := ben.last["welcome"]["name"]; name != "Benscript" {
		t.Error("name:", name)
	}
	ann.send(map[string]any{"t": "sit", "team": 0, "slot": 0})
	ben.send(map[string]any{"t": "sit", "team": 1, "slot": 2})
	ann.send(map[string]any{"t": "hero", "id": "boltz"})
	ann.send(map[string]any{"t": "fill", "diff": "easy"})
	ben.until("a seat", func() bool { return ben.last["lobby"]["seats"].([]any)[1].([]any)[2] != nil })
	ben.send(map[string]any{"t": "start"}) // only the host may start
	ann.until("ten seats", func() bool {
		n := 0
		for _, team := range ann.last["lobby"]["seats"].([]any) {
			for _, seat := range team.([]any) {
				if seat != nil {
					n++
				}
			}
		}
		return n == 10
	})
	if ann.last["lobby"]["playing"] != false {
		t.Error("Ben started the match")
	}
	ann.send(map[string]any{"t": "start"})
	for _, p := range []*player{ann, ben} {
		p.until("the match", func() bool { return p.last["start"] != nil && p.me["gold"] != nil && len(p.times) > 5 })
	}

	// fog of war: at the start everybody sees their own team only
	ann.until("her team", func() bool { return ann.heroes() == [2]int{5, 0} })
	ben.until("his team", func() bool { return ben.heroes() == [2]int{0, 5} })

	// orders arrive, and gold stays private
	x, y := ann.own()
	ann.send(map[string]any{"t": "o", "k": "move", "x": 2600, "y": 7400})
	ann.until("her hero to walk", func() bool { x1, y1 := ann.own(); return math.Hypot(x1-x, y1-y) > 200 })
	ann.send(map[string]any{"t": "o", "k": "buy", "id": "boots"})
	has := func(p *player) bool { b, _ := json.Marshal(p.me["inv"]); return strings.Contains(string(b), `"boots"`) }
	ann.until("boots", func() bool { return has(ann) })
	if has(ben) {
		t.Error("Ben got the boots as well")
	}

	// nonsense must not hurt the server
	for _, junk := range []string{`{"t":"o","k":"move","x":"a"}`, `{"t":"o","k":"cast","s":"__proto__"}`, `{"t":"o","k":"buy","id":"constructor"}`, `{"t":"o"}`, `not json`, `[1,2]`, `null`, "\xff\xfe"} {
		ann.c.Write(masked(0x81, junk))
	}

	// whoever comes back gets the hero back
	ann.c.Close()
	ben.until("Ann to leave", func() bool { return len(ben.last["lobby"]["online"].([]any)) == 1 })
	back := join(t, s, "Ann", ann.last["welcome"]["token"].(string))
	back.until("the match again", func() bool { return back.last["start"] != nil && back.me["inv"] != nil })
	if back.last["start"]["you"] != ann.last["start"]["you"] || !has(back) {
		t.Error("Ann did not get her hero back")
	}

	// the clock of the match runs as fast as the real one
	at, from := time.Now(), 0.0
	back.until("news", func() bool { from = back.times[len(back.times)-1]; return true })
	time.Sleep(2 * time.Second)
	back.until("more news", func() bool {
		speed := (back.times[len(back.times)-1] - from) / float64(time.Since(at).Milliseconds())
		if speed < 0.9 || speed > 1.1 {
			t.Errorf("the match runs at %.0f%% of its speed", speed*100)
		}
		return true
	})
}

func TestSlowClientIsDropped(t *testing.T) {
	ours, theirs := net.Pipe() // nobody reads at the other end
	defer theirs.Close()
	c := &conn{net: ours, in: bufio.NewReader(ours), wake: make(chan struct{}, 1)}
	c.lastSeen.Store(time.Now().UnixMilli())
	go c.write()
	text := strings.Repeat("x", 1<<20)
	for range 8 {
		c.send(text) // must not wait
	}
	c.mu.Lock()
	defer c.mu.Unlock()
	if !c.closing || c.backlog > maxBacklog+len(text)+20 {
		t.Errorf("closing: %v, %d bytes are waiting", c.closing, c.backlog)
	}
}

func TestGameNeedsNoNode(t *testing.T) {
	broken := patched{lancients.Files, "server/lobby.js", "import 'node:fs';\n"}
	if _, err := newGame(broken, nil, func(string) {}); err == nil || !strings.Contains(err.Error(), "only exists in Node") {
		t.Error("the message should say what is wrong:", err)
	}
	broken = patched{lancients.Files, "server/lobby.js", "nonsense();\n"}
	if _, err := newGame(broken, nil, func(string) {}); err == nil || !strings.Contains(err.Error(), "server/lobby.js:") {
		t.Error("the message should say where the error is:", err)
	}
}

func TestWhatGoProvides(t *testing.T) {
	g := &game{calls: make(chan func() error), timers: map[int]*timer{}}
	var log []string
	g.provide(nil, func(s string) { log = append(log, s) })
	ctx, stop := context.WithCancel(context.Background())
	defer stop()
	src := `
		const { log } = host;
		log(btoa('\x00\x7f\x80\xff') + btoa('') + btoa('a'));
		try { btoa('\u0100'); } catch (e) { log(e.message); }
		const r = crypto.getRandomValues(new Uint8Array(1000));
		log(String(r.length === 1000 && new Set(r.subarray(500)).size > 100));
		const never = setTimeout(() => log('never'), 5);
		clearTimeout(never); clearTimeout(undefined);
		const t = performance.now();
		setTimeout(() => log('third'), 20.5);
		setTimeout(() => log('first'), 0);
		setTimeout(() => log('second after' + (performance.now() - t < 15 ? ' a moment' : ' too long')));
		setTimeout(() => { const ms = performance.now() - t; log(ms > 29 && ms < 60 ? 'on time' : 'after ' + ms + ' ms'); throw new Error('stop'); }, 30);
	`
	if s, err := g.vm.ParseScript(ctx, "test.js", src); err != nil {
		t.Fatal(err)
	} else if _, err := s.Evaluate(ctx); err != nil {
		t.Fatal(explain(err))
	}
	if err := g.run(ctx); err == nil || !strings.Contains(err.Error(), "stop") || !strings.Contains(err.Error(), "test.js:") {
		t.Error("an error in the JavaScript should end the game and say where it happened:", err)
	}
	want := []string{"AH+A/w==YQ==", "btoa: a character does not fit into one byte", "true", "first", "second after a moment", "third", "on time"}
	if strings.Join(log, "|") != strings.Join(want, "|") {
		t.Errorf("%q", log)
	}
}

// patched puts something in front of one file.
type patched struct {
	fs.FS
	name, front string
}

func (p patched) ReadFile(name string) ([]byte, error) {
	b, err := fs.ReadFile(p.FS, name)
	if name == p.name && err == nil {
		b = append([]byte(p.front), b...)
	}
	return b, err
}

func TestPorts(t *testing.T) {
	port := func(l net.Listener) int { return l.Addr().(*net.TCPAddr).Port }
	other := httptest.NewServer(http.NotFoundHandler())
	defer other.Close()
	if _, err := listen("127.0.0.1", port(other.Listener)); err == nil || !strings.Contains(err.Error(), "try --port=") {
		t.Error("the wanted port is taken:", err)
	}
	l, err := firstFree("127.0.0.1", port(other.Listener))
	if err != nil {
		t.Fatal(err)
	}
	defer l.Close()
	if port(l) <= port(other.Listener) {
		t.Errorf("took port %d although %d is in use", port(l), port(other.Listener))
	}
	running := port(host(t).Listener)
	var already alreadyRunning
	if _, err := firstFree("127.0.0.1", running); !errors.As(err, &already) || already.url != fmt.Sprintf("http://localhost:%d", running) {
		t.Error("started twice:", err)
	}
}

func TestAddresses(t *testing.T) {
	for a, virtual := range map[address]bool{
		{"Ethernet", "192.168.1.20"}: false, {"wlan0", "10.0.0.7"}: false, {"en0", "172.20.10.2"}: false,
		{"vEthernet (WSL (Hyper-V firewall))", "172.27.0.1"}: true, {"docker0", "172.17.0.1"}: true, {"Ethernet 2", "192.168.56.1"}: true, {"br-5f1c", "172.18.0.1"}: true,
	} {
		if a.virtual() != virtual {
			t.Errorf("%v: virtual is %v", a, !virtual)
		}
	}
	last := false
	for _, a := range lanAddresses() {
		t.Logf("%s (%s)", a.ip, a.name)
		if ip := net.ParseIP(a.ip); ip.To4() == nil || ip.IsLoopback() || ip.IsLinkLocalUnicast() {
			t.Errorf("%s is no use to others", a.ip)
		}
		if last && !a.virtual() {
			t.Errorf("%s should come before the virtual ones", a.ip)
		}
		last = a.virtual()
	}
}
