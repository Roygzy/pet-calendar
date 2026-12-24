//go:build windows

package main

import (
	"embed"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"time"
	"unsafe"
)

//go:embed web
var assets embed.FS

const host = "127.0.0.1:45237"
const site = "http://" + host + "/"

func alert(msg string) {
	str, _ := syscall.UTF16PtrFromString(msg)
	title, _ := syscall.UTF16PtrFromString("Pet Calendar 2027")
	syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(str)), uintptr(unsafe.Pointer(title)), 16)
}
func main() {
	var browser string
	for _, base := range []string{"ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"} {
		root := os.Getenv(base)
		if !filepath.IsAbs(root) {
			continue
		}
		for _, path := range []string{"Microsoft/Edge/Application/msedge.exe", "Google/Chrome/Application/chrome.exe"} {
			name := filepath.Join(root, path)
			if _, err := os.Stat(name); err == nil {
				browser = name
				break
			}
		}
		if browser != "" {
			break
		}
	}
	if browser == "" {
		alert("Install Microsoft Edge or Chrome first.\n请先安装 Edge 或 Chrome。")
		return
	}
	l, err := net.Listen("tcp4", host)
	if err != nil {
		alert("Calendar is open or port 45237 is busy.\n日历已打开，或端口 45237 被占用。")
		return
	}
	defer l.Close()
	root, _ := fs.Sub(assets, "web")
	files := http.FileServer(http.FS(root))
	srv := http.Server{ReadHeaderTimeout: 5 * time.Second, Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Host != host || r.Method != "GET" || r.Header.Get("Origin") != "" && r.Header.Get("Origin") != site[:len(site)-1] {
			http.Error(w, "Denied", 403)
			return
		}
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("Content-Security-Policy", "default-src 'self'; connect-src 'self' https:; frame-ancestors 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:")
		files.ServeHTTP(w, r)
	})}
	go srv.Serve(l)
	profile := filepath.Join(os.Getenv("LOCALAPPDATA"), "PetCalendarCommunity", "Profile")
	cmd := exec.Command(browser, "--app="+site, "--user-data-dir="+profile, "--no-first-run", "--disable-background-mode", "--no-default-browser-check", "--window-size=1120,790")
	if cmd.Run() != nil {
		alert("Browser closed unexpectedly.\n浏览器未能正常运行。")
	}
}
