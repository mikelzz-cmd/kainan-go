import { useEffect, useRef, useState } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { primary, input } from "./styles"

// Libreng OpenStreetMap at Nominatim: pang-demo at kaunting gamit lang.
// Para sa totoong negosyo, gumamit ng bayad na map at geocoding service.
const api = "https://nominatim.openstreetmap.org"
const fallback = [14.6344, 121.0353] // Timog Ave, Quezon City

export default function LocationPicker({ address, position, onClose, onSave, places = [], onPick }) {
  const dialog = useRef(null)
  const box = useRef(null)
  const map = useRef(null)
  const request = useRef(0) // para ang pinakahuling sagot lang ang gagamitin
  const [text, setText] = useState(address)
  const [status, setStatus] = useState("")
  const [pinned, setPinned] = useState(Boolean(position))

  async function lookup(path) {
    const id = ++request.current
    setStatus("Finding location...")
    try {
      const response = await fetch(`${api}${path}`)
      if (!response.ok) throw new Error()
      const data = await response.json()
      if (id !== request.current) return null
      setStatus("")
      return data
    } catch {
      if (id === request.current) setStatus("The map search is not responding. You can still type your address and move the pin.")
      return null
    }
  }

  async function describe({ lat, lng }) {
    setPinned(true)
    const data = await lookup(`/reverse?format=json&lat=${lat}&lon=${lng}`)
    if (data?.display_name) setText(data.display_name)
  }

  async function search() {
    if (!text.trim()) return
    const data = await lookup(`/search?format=json&limit=1&countrycodes=ph&q=${encodeURIComponent(text.trim())}`)
    if (!data) return
    if (!data[0]) return setStatus("Address not found. Try a street and city, or move the map.")
    map.current.setView([data[0].lat, data[0].lon], 17)
    setPinned(true)
  }

  function useMyLocation() {
    const fail = () => setStatus("We could not get your location. Please search or move the map.")
    if (!navigator.geolocation) return fail()
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const point = { lat: coords.latitude, lng: coords.longitude }
      map.current?.setView(point, 17)
      describe(point)
    }, fail)
  }

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
    const view = L.map(box.current, { center: position ?? fallback, zoom: 17, zoomControl: false, scrollWheelZoom: "center" })
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }).addTo(view)
    L.control.zoom({ position: "bottomright" }).addTo(view)
    view.on("dragend", () => describe(view.getCenter()))
    view.on("click", (event) => { view.panTo(event.latlng); describe(event.latlng) })
    map.current = view
    view.invalidateSize()
    if (!position && address.trim()) search()
    return () => view.remove()
  }, [])

  function submit() {
    const { lat, lng } = map.current.getCenter()
    onSave(text.trim(), [lat, lng])
  }

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="location-title" className="m-auto max-h-[95vh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-2xl p-0 backdrop:bg-black/60">
      <div className="p-5 md:p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 id="location-title" className="text-2xl font-extrabold">What's your exact location?</h2>
          <button onClick={onClose} aria-label="Close" className="text-3xl leading-none">×</button>
        </div>
        <p className="mt-2 text-zinc-600">Move the map so the pin is on your door. This helps the rider find you.</p>

        {places.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {places.map((place) => (
              <button type="button" key={place.id} onClick={() => onPick(place)} title={place.text} className="max-w-full truncate rounded-full border border-zinc-300 px-4 py-2 text-sm hover:border-brand hover:bg-tint">
                <b>{place.label}</b> <span className="text-zinc-500">{place.text.split(",")[0]}</span>
              </button>
            ))}
          </div>
        )}

        <form onSubmit={(e) => { e.preventDefault(); search() }} className="mt-4 flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter your address" aria-label="Enter your address" className={input} />
          <button className={primary}>Search</button>
        </form>
        <button onClick={useMyLocation} className="mt-3 text-sm font-bold text-brand">Use my current location</button>
        {status && <p role="status" className="mt-1 text-sm text-zinc-600">{status}</p>}

        <div className="relative isolate mt-3 h-80">
          <div ref={box} className="h-full w-full rounded-xl" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-[1000] flex -translate-x-1/2 -translate-y-full flex-col items-center">
            <span className="whitespace-nowrap rounded-lg bg-zinc-800 px-4 py-3 text-sm font-semibold text-white shadow-lg">We'll deliver here</span>
            <span className="-mt-1.5 h-3 w-3 rotate-45 bg-zinc-800" />
            <span className="mt-1 h-5 w-5 rounded-full border-4 border-white bg-brand shadow" />
            <span className="h-3 w-0.5 bg-brand" />
          </div>
        </div>
      </div>
      <div className="sticky bottom-0 flex justify-end border-t border-zinc-200 bg-white p-4">
        <button onClick={submit} disabled={!pinned || !text.trim()} className={`${primary} px-10 py-3 disabled:opacity-40`}>Submit</button>
      </div>
    </dialog>
  )
}