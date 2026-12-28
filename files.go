// Package lancients carries the game: what browsers load (client, shared) and the rules (server, shared).
// The program in cmd/lancients plays it, so whoever runs that needs no other file.
package lancients

import "embed"

//go:embed client server shared
var Files embed.FS
