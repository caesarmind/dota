//go:build !windows

package main

import (
	"os"
	"os/exec"
	"runtime"
	"time"
)

var started = time.Now()

// clock returns the time since some moment in the past.
func clock() time.Duration { return time.Since(started) }

func openBrowser(url string) {
	switch {
	case runtime.GOOS == "darwin":
		exec.Command("open", url).Start()
	case os.Getenv("DISPLAY") != "" || os.Getenv("WAYLAND_DISPLAY") != "": // a desktop, not a server
		exec.Command("xdg-open", url).Start()
	}
}

func ownWindow() bool { return false } // elsewhere the window stays open
