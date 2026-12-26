// Pang-developer lang: localhost:5173/photos. Hindi ito lalabas sa naka-publish na site.
import { useState } from "react"
import { shops, cuisines } from "../data/shops"
import Picture, { getPick, setPick, search, defaultQuery } from "./Picture"
import { primary, outline, input } from "./styles"

const fileName = (name) => `${name.toLowerCase().replaceAll("'", "").replaceAll(" ", "-")}.jpg`

function Row({ name, kind, onChange }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(() => defaultQuery(name))
  const [results, setResults] = useState(null)
  const [link, setLink] = useState("")
  const pick = getPick(name)

  async function find(text) {
    setResults("loading")
    setResults((await search(text.trim())).slice(0, 12))
  }

  function choose(photo) {
    setPick(name, photo)
    setOpen(false)
    onChange()
  }

  return (
    <li className="rounded-2xl border border-zinc-200 bg-white p-4">
      <div className="flex items-center gap-4">
        <Picture key={pick?.url ?? "auto"} name={name} kind={kind} className="h-24 w-28 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="font-bold">{name}</p>
          <p className="truncate text-sm text-zinc-500">{pick ? "✓ Pinili mo" : "Kusang hinanap"}</p>
        </div>
        <button onClick={() => { setOpen(!open); if (!open && !results) find(query) }} aria-expanded={open} className={outline}>{open ? "Isara" : "Palitan"}</button>
      </div>

      {open && (
        <div className="mt-4 border-t border-zinc-200 pt-4">
          <form onSubmit={(e) => { e.preventDefault(); find(query) }} className="flex gap-2">
            <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Hanapin" className={input} />
            <button className={primary}>Hanap</button>
          </form>
          {results === "loading" && <p className="mt-3 text-sm">Naghahanap...</p>}
          {Array.isArray(results) && results.length === 0 && <p className="mt-3 text-sm">Walang nakita. Subukan ang mas simpleng salita, hal. "fried chicken".</p>}
          {Array.isArray(results) && (
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {results.map((photo) => (
                <button key={photo.url} onClick={() => choose(photo)} title={photo.title} className="overflow-hidden rounded-lg ring-brand hover:ring-4">
                  <img src={photo.url} alt={photo.title} loading="lazy" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <form onSubmit={(e) => { e.preventDefault(); choose({ url: link.trim() }) }} className="mt-3 flex gap-2">
            <input value={link} onChange={(e) => setLink(e.target.value)} required placeholder="O i-paste ang link ng picture, o /images/pangalan.jpg" aria-label="Link ng picture" className={input} />
            <button className={outline}>Gamitin</button>
          </form>
          <p className="mt-2 text-xs text-zinc-500">Sariling file: ilagay sa public/images/ na may pangalang <b>{fileName(name)}</b></p>
          {pick && <button onClick={() => choose(null)} className="mt-2 text-sm underline">Ibalik sa dati</button>}
        </div>
      )}
    </li>
  )
}

export default function PhotoPicker() {
  const [group, setGroup] = useState("front")
  const [, setVersion] = useState(0)
  const shop = shops.find((entry) => String(entry.id) === group)
  const names = shop
    ? [...new Set([shop.name, ...shop.items.map(([name]) => name)])]
    : [...cuisines, ...shops.map((entry) => entry.name)]

  // Gumawa ng bagong picks.js na may lahat ng pinili
  function download() {
    const all = {}
    for (const name of new Set([...cuisines, ...shops.flatMap((entry) => [entry.name, ...entry.items.map(([item]) => item)])])) {
      if (getPick(name)) all[name] = getPick(name)
    }
    const text = `// Galing sa /photos page\nexport const picks = ${JSON.stringify(all, null, 2)}\n`
    const link = document.createElement("a")
    link.href = URL.createObjectURL(new Blob([text], { type: "text/javascript" }))
    link.download = "picks.js"
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="sticky top-0 z-30 bg-white shadow-sm">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3 px-5 py-3">
          <a href="/" className="mr-auto font-bold underline">Bumalik sa site</a>
          <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Restaurant" className="rounded-lg border border-zinc-300 bg-white px-3 py-2">
            <option value="front">Front page</option>
            {shops.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
          </select>
          <button onClick={download} className={primary}>I-download ang picks.js</button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-6">
        <p className="mb-4 text-sm text-zinc-600">Pindutin ang <b>Palitan</b>, tapos ang tamang picture. Pag tapos na, i-download ang picks.js at ipalit sa src/data.</p>
        <ul key={group} className="space-y-3">
          {names.map((name) => <Row key={name} name={name} kind={shop?.cuisine} onChange={() => setVersion((v) => v + 1)} />)}
        </ul>
      </main>
    </div>
  )
}