package dvpnweb

import (
	"embed"
	"encoding/json"
	"io/fs"
	"net/http"
)

//go:embed all:assets
var embedded embed.FS

//go:embed version.json
var versionJSON []byte

var Assets http.FileSystem = http.FS(mustSub(embedded, "assets"))

type UIVersion struct {
	Version string `json:"version"`
}

func Version() (string, error) {
	var v UIVersion
	err := json.Unmarshal(versionJSON, &v)
	return v.Version, err
}

func mustSub(f fs.FS, dir string) fs.FS {
	sub, err := fs.Sub(f, dir)
	if err != nil {
		panic(err)
	}
	return sub
}
