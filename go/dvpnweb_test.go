package dvpnweb

import (
	"io"
	"strings"
	"testing"
)

func TestVersion(t *testing.T) {
	v, err := Version()
	if err != nil {
		t.Fatal(err)
	}
	if v == "" {
		t.Fatal("empty version")
	}
}

func TestAssetsServeIndex(t *testing.T) {
	f, err := Assets.Open("/index.html")
	if err != nil {
		t.Skipf("no UI build embedded, run bin/go-assets.sh first: %v", err)
	}
	defer f.Close()
	b, err := io.ReadAll(f)
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(string(b), "<html") {
		t.Fatal("index.html does not look like html")
	}
}
