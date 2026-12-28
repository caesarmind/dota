package main

import (
	"bufio"
	"crypto/sha1"
	"encoding/base64"
	"encoding/binary"
	"errors"
	"io"
	"net"
	"net/http"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

// A small RFC 6455 WebSocket server (text frames, ping and pong, fragments), with the limits of server/ws.js.

const (
	maxMessage = 64 << 10         // clients only ever send small commands
	maxBacklog = 4 << 20          // bytes waiting for a client; beyond that it cannot keep up and is dropped
	pingEvery  = 5 * time.Second  // browsers answer on their own
	deadAfter  = 11 * time.Second // without any sign of life
)

const (
	opContinue = 0
	opText     = 1
	opClose    = 8
	opPing     = 9
	opPong     = 10
)

type conn struct {
	net      net.Conn
	in       *bufio.Reader
	lastSeen atomic.Int64 // Unix time in milliseconds

	mu      sync.Mutex
	queue   []byte        // frames that wait to be sent
	backlog int           // bytes in queue, plus those being sent right now
	closing bool          // send what is in queue, then hang up
	wake    chan struct{} // tells write that queue or closing changed
}

// accept turns a request into a WebSocket connection. It answers the request itself if that is impossible.
func accept(w http.ResponseWriter, r *http.Request) (*conn, bool) {
	key := r.Header.Get("Sec-WebSocket-Key")
	if key == "" || !strings.EqualFold(r.Header.Get("Upgrade"), "websocket") {
		http.Error(w, "Bad request", http.StatusBadRequest)
		return nil, false
	}
	sock, rw, err := http.NewResponseController(w).Hijack()
	if err != nil {
		http.Error(w, "Bad request", http.StatusBadRequest)
		return nil, false
	}
	sock.SetDeadline(time.Time{})
	sum := sha1.Sum([]byte(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"))
	c := &conn{net: sock, in: rw.Reader, wake: make(chan struct{}, 1)}
	c.lastSeen.Store(time.Now().UnixMilli())
	c.put([]byte("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " +
		base64.StdEncoding.EncodeToString(sum[:]) + "\r\n\r\n"))
	go c.write()
	return c, true
}

func (c *conn) send(text string)       { c.put(frame(opText, []byte(text))) }
func (c *conn) terminate()             { c.net.Close() } // without a goodbye
func (c *conn) silence() time.Duration { return time.Since(time.UnixMilli(c.lastSeen.Load())) }

// put queues bytes for the client. It never waits, so one slow client cannot hold up the match.
func (c *conn) put(b []byte) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.closing {
		return
	}
	if c.backlog > maxBacklog {
		b, c.closing = closeFrame(1013, "too slow"), true
	}
	c.queue = append(c.queue, b...)
	c.backlog += len(b)
	c.signal()
}

// hangUp says goodbye and closes the connection.
func (c *conn) hangUp(code uint16, reason string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if !c.closing {
		c.queue, c.closing = append(c.queue, closeFrame(code, reason)...), true
		c.signal()
	}
}

func (c *conn) signal() {
	select {
	case c.wake <- struct{}{}:
	default: // write has not looked at the last signal yet
	}
}

// write sends what is queued until the connection ends.
func (c *conn) write() {
	defer c.net.Close()
	ping := time.NewTicker(pingEvery)
	defer ping.Stop()
	for {
		select {
		case <-c.wake:
		case <-ping.C:
			// a pulled network cable never closes a connection, so look for signs of life
			if c.silence() > deadAfter {
				return
			}
			c.put(frame(opPing, nil))
		}
		c.mu.Lock()
		out, last := c.queue, c.closing
		c.queue = nil
		c.mu.Unlock()
		c.net.SetWriteDeadline(time.Now().Add(deadAfter))
		if _, err := c.net.Write(out); err != nil || last {
			return
		}
		c.mu.Lock()
		c.backlog -= len(out)
		c.mu.Unlock()
	}
}

// read passes every text message on and returns when the connection has ended.
func (c *conn) read(message func(string)) {
	defer c.net.Close()
	var parts []byte // of a message in several frames
	kind := -1       // of that message, -1 for none
	for {
		fin, op, data, err := c.readFrame()
		if err != nil {
			var bad violation
			if errors.As(err, &bad) {
				c.hangUp(bad.code, bad.text)
				c.drain()
			}
			return
		}
		switch op {
		case opPing:
			c.put(frame(opPong, data))
			continue
		case opPong:
			continue
		case opClose:
			c.hangUp(1000, "")
			c.drain()
			return
		case opContinue:
			if kind < 0 {
				c.hangUp(1002, "unexpected continuation")
				c.drain()
				return
			}
			parts = append(parts, data...)
		default:
			parts, kind = data, op
		}
		if len(parts) > maxMessage {
			c.hangUp(1009, "message too big")
			c.drain()
			return
		}
		if !fin {
			continue
		}
		if kind == opText {
			message(strings.ToValidUTF8(string(parts), "\uFFFD"))
		}
		parts, kind = nil, -1
	}
}

// drain waits until write has said goodbye and closed the connection.
func (c *conn) drain() { io.Copy(io.Discard, c.in) }

// violation is a breach of the protocol, answered with a close frame.
type violation struct {
	code uint16
	text string
}

func (v violation) Error() string { return v.text }

func (c *conn) readFrame() (fin bool, op int, data []byte, err error) {
	var head [14]byte
	if _, err = io.ReadFull(c.in, head[:2]); err != nil {
		return
	}
	c.lastSeen.Store(time.Now().UnixMilli())
	if head[0]&0x70 != 0 || head[1]&0x80 == 0 {
		err = violation{1002, "protocol error"} // reserved bits set, or an unmasked client frame
		return
	}
	size := uint64(head[1] & 0x7f)
	switch size {
	case 126:
		if _, err = io.ReadFull(c.in, head[2:4]); err != nil {
			return
		}
		size = uint64(binary.BigEndian.Uint16(head[2:]))
	case 127:
		if _, err = io.ReadFull(c.in, head[2:10]); err != nil {
			return
		}
		size = binary.BigEndian.Uint64(head[2:])
	}
	if size > maxMessage {
		err = violation{1009, "message too big"}
		return
	}
	mask := head[10:14]
	if _, err = io.ReadFull(c.in, mask); err != nil {
		return
	}
	data = make([]byte, size)
	if _, err = io.ReadFull(c.in, data); err != nil {
		return
	}
	for i := range data {
		data[i] ^= mask[i&3]
	}
	c.lastSeen.Store(time.Now().UnixMilli())
	return head[0]&0x80 != 0, int(head[0] & 0x0f), data, nil
}

// frame encodes an unmasked frame, as servers send them.
func frame(op byte, data []byte) []byte {
	b := append(make([]byte, 0, len(data)+10), 0x80|op)
	switch n := len(data); {
	case n < 126:
		b = append(b, byte(n))
	case n < 1<<16:
		b = binary.BigEndian.AppendUint16(append(b, 126), uint16(n))
	default:
		b = binary.BigEndian.AppendUint64(append(b, 127), uint64(n))
	}
	return append(b, data...)
}

func closeFrame(code uint16, reason string) []byte {
	return frame(opClose, append(binary.BigEndian.AppendUint16(nil, code), reason...))
}
