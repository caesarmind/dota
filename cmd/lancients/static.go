package main

import (
	"bytes"
	"compress/gzip"
	"crypto/sha256"
	"encoding/hex"
	"hash"
	"io"
	"io/fs"
	"net/http"
	"path"
	"strconv"
	"strings"
	"sync"
)

// Serves the browser client from the files inside the program, with the rules of server/static.js.

var types = map[string]string{
	".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
	".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".ico": "image/x-icon",
}

// packable files are worth compressing: the models shrink to less than half, which matters over Wi-Fi.
var packable = map[string]bool{".html": true, ".js": true, ".css": true, ".svg": true, ".json": true, ".bin": true}

type static struct {
	files fs.FS
	known sync.Map // name -> func() *page
}

type page struct {
	etag   string
	packed []byte // compressed, nil if that is not worth it
}

// public tells whether a file may be reached from the network. The rules of the match stay in the program.
func public(name string) bool {
	return strings.HasPrefix(name, "client/") || strings.HasPrefix(name, "shared/")
}

// page reads and compresses a file once. It returns nil if there is no such file.
func (s *static) page(name string) *page {
	load, ok := s.known.Load(name)
	if !ok {
		if info, err := fs.Stat(s.files, name); err != nil || info.IsDir() {
			return nil
		}
		load, _ = s.known.LoadOrStore(name, sync.OnceValue(func() *page { return s.read(name) }))
	}
	return load.(func() *page)()
}

func (s *static) read(name string) *page {
	f, err := s.files.Open(name)
	if err != nil {
		return nil
	}
	defer f.Close()
	sum := sha256.New()
	if !packable[path.Ext(name)] {
		io.Copy(sum, f)
		return &page{etag: tag(sum)}
	}
	var b bytes.Buffer
	z := gzip.NewWriter(&b)
	io.Copy(io.MultiWriter(sum, z), f)
	z.Close()
	return &page{etag: tag(sum), packed: bytes.Clone(b.Bytes())}
}

func tag(sum hash.Hash) string { return `W/"` + hex.EncodeToString(sum.Sum(nil)[:8]) + `"` }

// warmUp compresses everything, so that the first visitor does not have to wait for it.
func (s *static) warmUp() {
	fs.WalkDir(s.files, ".", func(name string, d fs.DirEntry, err error) error {
		if err == nil && !d.IsDir() && public(name) && packable[path.Ext(name)] {
			s.page(name)
		}
		return nil
	})
}

func (s *static) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}
	name := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
	switch name {
	case "":
		name = "client/index.html"
	case "favicon.ico":
		name = "client/icon.svg"
	}
	var p *page
	if public(name) && fs.ValidPath(name) {
		p = s.page(name)
	}
	if p == nil {
		http.Error(w, "Not found", http.StatusNotFound)
		return
	}
	h := w.Header()
	h.Set("Content-Type", "application/octet-stream")
	if t := types[path.Ext(name)]; t != "" {
		h.Set("Content-Type", t)
	}
	h.Set("Cache-Control", "no-cache")
	h.Set("ETag", p.etag)
	h.Set("X-Content-Type-Options", "nosniff")
	if p.packed != nil {
		h.Set("Vary", "Accept-Encoding")
	}
	if r.Header.Get("If-None-Match") == p.etag {
		w.WriteHeader(http.StatusNotModified)
		return
	}
	if p.packed != nil && strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") {
		h.Set("Content-Encoding", "gzip")
		h.Set("Content-Length", strconv.Itoa(len(p.packed)))
		w.Write(p.packed)
		return
	}
	f, err := s.files.Open(name)
	if err != nil {
		http.Error(w, "Not found", http.StatusNotFound)
		return
	}
	defer f.Close()
	if info, err := f.Stat(); err == nil {
		h.Set("Content-Length", strconv.FormatInt(info.Size(), 10))
	}
	io.Copy(w, f)
}
