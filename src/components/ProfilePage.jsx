import { useEffect, useState } from "react"
import Dialog from "./Dialog"
import { primary, outline, input } from "./styles"

const icon = { viewBox: "0 0 24 24", className: "h-6 w-6", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }
const field = `${input} mt-1 py-3.5 text-base font-normal text-zinc-800`
const save = `${primary} disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400 disabled:hover:opacity-100`

const section = "mt-10 border-b border-zinc-200 pb-10"
const accounts = ["Facebook", "Google", "Apple"]

// [pamagat, salitang hahanapin sa pangalan ng pagkain]
const popular = [
  ["Popular desserts", /sundae|halo|ice cream|mcflurry|float|leche/i],
  ["Popular breads & cakes", /cake|bread|ensaymada|mamon|roll|donut|muffin/i],
  ["Popular snacks", /fries|nachos|siomai|lumpia|nuggets|wings|mojos/i],
]

// Hanggang 8 pagkain mula sa menu ng mga kainan, walang inuulit na pangalan
function pick(shops, words) {
  const found = new Map()
  for (const shop of shops) {
    const match = shop.items.find(([name]) => words.test(name) && !found.has(name))
    if (match) found.set(match[0], shop)
    if (found.size === 8) break
  }
  return [...found]
}

export default function ProfilePage({ userMenu, count, profile, onSave, onHome, onCart, shops, onOpenShop, wallet, method, onPay, footer }) {
  const [details, setDetails] = useState({ first: profile.first, last: profile.last, mobile: profile.mobile })
  const [email, setEmail] = useState(profile.email)
  const [saved, setSaved] = useState("") // "details" | "email"
  const [showInfo, setShowInfo] = useState(false)
  const [passwords, setPasswords] = useState({ current: "", next: "" })
  const [passwordNote, setPasswordNote] = useState("")
  const [linked, setLinked] = useState(() => {
    try { return JSON.parse(localStorage.getItem("linked")) ?? [] } catch { return [] }
  })
  const [deleting, setDeleting] = useState(false)
  const detailsChanged = Object.keys(details).some((key) => details[key] !== profile[key])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const edit = (key) => (event) => {
    setDetails({ ...details, [key]: event.target.value })
    setSaved("")
  }

  const type = (key) => (event) => {
    setPasswords({ ...passwords, [key]: event.target.value })
    setPasswordNote("")
  }

  // Hindi sine-save kahit saan ang password
  function changePassword(event) {
    event.preventDefault()
    setPasswords({ current: "", next: "" })
    setPasswordNote("Demo only. Your password was not stored or changed.")
  }

  function toggleLink(name) {
    const next = linked.includes(name) ? linked.filter((item) => item !== name) : [...linked, name]
    setLinked(next)
    try { localStorage.setItem("linked", JSON.stringify(next)) } catch { /* naka-block ang storage */ }
  }

  // Burahin ang lahat ng na-save ng app sa browser, tapos i-reload
  function deleteAccount() {
    try {
      const keys = ["profile", "orders", "favorites", "wallet", "method", "pro", "tip", "added", "linked", "kg-user", "kg-cart", "kg-address", "kg-mode", "kg-selected", "kg-voucher", "kg-places"]
      Object.keys(localStorage)
        .filter((key) => keys.includes(key) || key.startsWith("reviews-"))
        .forEach((key) => localStorage.removeItem(key))
    } catch { /* naka-block ang storage */ }
    window.location.reload()
  }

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

      <main className="mx-auto max-w-2xl px-5 py-14">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-extrabold">My profile</h1>
          <button onClick={() => setShowInfo(!showInfo)} aria-expanded={showInfo} aria-label="About my profile">
            <svg {...icon}><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01" /></svg>
          </button>
        </div>
        {showInfo && <p className="mt-2 text-sm text-zinc-500">These details are saved only in this browser. This is a demo, so no account is created.</p>}

        <form
          onSubmit={(e) => { e.preventDefault(); onSave({ ...profile, ...details, first: details.first.trim(), last: details.last.trim() }); setSaved("details") }}
          className="mt-4 border-b border-zinc-200 pb-10"
        >
          <label className="block text-xs font-bold">First name<input required pattern=".*\S.*" maxLength={30} autoComplete="given-name" value={details.first} onChange={edit("first")} className={field} /></label>
          <label className="mt-4 block text-xs font-bold">Last name<input maxLength={30} autoComplete="family-name" value={details.last} onChange={edit("last")} className={field} /></label>
          <label className="mt-4 block text-xs font-bold">Mobile number<input type="tel" pattern="09[0-9]{9}" placeholder="09XXXXXXXXX" autoComplete="tel" value={details.mobile} onChange={edit("mobile")} className={field} /></label>
          <button disabled={!detailsChanged} className={`${save} mt-5`}>Save</button>
          {saved === "details" && <span role="status" className="ml-3 text-sm font-semibold">Saved</span>}
        </form>

        <form onSubmit={(e) => { e.preventDefault(); onSave({ ...profile, email }); setSaved("email") }} className="mt-10 border-b border-zinc-200 pb-10">
          <h2 className="text-2xl font-extrabold">Email</h2>
          <label className="mt-4 block text-xs font-bold">Email<input type="email" required autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setSaved("") }} className={field} /></label>
          <p className="mt-4 inline-block rounded-full bg-zinc-100 px-3 py-1 text-sm font-bold text-zinc-600">Not verified (demo)</p>
          <br />
          <button disabled={email === profile.email} className={`${save} mt-4`}>Save</button>
          {saved === "email" && <span role="status" className="ml-3 text-sm font-semibold">Saved</span>}
        </form>

        <form onSubmit={changePassword} className={section}>
          <h2 className="text-2xl font-extrabold">Password</h2>
          <input type="password" required autoComplete="off" aria-label="Current password" placeholder="Current password" value={passwords.current} onChange={type("current")} className={`${input} mt-4 py-3.5`} />
          <input type="password" required minLength={8} autoComplete="new-password" aria-label="New password" placeholder="New password (8 or more characters)" value={passwords.next} onChange={type("next")} className={`${input} mt-4 py-3.5`} />
          <button disabled={!passwords.current || !passwords.next} className={`${save} mt-5`}>Save</button>
          {passwordNote && <p role="status" className="mt-3 text-sm font-semibold">{passwordNote}</p>}
        </form>

        <section className={section}>
          <h2 className="text-2xl font-extrabold">My payments</h2>
          {wallet > 0 || method === "wallet" ? (
            <p className="mt-4">KainanPay balance: <b>₱{wallet.toLocaleString("en-PH")}</b>{method === "wallet" && " · primary payment method"}</p>
          ) : (
            <p className="mt-4">You have no saved payment options yet.</p>
          )}
          <button onClick={onPay} className="mt-3 font-bold text-brand underline underline-offset-4">Open KainanPay</button>
        </section>

        <section className={section}>
          <h2 className="text-2xl font-extrabold">Connected accounts</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {accounts.map((name) => {
              const on = linked.includes(name)
              return (
                <div key={name} className="flex items-center gap-4 rounded-xl border border-zinc-200 p-5 shadow-sm">
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-lg font-extrabold">{name[0]}</span>
                  <span className="flex-1">{name}{on && <span className="block font-bold">Connected</span>}</span>
                  <button onClick={() => toggleLink(name)} aria-label={`${on ? "Disconnect" : "Connect"} ${name}`} className="font-bold hover:text-brand">{on ? "✕" : "Connect"}</button>
                </div>
              )
            })}
          </div>
          <p className="mt-3 text-sm text-zinc-500">Demo only. Nothing is linked to a real account.</p>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-extrabold">Account management</h2>
          <p className="mt-4">You can delete your account and the data saved with it in this browser.</p>
          <button onClick={() => setDeleting(true)} className={`${outline} mt-4`}>Delete my account</button>
        </section>
      </main>

      <div className="mx-auto max-w-6xl px-5 pb-6">
        {popular.map(([title, words]) => (
          <section key={title} className="border-t border-zinc-200 py-8">
            <h2 className="text-lg font-extrabold">{title}</h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pick(shops, words).map(([name, shop]) => (
                <li key={name}><button onClick={() => onOpenShop(shop)} className="text-left font-semibold text-zinc-500 underline underline-offset-4 hover:text-brand">{name}</button></li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {footer}

      {deleting && (
        <Dialog title="Delete your account?" onClose={() => setDeleting(false)}>
          <p className="text-zinc-600">This removes your profile, orders, favorites, reviews and wallet balance from this browser. It cannot be undone.</p>
          <div className="mt-5 flex justify-end gap-3">
            <button onClick={() => setDeleting(false)} className={outline}>Cancel</button>
            <button onClick={deleteAccount} className="rounded-lg bg-red-700 px-5 py-2.5 font-semibold text-white">Delete</button>
          </div>
        </Dialog>
      )}
    </div>
  )
}