import { useState } from "react"
import { cuisines, allCuisines, shops, deals } from "../data/shops"
import Picture from "./Picture"
import { DEAL } from "./ShopPage"
import { AddressButton } from "./UserMenu"

const icon = { viewBox: "0 0 24 24", className: "h-5 w-5 shrink-0", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }
const chip = (on) => `shrink-0 rounded-full border px-4 py-2 text-sm font-semibold ${on ? "border-leaf bg-leaf text-white" : "border-zinc-300 bg-white hover:border-leaf"}`
const budgets = [100, 200, 350, 600]
// Hindi ito pang-ulam, kaya hindi isinasama sa mga mungkahi
const notMeal = /\brice$|sauce|gravy|water|coke|sprite|royal|juice|coffee|latte|\btea\b|drink|dip|extra|add[- ]on|egg$/i

function Suggestion({ mode, onOpenShop }) {
  const [budget, setBudget] = useState(200)
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1000))
  const open = shops.filter((shop) => mode === "Delivery" || shop.pickup)
  const dishes = open.flatMap((shop) =>
    shop.items.filter(([name, price]) => price <= budget && price >= budget * 0.45 && !notMeal.test(name)).map(([name, price]) => ({ shop, name, price }))
  )
  const dish = dishes[seed % (dishes.length || 1)]

  return (
    <div className="rounded-3xl bg-white p-4 text-ink shadow-2xl shadow-black/30 sm:p-5">
      <p className="font-bold">Can't decide? Pick a budget.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {budgets.map((amount) => (
          <button key={amount} onClick={() => setBudget(amount)} aria-pressed={budget === amount} className={chip(budget === amount)}>₱{amount}</button>
        ))}
      </div>
      {dish ? (
        <div aria-live="polite">
          <Picture key={dish.name} name={dish.name} className="mt-4 h-40 w-full rounded-2xl" />
          <div className="mt-3 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-xl font-extrabold leading-tight">{dish.name}</p>
              <p className="truncate text-sm text-zinc-500">{dish.shop.name}, {dish.shop.time} min</p>
            </div>
            <p className="font-display text-2xl font-extrabold text-brand">₱{Number((dish.price * (100 - DEAL) / 100).toFixed(2))}</p>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => onOpenShop(dish.shop)} className="flex-1 rounded-full bg-brand px-4 py-3 font-bold text-white hover:bg-leaf">Order this</button>
            <button onClick={() => setSeed(seed + 1 + Math.floor(Math.random() * 17))} className="rounded-full border border-zinc-300 px-4 py-3 font-bold hover:border-leaf">Something else</button>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm text-zinc-500">No dishes in this budget. Try a higher one.</p>
      )}
    </div>
  )
}

export default function Home({
  banner, footer, user, userMenu, count, mode, setMode, address, setAddress, search, setSearch,
  sort, setSort, topOnly, setTopOnly, voucherOnly, setVoucherOnly, picked, toggle, clear, results,
  onOpenShop, onCart, onLogin, onSignup, onPickAddress,
}) {
  const [copied, setCopied] = useState("")
  const searching = search.trim() !== ""
  const filtering = picked.length > 0 || topOnly || voucherOnly
  const others = allCuisines.filter((name) => !cuisines.includes(name))

  return (
    <div className="min-h-screen bg-rice">
      {banner}

      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-3 px-5 py-3">
          <a href="#top" className="font-display text-2xl font-extrabold text-brand">KainanGo</a>
          <AddressButton address={address} onClick={onPickAddress} className="hidden max-w-xs lg:flex" />
          <label className="order-last flex w-full items-center gap-2 rounded-full bg-rice px-4 text-zinc-500 ring-1 ring-zinc-200 focus-within:ring-2 focus-within:ring-brand md:order-none md:w-auto md:flex-1">
            <svg {...icon}><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" /></svg>
            <input type="search" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search for a dish or restaurant" className="w-full min-w-0 bg-transparent py-2.5 text-ink outline-none" />
          </label>
          <div className="ml-auto flex items-center gap-2">
            {user ? userMenu : (
              <>
                <button onClick={onLogin} className="rounded-full px-4 py-2.5 font-bold hover:bg-rice">Log in</button>
                <button onClick={onSignup} className="hidden rounded-full bg-brand px-5 py-2.5 font-bold text-white hover:bg-leaf sm:block">Sign up</button>
              </>
            )}
            <button onClick={onCart} aria-label={`Cart, ${count} items`} className="relative flex h-11 w-11 items-center justify-center rounded-full bg-leaf text-white">
              <svg {...icon}><path d="M6 8h12l1 13H5L6 8ZM9 10V6a3 3 0 0 1 6 0v4" /></svg>
              {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-calamansi px-1 text-xs font-bold text-ink">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      {!searching && (
        <section id="top" className="bg-leaf text-white">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 py-12 md:grid-cols-[minmax(0,1fr)_400px] md:py-16">
            <div>
              <h1 className="text-5xl font-extrabold leading-[0.95] sm:text-7xl lg:text-8xl">Anong ulam natin?</h1>
              <p className="mt-6 max-w-md text-lg text-white/80">Your favorite kainan, delivered hot or ready for pick-up.</p>
              <div role="group" aria-label="Order type" className="mt-8 inline-flex rounded-full bg-white/10 p-1">
                {["Delivery", "Pick-up"].map((tab) => (
                  <button key={tab} onClick={() => setMode(tab)} aria-pressed={mode === tab} className={`rounded-full px-6 py-2 font-bold ${mode === tab ? "bg-calamansi text-ink" : "text-white"}`}>{tab}</button>
                ))}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); document.getElementById("restaurants").scrollIntoView({ behavior: "smooth" }) }} className="mt-3 flex max-w-lg flex-col gap-2 rounded-3xl bg-white p-2 sm:flex-row sm:rounded-full">
                <input aria-label="Your address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Enter your delivery address" className="min-w-0 flex-1 rounded-full px-4 py-3 text-ink" />
                <button className="rounded-full bg-brand px-6 py-3 font-bold text-white hover:bg-leaf">Find food</button>
              </form>
              {!user && <button onClick={onSignup} className="mt-5 text-sm font-semibold underline underline-offset-4">Sign up for free delivery on your first order</button>}
            </div>
            <Suggestion mode={mode} onOpenShop={onOpenShop} />
          </div>
        </section>
      )}

      <main className="mx-auto max-w-7xl px-5 py-10">
        {!searching && (
          <>
            <ul className="grid gap-3 md:grid-cols-3">
              {deals.map(([title, code]) => (
                <li key={code} className="flex items-center justify-between gap-3 rounded-2xl bg-calamansi p-4">
                  <span className="font-display text-lg font-extrabold leading-tight">{title}</span>
                  <button onClick={() => { navigator.clipboard?.writeText(code); setCopied(code) }} className="shrink-0 rounded-full border-2 border-dashed border-ink/50 bg-white/60 px-3 py-1.5 text-sm font-bold">
                    {copied === code ? "Copied" : `Copy ${code}`}
                  </button>
                </li>
              ))}
            </ul>

            <h2 className="mt-12 text-3xl font-extrabold">What are you craving?</h2>
            <div className="mt-5 flex gap-4 overflow-x-auto p-1 pb-3 sm:justify-between">
              {cuisines.map((name) => (
                <button key={name} onClick={() => toggle(name)} aria-pressed={picked.includes(name)} className="w-28 shrink-0 text-center">
                  <Picture name={name} className={`mx-auto h-28 w-28 rounded-full ${picked.includes(name) ? "ring-4 ring-brand ring-offset-2" : ""}`} />
                  <span className="mt-2 block font-bold">{name}</span>
                </button>
              ))}
            </div>
          </>
        )}

        <h2 id="restaurants" className="mt-10 scroll-mt-24 text-3xl font-extrabold">
          {searching ? `Results for "${search.trim()}"` : "Kainan near you"}
        </h2>
        <p className="mt-1 text-zinc-500">{results.length} {results.length === 1 ? "restaurant" : "restaurants"}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold">
            {["Relevance", "Fastest delivery", "Distance", "Top rated"].map((option) => <option key={option}>{option}</option>)}
          </select>
          <button onClick={() => setTopOnly(!topOnly)} aria-pressed={topOnly} className={chip(topOnly)}>Rating 4+</button>
          <button onClick={() => setVoucherOnly(!voucherOnly)} aria-pressed={voucherOnly} className={chip(voucherOnly)}>Accepts vouchers</button>
          <select aria-label="More cuisines" value="" onChange={(e) => toggle(e.target.value)} className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold">
            <option value="" disabled>More cuisines</option>
            {others.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          {picked.map((name) => <button key={name} onClick={() => toggle(name)} aria-label={`Remove ${name}`} className={chip(true)}>{name} ✕</button>)}
          {filtering && <button onClick={clear} className="px-2 py-2 text-sm font-bold text-brand underline underline-offset-4">Clear all</button>}
        </div>

        {results.length === 0 && <p className="mt-8 rounded-2xl bg-white p-8 text-center text-zinc-500">No restaurants match. Try removing a filter or searching another dish.</p>}
        <div className="mt-6 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((shop) => (
            <button key={shop.id} onClick={() => onOpenShop(shop)} className="group text-left">
              <span className="relative block overflow-hidden rounded-2xl">
                <Picture name={shop.name} kind={shop.cuisine} className="h-44 w-full transition duration-300 group-hover:scale-105" />
                <span className="absolute bottom-2 left-2 rounded-full bg-white px-3 py-1 text-sm font-bold">{shop.time} min</span>
                {shop.voucher && <span className="absolute left-2 top-2 rounded-full bg-calamansi px-3 py-1 text-xs font-bold">Vouchers</span>}
              </span>
              <span className="mt-3 flex items-center justify-between gap-2">
                <span className="truncate font-display text-lg font-extrabold group-hover:text-brand">{shop.name}</span>
                <span className="shrink-0 rounded-md bg-tint px-2 py-0.5 text-sm font-bold text-leaf">★ {shop.rating}</span>
              </span>
              <span className="block text-sm text-zinc-500">{shop.cuisine}, {shop.km} km</span>
              <span className="block text-sm font-semibold">{mode === "Delivery" ? `₱${shop.fee} delivery` : "Pick-up, no fee"}</span>
            </button>
          ))}
        </div>
      </main>

      {footer}
    </div>
  )
}