import fs from "fs"
import path from "path"

const walk = (d) => fs.readdirSync(d, { withFileTypes: true })
  .flatMap((e) => e.isDirectory() ? walk(d + "/" + e.name) : [d + "/" + e.name])
const files = walk("src")
const known = new Set(files)
let bad = 0

for (const f of files.filter((f) => /\.jsx?$/.test(f)))
  for (const [, s] of fs.readFileSync(f, "utf8").matchAll(/(?:from|import)\s*\(?\s*["'](\.[^"']+)["']/g)) {
    const b = path.posix.join(path.posix.dirname(f), s)
    if (!["", ".js", ".jsx", "/index.js", "/index.jsx"].some((x) => known.has(b + x))) {
      console.log(f, "->", s)
      bad++
    }
  }

console.log(bad ? bad + " maling import" : "OK ang lahat ng import")