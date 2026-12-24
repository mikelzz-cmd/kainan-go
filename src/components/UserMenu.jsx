import { useState } from "react"
import Dialog from "./Dialog"

const icon = { viewBox: "0 0 24 24", className: "h-6 w-6 shrink-0", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }
const chevron = <svg {...icon} className="h-4 w-4 text-brand"><path d="m6 9 6 6 6-6" /></svg>
const panel = "absolute right-0 top-full z-40 mt-2 w-64 rounded-xl border border-zinc-200 bg-white p-2 shadow-xl"
const item = "flex w-full items-center gap-4 rounded-lg px-3 py-3 text-left font-semibold hover:bg-zinc-100"

// [susi, label, hugis ng icon]
const links = [
  ["pay", "KainanPay", "M3 7h18v12H3zM3 11h18M16 15h2"],
  ["pro", "KainanPro", "M4 18h16M4 18 3 7l5 4 4-6 4 6 5-4-1 11"],
  ["orders", "Orders & reordering", "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"],
  ["profile", "Profile", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"],
  ["vouchers", "Vouchers", "M4 4h16v5a3 3 0 0 0 0 6v5H4v-5a3 3 0 0 0 0-6zM10 9h4M10 15h4"],
  ["help", "Help Center", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 1-1 1.7M12 17h.01"],
]
const logoutPath = "M14 4H5v16h9M10 12h11m-4-4 4 4-4 4"
const help = [
  ["How do I order?", "Open a restaurant, add items, then tap Review payment and address."],
  ["How can I pay?", "This demo only shows cash on delivery. No payment is collected."],
  ["Can I cancel an order?", "Orders here are not sent to any restaurant, so there is nothing to cancel."],
]
const summary = "flex cursor-pointer list-none items-center gap-1.5 rounded-lg px-2 py-2 font-bold hover:bg-zinc-100 [&::-webkit-details-marker]:hidden"

// Isara ang dropdown kapag lumipat sa iba ang focus
const closeOnLeave = (event) => {
  if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
}

export function AddressButton({ address, onClick, className = "" }) {
  return (
    <button onClick={onClick} className={`min-w-0 items-center justify-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-zinc-100 ${className}`}>
      <svg {...icon}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
      <span className="shrink-0 font-bold">New address</span>
      <span className="truncate">{address || "Select your address"}</span>
    </button>
  )
}

export default function UserMenu({ user, shops, favorites, onOpenShop, onPay, onPro, onOrders, onProfile, onVouchers, onLogout }) {
  const [open, setOpen] = useState(null) // susi ng bukas na popup
  const close = () => setOpen(null)
  const titles = { favorites: "My favorites", ...Object.fromEntries(links.map(([key, label]) => [key, label])) }
  const name = user.charAt(0).toUpperCase() + user.slice(1)
  const liked = shops.filter((shop) => favorites.includes(shop.id))

  return (
    <>
      <details className="relative" onBlur={closeOnLeave}>
        <summary className={summary} aria-label={`Account: ${name}`}>
          <svg {...icon}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>
          <span className="hidden max-w-28 truncate sm:block">{name}</span>
          {chevron}
        </summary>
        <div className={panel}>
          {links.map(([key, label, path]) => (
            <button key={key} onClick={(e) => { e.currentTarget.closest("details").open = false; key === "pay" ? onPay() : key === "pro" ? onPro() : key === "orders" ? onOrders() : key === "profile" ? onProfile() : key === "vouchers" ? onVouchers() : setOpen(key) }} className={`${item} ${key === "help" ? "mt-1 border-t border-zinc-200" : ""}`}>
              <svg {...icon}><path d={path} /></svg>
              {label}
            </button>
          ))}
          <button onClick={onLogout} className={item}><svg {...icon}><path d={logoutPath} /></svg>Logout</button>
        </div>
      </details>

      <details className="relative hidden sm:block" onBlur={closeOnLeave}>
        <summary className={summary} aria-label="Language">
          <svg {...icon}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18" /></svg>
          EN
          {chevron}
        </summary>
        <div className={panel}>
          <p className="px-3 py-2 font-bold">English</p>
          <p className="px-3 py-2 text-sm text-zinc-500">Filipino (coming soon)</p>
        </div>
      </details>

      <button onClick={() => setOpen("favorites")} aria-label={`Favorites, ${liked.length}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-zinc-100">
        <svg {...icon} fill={liked.length ? "currentColor" : "none"} className={`h-6 w-6 ${liked.length ? "text-brand" : ""}`}><path d="M12 20S4 15 4 9a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11Z" /></svg>
      </button>

      {open && (
        <Dialog key={open} title={titles[open]} onClose={close}>
          {open === "favorites" && (liked.length === 0 ? <p className="text-zinc-500">No favorites yet. Tap the heart on a restaurant page.</p> : liked.map((shop) => (
            <button key={shop.id} onClick={() => { close(); onOpenShop(shop) }} className={item}>{shop.name}</button>
          )))}

          {open === "help" && help.map(([question, answer]) => (
            <details key={question} className="border-b border-zinc-200 py-3">
              <summary className="cursor-pointer font-semibold">{question}</summary>
              <p className="mt-2 text-zinc-600">{answer}</p>
            </details>
          ))}
        </Dialog>
      )}
    </>
  )
}