package main

import (
	"os/exec"
	"syscall"
	"time"
	"unsafe"
)

var (
	kernel32              = syscall.NewLazyDLL("kernel32.dll")
	getConsoleProcessList = kernel32.NewProc("GetConsoleProcessList")
	performanceCounter    = kernel32.NewProc("QueryPerformanceCounter")
	ticksPerSecond        = func() (n int64) {
		kernel32.NewProc("QueryPerformanceFrequency").Call(uintptr(unsafe.Pointer(&n)))
		return
	}()
)

// clock returns the time since some moment in the past. On Windows time.Now moves in steps of up to 10 ms, this does not.
func clock() time.Duration {
	var n int64
	performanceCounter.Call(uintptr(unsafe.Pointer(&n)))
	return time.Duration(float64(n) / float64(ticksPerSecond) * float64(time.Second))
}

func openBrowser(url string) { exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start() }

// ownWindow tells whether the program was started with a double click. Its window then disappears as soon as it ends.
func ownWindow() bool {
	var list [2]uint32
	n, _, _ := getConsoleProcessList.Call(uintptr(unsafe.Pointer(&list[0])), uintptr(len(list)))
	return n == 1
}
