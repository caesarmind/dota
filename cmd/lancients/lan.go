package main

import (
	"net"
	"os"
	"regexp"
	"slices"
	"strings"
)

type address struct{ name, ip string }

var virtualName = regexp.MustCompile(`(?i)vEthernet|docker|virtual|vmware|vbox|wsl|br-`)

// virtual addresses belong to virtual machines and containers (192.168.56.x is VirtualBox's own network).
func (a address) virtual() bool {
	return virtualName.MatchString(a.name) || strings.HasPrefix(a.ip, "192.168.56.")
}

// lanAddresses lists where other computers can reach this one, the most likely ones first.
func lanAddresses() []address {
	var real, virtual []address
	cards, _ := net.Interfaces()
	for _, card := range cards {
		if card.Flags&net.FlagUp == 0 || card.Flags&net.FlagLoopback != 0 {
			continue
		}
		list, _ := card.Addrs()
		for _, a := range list {
			n, ok := a.(*net.IPNet)
			if !ok || n.IP.To4() == nil || n.IP.IsLinkLocalUnicast() {
				continue
			}
			if found := (address{card.Name, n.IP.String()}); found.virtual() {
				virtual = append(virtual, found)
			} else {
				real = append(real, found)
			}
		}
	}
	return slices.Concat(real, virtual)
}

func isWSL() bool {
	v, _ := os.ReadFile("/proc/version")
	return strings.Contains(strings.ToLower(string(v)), "microsoft")
}
