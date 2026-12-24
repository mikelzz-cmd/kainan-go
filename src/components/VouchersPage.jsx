import { useEffect, useRef, useState } from "react"
import Dialog from "./Dialog"
import { AddressButton } from "./UserMenu"
import { primary, outline, input } from "./styles"

// Sample vouchers. Dito magdagdag o magbago.
// off = piso na bawas, percent = porsyento, min = minimum na subtotal, days = ilang araw pa bago mag-expire
export const allVouchers = [
  { code: "UNANGKAIN", title: "50% off your first 2 orders", percent: 50, min: 0, days: 30, kind: "Restaurants" },
  { code: "PASKO100", title: "₱100 off orders over ₱500", off: 100, min: 500, days: 8, kind: "Restaurants" },
  { code: "PIZZA200", title: "₱200 off at Shakey's", off: 200, min: 1000, days: 3, kind: "Restaurants", shop: "Shakey's" },
  { code: "BIDA75", title: "₱75 off at Jollibee", off: 75, min: 499, days: 14, kind: "Restaurants", shop: "Jollibee" },
  { code: "IHAW60", title: "₱60 off at Mang Inasal", off: 60, min: 399, days: 21, kind: "Restaurants", shop: "Mang Inasal" },
  { code: "LIBRENGHATID", title: "Free delivery this week", freeDelivery: true, min: 0, days: 5, kind: "Delivery" },
  { code: "KAINAN50", title: "₱50 off, secret code", off: 50, min: 250, days: 10, kind: "Restaurants", hidden: true },
]
const proVoucher = { code: "PRO25", title: "25% off with KainanPro", percent: 25, min: 0, days: 30, kind: "Restaurants" }

export function addedCodes() {
  try { return JSON.parse(localStorage.getItem("added")) ?? [] } catch { return [] }
}

// Mga voucher na puwedeng makita ng user
export function myVouchers(pro, added = addedCodes()) {
  const list = allVouchers.filter((voucher) => !voucher.hidden || added.includes(voucher.code))
  return pro ? [proVoucher, ...list] : list
}

export function discountOf(voucher, { subtotal, fee, delivery, shopName }) {
  if (!voucher || subtotal < voucher.min || (voucher.shop && voucher.shop !== shopName)) return 0
  if (voucher.freeDelivery) return delivery ? fee : 0
  if (voucher.percent) return Math.round(subtotal * voucher.percent) / 100
  return Math.min(voucher.off, subtotal)
}

const photo = (id) => `https://images.unsplash.com/photo-${id}?w=500&fit=crop&q=80`
const banners = [
  { code: "UNANGKAIN", big: "50% off", small: "First 2 orders", image: "1626082927389-6cd097cdc6ec" },
  { code: "PIZZA200", big: "₱200 off", small: "Shakey's, min. ₱1,000", image: "1513104890138-7c749659a591" },
  { code: "BIDA75", big: "₱75 off", small: "Jollibee, min. ₱499", image: "1568901346375-23c9450c58cd" },
  { code: "IHAW60", big: "₱60 off", small: "Mang Inasal, min. ₱399", image: "1555939594-58d7cb561ad1" },
  { code: "PASKO100", big: "₱100 off", small: "Orders over ₱500", image: "1504674900247-0877df9cc836" },
]
const more = [
  { code: "LIBRENGHATID", big: "Free delivery", small: "This week, delivery orders", image: "1556742049-0cfed4f6a45d" },
  { pro: true, big: "KainanPro", small: "Free delivery and member deals", image: "1517248135467-4c7edcad34c4" },
]

const icon = { viewBox: "0 0 24 24", className: "h-6 w-6 shrink-0", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }
const ticket = "M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM12 9v.01M12 12v.01M12 15v.01"

const expiry = (days) => new Date(Date.now() + days * 86400000).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })

function Deals({ title, list, onPick }) {
  const row = useRef(null)
  const scroll = (amount) => row.current.scrollBy({ left: amount, behavior: "smooth" })
  return (
    <section className="mb-10">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">{title}</h2>
        <div className="flex gap-2">
          <button aria-label={`Previous ${title}`} onClick={() => scroll(-320)} className="h-10 w-10 rounded-full border border-zinc-300 hover:bg-zinc-100">←</button>
          <button aria-label={`Next ${title}`} onClick={() => scroll(320)} className="h-10 w-10 rounded-full border border-zinc-300 hover:bg-zinc-100">→</button>
        </div>
      </div>
      <div ref={row} className="mt-4 flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none]">
        {list.map((deal) => (
          <button key={deal.big + deal.small} onClick={() => onPick(deal)} className="relative h-40 w-80 max-w-full shrink-0 overflow-hidden rounded-2xl bg-brand text-left text-white transition hover:brightness-95">
            <span className="absolute inset-y-0 right-0 w-1/2 bg-zinc-300 bg-cover bg-center" style={{ backgroundImage: `url(${photo(deal.image)})` }} />
            <span className="relative flex h-full w-[58%] flex-col justify-center bg-brand pl-5 pr-3 [clip-path:polygon(0_0,100%_0,86%_100%,0_100%)]">
              <span className="text-2xl font-extrabold leading-tight">{deal.big}</span>
              <span className="mt-1 text-sm">{deal.small}</span>
              {deal.code && <span className="mt-3 self-start rounded-full bg-white px-3 py-1 text-xs font-bold text-brand">{deal.code}</span>}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}

export default function VouchersPage({ userMenu, count, address, pro, selected, onUse, onPro, onPickAddress, onHome, onCart, footer }) {
  const [tab, setTab] = useState("All")
  const [sort, setSort] = useState("Default")
  const [added, setAdded] = useState(addedCodes)
  const [adding, setAdding] = useState(false)
  const [code, setCode] = useState("")
  const [message, setMessage] = useState("")
  const [info, setInfo] = useState("") // code na nakabukas ang detalye

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const vouchers = myVouchers(pro, added)
  const value = (voucher) => voucher.off ?? voucher.percent ?? 0
  const list = vouchers.filter((voucher) => tab === "All" || voucher.kind === tab)
  if (sort === "Highest value") list.sort((a, b) => value(b) - value(a))
  if (sort === "Expiring soon") list.sort((a, b) => a.days - b.days)

  const use = (entry) => onUse(vouchers.find((voucher) => voucher.code === entry))

  function addVoucher(event) {
    event.preventDefault()
    const next = code.trim().toUpperCase()
    if (vouchers.some((voucher) => voucher.code === next)) return setMessage("You already have this voucher.")
    if (!allVouchers.some((voucher) => voucher.code === next)) return setMessage("We could not find that code.")
    const codes = [...added, next]
    setAdded(codes)
    try { localStorage.setItem("added", JSON.stringify(codes)) } catch { /* naka-block ang storage */ }
    setAdding(false)
    setTab("All")
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-30 bg-white shadow-md">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-4">
          <button onClick={onHome} className="mr-auto text-2xl font-extrabold text-brand">KainanGo</button>
          <AddressButton address={address} onClick={onPickAddress} className="mr-auto hidden max-w-md md:flex" />
          {userMenu}
          <button onClick={onCart} aria-label={`Cart, ${count} items`} className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-100">
            <svg {...icon}><path d="M6 8h12l1 13H5L6 8ZM9 10V6a3 3 0 0 1 6 0v4" /></svg>
            {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-white">{count}</span>}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-extrabold">Vouchers & offers</h1>
          <button onClick={() => { setCode(""); setMessage(""); setAdding(true) }} className={`${outline} flex items-center gap-3`}>
            <svg {...icon}><path d={ticket} /></svg>Add a voucher
          </button>
        </div>

        <div className="mt-4 flex gap-4 border-b border-zinc-200">
          {["All", "Restaurants", "Delivery"].map((name) => (
            <button key={name} onClick={() => setTab(name)} aria-pressed={tab === name} className={`border-b-4 px-4 py-3 font-bold ${tab === name ? "border-zinc-800" : "border-transparent text-zinc-500"}`}>{name}</button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-10 pt-8 lg:grid-cols-[390px_minmax(0,1fr)]">
          <div className="min-w-0 lg:border-r lg:border-zinc-200 lg:pr-8">
            <select aria-label="Sort vouchers" value={sort} onChange={(e) => setSort(e.target.value)} className={`${input} bg-white py-3.5`}>
              {["Default", "Highest value", "Expiring soon"].map((name) => <option key={name}>{name}</option>)}
            </select>
            <h2 className="mt-8 text-xl font-extrabold">Promotions & deals</h2>
            {list.map((voucher) => (
              <article key={voucher.code} className="mt-5 rounded-xl border border-zinc-200">
                <div className="flex gap-4 p-4">
                  <svg {...icon} className="mt-1 h-10 w-10 shrink-0 text-brand"><path d={ticket} /></svg>
                  <div className="min-w-0">
                    <h3 className="font-bold">{voucher.title}</h3>
                    <p className="mt-1 flex items-center gap-2 text-sm text-zinc-500">
                      {voucher.code}
                      <button onClick={() => setInfo(info === voucher.code ? "" : voucher.code)} aria-expanded={info === voucher.code} aria-label={`Details of ${voucher.code}`} className="text-brand">
                        <svg {...icon} className="h-5 w-5"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01" /></svg>
                      </button>
                    </p>
                    {info === voucher.code && <p className="mt-2 text-sm text-zinc-600">{voucher.shop ? `For ${voucher.shop} only.` : "For any restaurant."} One voucher per order. Sample offer for this demo.</p>}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-zinc-300 px-3 py-3">
                  <p className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold">
                    {voucher.min ? `Min. order ₱${voucher.min.toLocaleString()}` : "No min. order"}
                    <span className={voucher.days <= 5 ? "text-red-700" : "text-zinc-500"}> · {voucher.days <= 5 ? "Expires" : "Use by"} {expiry(voucher.days)}</span>
                  </p>
                  <button onClick={() => onUse(voucher)} className="ml-auto font-bold hover:text-brand">{selected === voucher.code ? "Selected ✓" : "Use now"}</button>
                </div>
              </article>
            ))}
          </div>

          <div className="min-w-0">
            {tab !== "Delivery" && <Deals title="Restaurant deals" list={banners} onPick={(deal) => use(deal.code)} />}
            {tab !== "Restaurants" && <Deals title="Delivery & member deals" list={more} onPick={(deal) => (deal.pro ? onPro() : use(deal.code))} />}
          </div>
        </div>
      </main>

      {footer}

      {adding && (
        <Dialog title="Add a voucher" onClose={() => setAdding(false)}>
          <form onSubmit={addVoucher} className="space-y-3">
            <input required autoFocus aria-label="Voucher code" placeholder="Enter voucher code" value={code} onChange={(e) => { setCode(e.target.value); setMessage("") }} className={input} />
            {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
            <button className={`${primary} w-full`}>Add</button>
          </form>
        </Dialog>
      )}
    </div>
  )
}