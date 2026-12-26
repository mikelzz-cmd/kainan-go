import { useEffect, useState } from "react"
import { primary, outline } from "./styles"
import { stageOf } from "./TrackingPage"
import { CancelOrder, RateOrder } from "./OrderActions"

const peso = (amount) => `₱${Number.isInteger(amount) ? amount : amount.toFixed(2)}`
const icon = { viewBox: "0 0 24 24", className: "h-6 w-6", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }
const popular = [
  ["Popular Ice Cream", /sundae|mcflurry|gelato|ice cream|halo/i],
  ["Popular Breads", /bread|mamon|ensa[iy]mada|croissant|monay|loaf/i],
  ["Popular Snacks", /fries|nachos|polvoron|popcorn|chips|munchkins/i],
  ["Popular Beverages", /coke|sprite|iced tea|lemonade|iced coffee|frappuccino|milk tea/i],
]

// Hanggang 5 magkakaibang item mula sa menu ng mga kainan
function pick(shops, pattern) {
  const found = new Map()
  for (const shop of shops) {
    const match = shop.items.find(([name]) => pattern.test(name) && !found.has(name.toLowerCase()))
    if (match) found.set(match[0].toLowerCase(), { name: match[0], shop })
    if (found.size === 5) break
  }
  return [...found.values()]
}

export default function OrdersPage({ userMenu, count, shops, orders, onHome, onCart, onReorder, onOpenShop, onTrack, onCancel, onRate }) {
  const [filter, setFilter] = useState("All")
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    window.scrollTo(0, 0)
    const timer = setInterval(() => setNow(Date.now()), 3000)
    return () => clearInterval(timer)
  }, [])

  // DEMO: ang status ay base lang sa oras na lumipas, hindi totoong tracking
  const withStatus = orders.map((order) => {
    const minutes = shops.find((shop) => shop.id === order.shopId)?.time ?? 30
    const { index, progress, label } = stageOf(order, now)
    const status = order.cancelled || progress >= 1 ? null : label
    return { ...order, status, progress, canCancel: status !== null && index === 0, eta: Math.max(1, Math.ceil(minutes * (1 - progress))) }
  })
  const active = withStatus.filter((order) => order.status)
  const past = withStatus.filter((order) => !order.status && (filter === "All" || (order.mode ?? "Delivery") === filter))
  const summary = (order) => order.items.map((item) => `${item.qty}× ${item.name}${item.options ? ` (${item.options})` : ""}`).join(", ")

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="sticky top-0 z-30 bg-white shadow-md">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-4">
          <button onClick={onHome} className="mr-auto text-2xl font-extrabold text-brand">KainanGo</button>
          {userMenu}
          <button onClick={onCart} aria-label={`Cart, ${count} items`} className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-100">
            <svg {...icon}><path d="M6 8h12l1 13H5L6 8ZM9 10V6a3 3 0 0 1 6 0v4" /></svg>
            {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-white">{count}</span>}
          </button>
        </div>
      </header>

      <main className="mx-auto min-h-[45vh] max-w-2xl px-5 py-12">
        <h1 className="text-xl font-extrabold">Active orders</h1>
        {active.length === 0 ? <p className="mt-4">You have no active orders.</p> : active.map((order) => (
          <div key={order.id} className="mt-4 rounded-2xl border border-zinc-200 bg-white p-5">
            <p className="flex justify-between gap-3 font-bold"><span>{order.shop}</span><span>{peso(order.total)}</span></p>
            <p className="mt-1 text-sm text-zinc-500">{summary(order)}</p>
            <p className="mt-4 font-semibold text-brand">{order.status} · about {order.eta} min</p>
            <div role="progressbar" aria-label="Order progress" aria-valuenow={Math.round(order.progress * 100)} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100">
              <div className="h-full bg-brand" style={{ width: `${Math.max(5, order.progress * 100)}%` }} />
            </div>
            <p className="mt-2 text-xs text-zinc-500">Demo status only. No rider is really coming.</p>
            <button onClick={() => onTrack(order.id)} className={`${primary} mt-4 w-full`}>Track order</button>
            {order.canCancel && <CancelOrder order={order} onCancel={onCancel} className="mt-3 w-full" />}
          </div>
        ))}

        <div className="mt-10 flex flex-wrap gap-3">
          {["All", "Delivery", "Pick-up"].map((name) => (
            <button key={name} onClick={() => setFilter(name)} aria-pressed={filter === name} className={`rounded-full border px-4 py-2 text-sm font-bold ${filter === name ? "border-zinc-800 bg-zinc-800 text-white" : "border-zinc-300 bg-white"}`}>{name}</button>
          ))}
        </div>

        <h2 className="mt-8 text-xl font-extrabold">Past orders</h2>
        {past.length === 0 ? (
          <>
            <p className="mt-4">{orders.length === 0 ? "Oops, looks like you haven't placed any orders yet." : "No past orders here yet."}</p>
            {orders.length === 0 && <button onClick={onHome} className={`${primary} mt-4`}>Browse restaurants</button>}
          </>
        ) : past.map((order) => (
          <div key={order.id} className="mt-4 rounded-2xl border border-zinc-200 bg-white p-5">
            <p className="flex justify-between gap-3 font-bold"><span>{order.shop}</span><span>{peso(order.total)}</span></p>
            <p className="text-sm text-zinc-500">{order.date} · {order.mode ?? "Delivery"}{order.cancelled && <span className="ml-2 font-bold text-red-700">Cancelled</span>}</p>
            <p className="mt-2 text-sm">{summary(order)}</p>
            {!order.cancelled && <div className="mt-4 border-t border-zinc-100 pt-4"><RateOrder order={order} onRate={onRate} /></div>}
            <button onClick={() => onReorder(order)} className={`${primary} mt-4 w-full`}>Reorder</button>
          </div>
        ))}
        {/* Puwede ring ulitin ang order na active pa */}
        {active.map((order) => (
          <button key={order.id} onClick={() => onReorder(order)} className={`${outline} mt-4 w-full`}>Order {order.shop} again</button>
        ))}
      </main>

      <div className="mx-auto max-w-6xl px-5 pb-16">
        {popular.map(([title, pattern]) => (
          <section key={title} className="border-t border-zinc-200 py-10">
            <h2 className="text-xl font-extrabold">{title}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pick(shops, pattern).map(({ name, shop }) => (
                <button key={name} onClick={() => onOpenShop(shop)} title={shop.name} className="justify-self-start text-left font-bold underline underline-offset-4 hover:text-brand">{name.toLowerCase()}</button>
              ))}
            </div>
          </section>
        ))}
        <section className="grid gap-4 border-t border-zinc-200 py-10 font-bold sm:grid-cols-2 lg:grid-cols-4">
          {["Makati City", "Manila", "Davao City", "Cebu City"].map((city) => <p key={city}>Food delivery near you - {city}</p>)}
        </section>
      </div>
    </div>
  )
}