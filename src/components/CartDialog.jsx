import { useEffect, useRef } from "react"
import { shops } from "../data/shops"
import Picture from "./Picture"
import { outline } from "./styles"

const peso = (amount) => `₱${amount.toFixed(2)}`
const icon = { viewBox: "0 0 24 24", className: "h-5 w-5", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }

// Panel sa gilid: isang cart bawat kainan
export default function CartDialog({ items, mode, onClose, onRemove, onAddMore, onCheckout }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])
  const ids = [...new Set(items.map((item) => item.shopId))]

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-label="All carts" className="my-0 ml-auto mr-0 h-dvh max-h-none w-full max-w-md bg-white p-0 shadow-2xl backdrop:bg-black/40">
      <div className="min-h-full p-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-extrabold">All carts</h2>
          <button onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 shadow-sm hover:bg-zinc-100">
            <svg {...icon}><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        {ids.length === 0 && <p className="py-16 text-center text-zinc-500">Your carts are empty. Add an item to start an order.</p>}

        {ids.map((id) => {
          const shop = shops.find((entry) => entry.id === id)
          const mine = items.filter((item) => item.shopId === id)
          const price = mine.reduce((sum, item) => sum + item.price * item.qty, 0)
          const was = mine.reduce((sum, item) => sum + (item.was ?? item.price) * item.qty, 0)
          const closed = mode === "Pick-up" && !shop.pickup
          return (
            <section key={id} aria-label={`Cart from ${shop.name}`} className="mt-5 rounded-xl border border-zinc-200 p-5">
              <div className="flex items-center gap-4">
                <Picture name={shop.name} kind={shop.cuisine} className="h-12 w-12 shrink-0 rounded-lg text-[8px]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold">{shop.name}</p>
                  <p className="text-sm text-zinc-500">{closed ? "Pick-up not available" : `${mode} in ${shop.time} mins`}</p>
                </div>
                <button onClick={() => onRemove(id)} aria-label={`Remove cart from ${shop.name}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-zinc-100">
                  <svg {...icon}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" /></svg>
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {mine.map((item) => (
                  <span key={item.id} title={`${item.qty} × ${item.name}${item.options ? ` (${item.options})` : ""}`} className="relative h-14 w-14 rounded-lg border border-zinc-200">
                    <Picture name={item.image ?? item.name} className="h-full w-full rounded-lg text-[8px]" />
                    {item.qty > 1 && <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-800 px-1 text-xs font-bold text-white">{item.qty}</span>}
                  </span>
                ))}
                <button onClick={() => onAddMore(shop)} aria-label={`Add more from ${shop.name}`} className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-xl shadow-sm hover:bg-zinc-100">+</button>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                {was - price > 0.001 ? <span className="rounded-full bg-tint px-3 py-1 text-xs font-bold text-brand">Saving {peso(was - price)}</span> : <span />}
                <span className="ml-auto">
                  {was - price > 0.001 && <s className="mr-2 text-sm text-zinc-400">{peso(was)}</s>}
                  <span className="font-extrabold text-brand">{peso(price)}</span>
                </span>
              </div>
              <button onClick={() => onCheckout(id)} disabled={closed} className={`${outline} mt-4 w-full disabled:opacity-40`}>Go to checkout</button>
            </section>
          )
        })}
      </div>
    </dialog>
  )
}