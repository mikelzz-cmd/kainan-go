import { useState } from "react"
import Dialog from "./Dialog"

// Mga pahinang may text lang
const info = {
  "About us": "KainanGo is a demo food delivery site. It is not a real business and is not affiliated with the restaurants listed.",
  Contact: "This is a demo, so there is no support team to contact.",
  "Help center": "Open a restaurant, add items, then tap Review payment and address. No order is sent and no payment is collected.",
  "Terms of use": "All restaurants, prices and offers shown here are samples. Nothing on this site is for sale.",
  "Privacy policy": "What you type is kept only in your own browser. The map in the location picker is loaded from OpenStreetMap and Google Maps.",
}

// [label, susi ng pupuntahan]. Kapag walang susi, popup ang lalabas.
const columns = [
  [["About us"], ["Contact"], ["Terms of use"], ["Privacy policy"]],
  [["KainanPay", "pay"], ["KainanPro", "pro"], ["Partner with us", "partner"], ["KainanGo for business", "business"]],
  [["Help center"], ["Vouchers & offers", "vouchers"], ["All restaurants", "home"], ["Your orders", "orders"]],
]
const cities = ["Quezon City", "Manila", "Caloocan", "Pasig", "Taguig", "Makati", "Cebu City", "Davao City"]
const link = "text-left font-bold underline underline-offset-4 hover:text-brand"

export default function Footer({ onGo, onCity }) {
  const [open, setOpen] = useState("")

  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1fr_3fr]">
        <p className="font-bold text-zinc-500">© {new Date().getFullYear()} KainanGo</p>
        <div>
          <div className="grid gap-8 sm:grid-cols-3">
            {columns.map((column, index) => (
              <ul key={index} className="space-y-4">
                {column.map(([label, key]) => (
                  <li key={label}><button onClick={() => (key ? onGo(key) : setOpen(label))} className={link}>{label}</button></li>
                ))}
              </ul>
            ))}
          </div>
          <h2 className="mt-10 border-t border-zinc-200 pt-8 text-sm font-bold text-zinc-500">Areas we deliver to</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            {cities.map((city) => (
              <li key={city}><button onClick={() => onCity(city)} className={link}>{city}</button></li>
            ))}
          </ul>
        </div>
      </div>
      {open && (
        <Dialog title={open} onClose={() => setOpen("")}>
          <p className="text-zinc-600">{info[open]}</p>
        </Dialog>
      )}
    </footer>
  )
}