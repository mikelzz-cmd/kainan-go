import { useEffect, useState } from "react"
import Dialog from "./Dialog"
import { primary, outline } from "./styles"

const peso = (amount) => `₱${amount.toFixed(2)}`
const methods = { cod: "Cash on delivery", wallet: "KainanPay balance" }
const box = "rounded-xl bg-white p-6 shadow-md ring-1 ring-zinc-100"
const icon = { viewBox: "0 0 24 24", className: "h-6 w-6 shrink-0", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }

export default function PayPage({ userMenu, count, shops, wallet, setWallet, method, setMethod, onHome, onCart, onOpenShop }) {
  const [dialog, setDialog] = useState(null) // "topup" | "settings" | "gift" | "change"
  const close = () => setDialog(null)
  // Mga panghimagas mula sa menu ng mga kainan
  const sweets = shops.flatMap((shop) => shop.items.filter(([name]) => /halo|flan|sundae|mcflurry|gelato/i.test(name)).slice(0, 1).map(([name]) => ({ name, shop }))).slice(0, 8)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="min-h-screen bg-white">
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

      <main className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-8 px-5 py-14 md:min-h-[60vh] md:grid-cols-[2fr_3fr]">
        <div className="space-y-5">
          <div className={box}>
            <div className="flex items-start justify-between">
              <h1 className="text-2xl font-extrabold text-brand">Kainan <span className="rounded bg-brand px-1.5 italic text-white">pay</span></h1>
              <button onClick={() => setDialog("settings")} aria-label="KainanPay settings">
                <svg {...icon}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" /></svg>
              </button>
            </div>
            <p className="mt-4">Available balance</p>
            <p className="mt-2 text-4xl font-extrabold">{peso(wallet)}</p>
          </div>

          <button onClick={() => setDialog("topup")} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 font-bold shadow-md ring-1 ring-zinc-100">
            <svg {...icon}><path d="M4 7h15v12H4zM4 7l11-3v3M15 13h4M2 15h6M5 12v6" /></svg>
            Top up
          </button>

          <button onClick={() => setDialog("gift")} className={`${box} flex w-full items-center gap-4 text-left`}>
            <span className="flex h-11 w-12 items-center justify-center rounded-md bg-brand text-white">
              <svg {...icon}><path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7S10 3 8 4s0 3 4 3ZM12 7s2-4 4-3 0 3-4 3Z" /></svg>
            </span>
            <span className="flex-1">
              <span className="block font-bold text-zinc-500">Gift voucher balance</span>
              <span className="block text-xl font-extrabold">{peso(0)}</span>
            </span>
            <svg {...icon}><path d="m9 6 6 6-6 6" /></svg>
          </button>
        </div>

        <section className={box}>
          <div className="flex items-center gap-4">
            <svg {...icon}><path d="M3 6h18v12H3zM3 10h18" /></svg>
            <h2 className="flex-1 text-2xl font-extrabold md:text-3xl">Primary payment method</h2>
            <button onClick={() => setDialog("change")} className="font-bold">Change</button>
          </div>
          <div className="mt-6 rounded-md border border-zinc-800 bg-zinc-50 p-5">
            <p className={method ? "text-lg font-bold" : ""}>{method ? methods[method] : "Save a payment method at checkout and it'll show up here"}</p>
            <button onClick={onHome} className="mt-3 font-bold">Back to home</button>
          </div>
        </section>
      </main>

      <section className="mx-auto max-w-6xl border-t border-zinc-200 px-5 py-10">
        <h2 className="text-xl font-extrabold">Popular desserts</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sweets.map(({ name, shop }) => (
            <button key={shop.id} onClick={() => onOpenShop(shop)} className="text-left hover:text-brand">
              <span className="block font-bold">{name}</span>
              <span className="text-sm text-zinc-500">{shop.name}</span>
            </button>
          ))}
        </div>
      </section>

      {dialog === "topup" && (
        <Dialog title="Top up" onClose={close}>
          <p className="text-zinc-500">Demo credit only. No real money is charged.</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {[100, 300, 500, 1000].map((amount) => (
              <button key={amount} onClick={() => { setWallet(wallet + amount); close() }} className={outline}>{peso(amount)}</button>
            ))}
          </div>
        </Dialog>
      )}
      {dialog === "change" && (
        <Dialog title="Payment method" onClose={close}>
          {Object.entries(methods).map(([key, label]) => (
            <button key={key} onClick={() => { setMethod(key); close() }} className={`${method === key ? primary : outline} mb-3 w-full`}>{label}</button>
          ))}
        </Dialog>
      )}
      {dialog === "settings" && (
        <Dialog title="KainanPay settings" onClose={close}>
          <button onClick={() => { setWallet(0); setMethod(""); close() }} className={`${outline} w-full`}>Reset demo balance and payment method</button>
        </Dialog>
      )}
      {dialog === "gift" && (
        <Dialog title="Gift vouchers" onClose={close}>
          <p>You have no gift vouchers. Gift vouchers are not available in this demo.</p>
        </Dialog>
      )}
    </div>
  )
}