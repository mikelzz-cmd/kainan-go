import { useEffect, useRef, useState } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { primary, outline } from "./styles"
import { CancelOrder, RateOrder } from "./OrderActions"

// DEMO: walang totoong rider. Gaano katagal bago matapos ang isang order sa demo:
export const DEMO_MINUTES = 2
export const progressOf = (order, now) => Math.min(1, Math.max(0, (now - order.id) / (DEMO_MINUTES * 60000)))

// Kung kailan nagsisimula ang bawat yugto (0 hanggang 1)
const stages = {
  Delivery: [[0, "Order confirmed"], [0.25, "Preparing"], [0.45, "Rider on the way"], [1, "Delivered"]],
  "Pick-up": [[0, "Order confirmed"], [0.25, "Preparing"], [0.7, "Ready for pick-up"], [1, "Picked up"]],
}
export const stageOf = (order, now) => {
  const list = stages[order.mode ?? "Delivery"]
  const progress = progressOf(order, now)
  const index = list.findLastIndex(([start]) => progress >= start)
  return { list, index, progress, label: list[index][1] }
}

const fallback = [14.6344, 121.0353]
const peso = (amount) => `₱${Number.isInteger(amount) ? amount : amount.toFixed(2)}`
const card = "rounded-2xl border border-zinc-200 bg-white p-5 md:p-6"

function TrackMap({ order, shop, progress }) {
  const box = useRef(null)
  const rider = useRef(null)
  const delivery = (order.mode ?? "Delivery") === "Delivery"
  const home = order.point ?? fallback
  // Sample na puwesto ng kainan: kasinglayo ng nakalagay na km
  const store = [home[0] + (shop.km / 111) * Math.cos(shop.id), home[1] + (shop.km / 111) * Math.sin(shop.id)]
  const along = delivery ? Math.min(1, Math.max(0, (progress - 0.45) / 0.55)) : 0
  const spot = [store[0] + (home[0] - store[0]) * along, store[1] + (home[1] - store[1]) * along]

  useEffect(() => {
    const map = L.map(box.current, { scrollWheelZoom: false })
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }).addTo(map)
    const dot = (point, color, label, radius = 9) =>
      L.circleMarker(point, { radius, color: "#fff", weight: 3, fillColor: color, fillOpacity: 1 }).addTo(map).bindTooltip(label, { permanent: true, direction: "top", offset: [0, -8] })
    dot(store, "#14603f", shop.name)
    if (delivery) {
      dot(home, "#17211c", "You")
      L.polyline([store, home], { color: "#14603f", weight: 4, dashArray: "8 8" }).addTo(map)
      rider.current = dot(spot, "#f5c84b", "Rider", 12)
    }
    map.fitBounds(delivery ? [store, home] : [store, store], { padding: [60, 60], maxZoom: 16 })
    return () => map.remove()
  }, [order.id])

  useEffect(() => {
    rider.current?.setLatLng(spot)
  }, [progress])

  return <div ref={box} role="img" aria-label="Map of your order" className="isolate h-72 w-full rounded-2xl border border-zinc-200 md:h-96" />
}

export default function TrackingPage({ order, shop, userMenu, onHome, onOrders, onCancel, onRate }) {
  const [now, setNow] = useState(Date.now())
  const { list, index, progress, label } = stageOf(order, now)
  const cancelled = Boolean(order.cancelled)
  const done = progress >= 1
  const canCancel = !cancelled && index === 0
  const secondsLeft = Math.max(0, Math.ceil((list[1][0] - progress) * DEMO_MINUTES * 60))
  const delivery = (order.mode ?? "Delivery") === "Delivery"
  const eta = Math.max(1, Math.ceil(shop.time * (1 - progress)))

  useEffect(() => {
    window.scrollTo(0, 0)
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="min-h-screen bg-rice pb-24">
      <header className="sticky top-0 z-30 bg-white shadow-sm">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-5 py-3">
          <button onClick={onHome} className="mr-auto font-display text-2xl font-extrabold text-brand">KainanGo</button>
          {userMenu}
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-5 px-5 py-6">
        <section className={`rounded-2xl p-6 text-white ${cancelled ? "bg-zinc-800" : "bg-leaf"}`}>
          <p className="flex h-12 w-12 items-center justify-center rounded-full bg-calamansi text-2xl font-extrabold text-ink" aria-hidden="true">{cancelled ? "✕" : "✓"}</p>
          <h1 className="mt-4 text-3xl font-extrabold">{cancelled ? "Your order was cancelled" : done ? (delivery ? "Your order has arrived" : "Order picked up") : "Thank you, your order is confirmed"}</h1>
          <p className="mt-2 text-white/80">Order #{String(order.id).slice(-6)} from {order.shop}</p>
          {cancelled && <p className="mt-4">{order.payment === "wallet" ? `${peso(order.total)} was returned to your KainanPay balance.` : "You will not be charged."}</p>}
          {!done && !cancelled && <p className="mt-4 text-lg">{delivery ? "Arriving in about" : "Ready in about"} <b className="font-display text-3xl">{eta} min</b></p>}
        </section>

        {canCancel && (
          <section className={`${card} flex flex-wrap items-center justify-between gap-3`}>
            <p className="text-sm text-zinc-600">You can cancel while the order is not yet being prepared ({secondsLeft}s left).</p>
            <CancelOrder order={order} onCancel={onCancel} />
          </section>
        )}
        {done && !cancelled && (
          <section className={card}><RateOrder order={order} onRate={onRate} /></section>
        )}

        {!cancelled && <section className={card} aria-live="polite">
          <p className="sr-only">Status: {label}</p>
          <ol>
            {list.map(([, name], step) => {
              const reached = step <= index
              return (
                <li key={name} aria-current={step === index ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
                  {step < list.length - 1 && <span className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 ${step < index ? "bg-brand" : "bg-zinc-200"}`} />}
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-bold ${reached ? "bg-brand text-white" : "border-2 border-zinc-300 text-zinc-400"}`}>{step < index || done ? "✓" : step + 1}</span>
                  <span className={`pt-1 font-bold ${reached ? "" : "text-zinc-400"}`}>{name}</span>
                </li>
              )
            })}
          </ol>
          <p className="mt-4 text-xs text-zinc-500">Demo only: no restaurant or rider received this order, and the status is sped up to {DEMO_MINUTES} minutes.</p>
        </section>}

        {!cancelled && <TrackMap order={order} shop={shop} progress={progress} />}

        <section className={card}>
          <h2 className="text-xl font-extrabold">Order details</h2>
          <ul className="mt-3 space-y-3">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span className="min-w-0">{item.qty}× {item.name}{item.options && <span className="block text-sm text-zinc-500">{item.options}</span>}</span>
                <span className="shrink-0">{peso(Math.round(item.price * item.qty * 100) / 100)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex justify-between border-t border-zinc-200 pt-4 text-xl font-extrabold"><span>Total</span><span className="text-brand">{peso(order.total)}</span></p>
          <p className="mt-3 text-sm text-zinc-600">{delivery ? `Deliver to: ${order.address || "Pinned location"}` : `Pick up at ${order.shop}`}</p>
          <p className="text-sm text-zinc-600">Payment: {order.payment === "wallet" ? "KainanPay" : "Cash"}</p>
        </section>

        <div className="flex flex-wrap gap-3">
          <button onClick={onHome} className={primary}>Back to home</button>
          {onOrders && <button onClick={onOrders} className={outline}>View all orders</button>}
        </div>
      </main>
    </div>
  )
}