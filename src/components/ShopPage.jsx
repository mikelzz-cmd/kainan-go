import { useEffect, useRef, useState } from "react"
import { tags } from "../data/Shops"
import Picture from "./Picture"
import Dialog from "./Dialog"
import Reviews from "./Reviews"
import { AddressButton } from "./UserMenu"
import { primary, outline } from "./styles"

const peso = (amount) => `₱${Number.isInteger(amount) ? amount : amount.toFixed(2)}`

// Sample na paglalarawan ayon sa uri ng pagkain. Palitan ng totoo.
const descriptions = [
  [/milk tea|green tea/i, "Freshly shaken and served cold. A good partner for any meal."],
  [/latte|coffee|macchiato|mocha|frappuccino/i, "Made to order with espresso and milk."],
  [/iced tea|lemonade/i, "A cold, refreshing drink."],
  [/halo|flan|mcflurry|milkshake|pie|buchi|cake|overload|mamon|muffin|ensaymada|polvoron|cupcake|donut|munchkins/i, "Something sweet to end your meal."],
  [/pizza/i, "Baked to order with sauce, cheese and toppings. Good for sharing."],
  [/spaghetti|carbonara|lasagna|macaroni|palabok|pancit|japchae|noodles/i, "A hearty serving, great for merienda."],
  [/burger|big mac|quesadilla|burrito|bunwich/i, "Freshly prepared and packed warm."],
  [/fries|mojos|mashed|bread|garlic rice/i, "A side that goes well with your main."],
  [/with rice|meal/i, "A full meal with rice, good for one."],
  [/chicken|wings|nuggets|bbq|liempo|sisig|squid|pork|lechon|chickenjoy/i, "Cooked to order and packed warm."],
  [/sinigang|bulalo|kare/i, "A warm home-style dish made for sharing."],
]
const describe = (name) => descriptions.find(([pattern]) => pattern.test(name))?.[1] ?? "Prepared when you order."
const isDrink = (name) => /tea|latte|coffee|macchiato|mocha|frappuccino|lemonade|milkshake/i.test(name)
const isSweet = (name) => /halo|flan|mcflurry|pie|buchi|cake|overload|mamon|muffin|ensaymada|polvoron|cupcake|donut|munchkins/i.test(name)

// Ang bundle ay 10% mas mura kaysa sa presyo ng mga item kapag hiwalay
const combo = (name, items) => {
  const separate = items.reduce((sum, item) => sum + item.price, 0)
  const price = Math.round(separate * 0.9)
  const was = items.reduce((sum, item) => sum + item.was, 0)
  return { name, price, was, image: items[0].name, text: `${items.map((item) => item.name).join(" + ")}. Save ₱${Math.floor(separate - price)} vs buying separately.` }
}

function sectionsFor(shop) {
  // Kapag may category ang menu, iyon ang susundin (walang sample discount o bundle)
  if (shop.items[0]?.[2]) {
    const groups = new Map()
    for (const [name, price, category] of shop.items) {
      if (!groups.has(category)) groups.set(category, [])
      groups.get(category).push({ name, price, was: price, image: name, text: "" })
    }
    return [...groups]
  }

  // Sample discount: 25% off sa unang dalawang item
  const all = shop.items.map(([name, was], i) => ({ name, was, price: i < 2 ? Math.round(was * 75) / 100 : was, image: name, text: describe(name) }))
  const [a, b, c, d] = all
  return [
    ["Duo Saver", [combo("Duo Saver", [a, b])]],
    ["Promo", [combo("Solo Treat", [a, c]), combo("Barkada Bundle", [a, b, c, d])]],
    ["Best Sellers", all.slice(0, 3)],
    ["Meals and Mains", all.filter((item) => !isDrink(item.name) && !isSweet(item.name))],
    ["Desserts", all.filter((item) => isSweet(item.name))],
    ["Drinks", all.filter((item) => isDrink(item.name))],
  ].filter(([, items]) => items.length)
}

export default function ShopPage({ shop, banner, mode, setMode, cart, count, subtotal, baseFee, fee, serviceFee, saved, address, user, userMenu, onPickAddress, favorite, onFavorite, onAdd, onChange, onBack, onLogin, onSignup, onCart, onCheckout }) {
  const sections = sectionsFor(shop)
  const [search, setSearch] = useState("")
  const [active, setActive] = useState(sections[0][0])
  const [info, setInfo] = useState(null) // "info" | "group"
  const [noLogo, setNoLogo] = useState(false)
  const [cutlery, setCutlery] = useState(false)
  const tabs = useRef(null)
  const query = search.trim().toLowerCase()
  const shown = sections.map(([title, items]) => [title, items.filter((item) => item.name.toLowerCase().includes(query))]).filter(([, items]) => items.length)
  const categories = [shop.cuisine, ...(shop.extra ?? tags[shop.id] ?? [])]
  const logo = `/images/logos/${shop.name.toLowerCase().replaceAll("'", "").replaceAll(" ", "-")}.png`
  const mine = cart.filter((item) => item.shopId === shop.id)
  const deliveryOff = !shop.pickup && mode === "Pick-up"

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // I-highlight ang tab ng section na tinitingnan
  useEffect(() => {
    const onScroll = () => {
      const passed = [...document.querySelectorAll("[data-section]")].filter((el) => el.getBoundingClientRect().top < 180)
      setActive(passed.at(-1)?.dataset.section ?? sections[0][0])
    }
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const go = (title) => document.querySelector(`[data-section="${title}"]`)?.scrollIntoView({ behavior: "smooth" })

  return (
    <div className="min-h-screen bg-white pb-20 lg:pb-0">
      {banner}

      <header className="sticky top-0 z-30 border-b border-zinc-100 bg-white">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center gap-3 px-5">
          <button onClick={onBack} className="text-2xl font-extrabold text-brand">KainanGo</button>
          <AddressButton address={address} onClick={onPickAddress} className="hidden flex-1 md:flex" />
          <span className="hidden shrink-0 rounded-lg bg-zinc-100 px-3 py-2 text-sm lg:block">{mode === "Delivery" ? "Standard" : "Ready in"} ({shop.time}–{shop.time + 15} mins)</span>
          <div className="ml-auto flex items-center gap-2">
            {userMenu}
            {!user && (
              <>
                <button onClick={onLogin} className={outline}>Log in</button>
                <button onClick={onSignup} className={`${primary} hidden sm:block`}>Sign up for free delivery</button>
              </>
            )}
            <button onClick={onCart} aria-label={`Cart, ${count} items`} className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-100 hover:bg-zinc-200">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 8h12l1 13H5L6 8Z" />
                <path d="M9 10V6a3 3 0 0 1 6 0v4" />
              </svg>
              {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-white">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm font-semibold">
          <button onClick={onBack} className="underline">Restaurants</button>
          <span className="text-zinc-400">›</span>
          <span>{shop.cuisine}</span>
          <span className="text-zinc-400">›</span>
          <span className="text-zinc-500">{shop.name}</span>
        </nav>

        <div className="mt-5 flex flex-wrap items-start gap-6">
          <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-zinc-100 p-3 text-center sm:h-48 sm:w-48">
            {noLogo
              ? <span className="text-2xl font-extrabold text-brand">{shop.name}</span>
              : <img src={logo} alt={`${shop.name} logo`} onError={() => setNoLogo(true)} className="max-h-full max-w-full object-contain" />}
          </div>
          <div className="min-w-0 flex-1 basis-64">
            <p className="text-zinc-500">{categories.join(" · ")}</p>
            <div className="mt-2 flex items-center gap-3">
              <h1 className="text-3xl font-extrabold md:text-4xl">{shop.name}</h1>
              <button onClick={onFavorite} aria-pressed={favorite} aria-label="Add to favorites" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-2xl text-brand">{favorite ? "♥" : "♡"}</button>
            </div>
            <p className="mt-3">
              <span className="font-semibold text-brand">{mode === "Delivery" ? `₱${shop.fee} delivery` : "Pick-up, no fee"}</span>
              <span className="text-zinc-500"> · {shop.time} min · {shop.km} km</span>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-5 font-semibold">
              <span>★ {shop.rating}/5</span>
              <button onClick={() => document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" })} className="underline">See reviews</button>
              <button onClick={() => setInfo("info")} className="underline">More info</button>
            </div>
          </div>
          <button onClick={() => setInfo("group")} className={`${outline} self-end`}>Start group order</button>
        </div>

        {!shop.items[0]?.[2] && (
          <>
            <h2 className="mt-10 text-2xl font-extrabold">Available deals</h2>
            <div className="mt-4 max-w-sm rounded-xl bg-zinc-800 p-5 text-white">
              <p className="font-bold">Bundle and save 10%</p>
              <p className="mt-1 text-sm text-white/80">Choose a Duo Saver or Promo item below.</p>
            </div>
          </>
        )}
      </div>

      <div className="sticky top-[72px] z-20 bg-white shadow-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 pt-3 md:flex-row md:items-center">
          <input type="search" aria-label="Search in menu" placeholder="Search in menu" value={search} onChange={(e) => setSearch(e.target.value)} className="rounded-full bg-zinc-100 px-5 py-2.5 md:w-64" />
          <div ref={tabs} className="flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
            {shown.map(([title, items]) => (
              <button key={title} onClick={() => go(title)} className={`shrink-0 border-b-4 px-4 py-3 text-sm font-bold ${active === title ? "border-zinc-800" : "border-transparent text-zinc-500"}`}>
                {title} ({items.length})
              </button>
            ))}
          </div>
          <button aria-label="More categories" onClick={() => tabs.current.scrollBy({ left: 250, behavior: "smooth" })} className="hidden h-9 w-9 shrink-0 rounded-full border border-zinc-200 shadow md:block">→</button>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-6 lg:grid-cols-[1fr_340px]">
        <main className="min-h-[60vh] min-w-0">
          {!query && <Reviews shop={shop} />}
          {shown.length === 0 && <p className="text-zinc-500">Nothing on the menu matches "{search}".</p>}
          {shown.map(([title, items]) => (
            <section key={title} data-section={title} className="mb-10 scroll-mt-[160px]">
              <h2 className="mb-4 text-2xl font-extrabold">{title}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {items.map((item) => {
                  const qty = mine.find((entry) => entry.name === item.name)?.qty
                  return (
                    <button key={item.name} onClick={() => onAdd(shop, item.name, item.price, item.was, item.image)} disabled={deliveryOff} aria-label={`Add ${item.name}, ${peso(item.price)}`} className="flex gap-3 rounded-xl border border-zinc-200 p-4 text-left hover:border-zinc-400 hover:shadow-md disabled:opacity-50">
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{item.name}</span>
                        <span className="mt-1 block">
                          <span className={item.was > item.price ? "font-semibold text-brand" : ""}>{peso(item.price)}</span>
                          {item.was > item.price && <s className="ml-2 text-sm text-zinc-400">{peso(item.was)}</s>}
                        </span>
                        <span className="mt-2 line-clamp-2 text-sm text-zinc-500">{item.text}</span>
                      </span>
                      <span className="relative h-32 w-32 shrink-0">
                        <Picture name={item.image} className="h-full w-full rounded-lg text-xs" />
                        <span className="absolute bottom-2 right-2 flex h-9 min-w-9 items-center justify-center rounded-full bg-white px-2 text-xl font-semibold shadow-lg">
                          {qty ? <span className="text-base text-brand">{qty}</span> : "+"}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          ))}
        </main>

        <aside className="hidden lg:block">
          <div className="sticky top-[150px] max-h-[calc(100vh-170px)] overflow-y-auto rounded-xl border border-zinc-200 p-5">
            <div className="grid grid-cols-2 rounded-lg bg-zinc-100 p-1">
              {["Delivery", "Pick-up"].map((tab) => (
                <button key={tab} onClick={() => setMode(tab)} aria-pressed={mode === tab} className={`rounded-md py-2 font-semibold ${mode === tab ? "bg-white shadow" : "text-zinc-500"}`}>{tab}</button>
              ))}
            </div>
            {deliveryOff && <p className="mt-3 text-sm text-brand">Pick-up is not available here.</p>}
            {cart.length === 0 ? (
              <p className="py-10 text-center text-zinc-500">Your cart is empty. Add an item to start your order.</p>
            ) : (
              <div className="mt-4">
                {cart[0].shopId !== shop.id && <p className="mb-3 text-sm text-zinc-500">These items are from another restaurant. Adding here starts a new cart.</p>}
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-3 border-b border-zinc-200 py-3 text-sm">
                    <Picture key={item.id} name={item.image ?? item.name} className="h-14 w-14 shrink-0 rounded-lg text-[8px]" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{item.name}</p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="font-semibold">{peso(item.price * item.qty)}</span>
                        <span className="flex items-center gap-2 rounded-full border border-zinc-200 px-1 py-1">
                          <button aria-label={item.qty === 1 ? `Remove ${item.name}` : `Decrease ${item.name}`} onClick={() => onChange(item.id, -1)} className="flex h-7 w-7 items-center justify-center">
                            {item.qty === 1 ? (
                              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
                            ) : "−"}
                          </button>
                          <span>{item.qty}</span>
                          <button aria-label={`Increase ${item.name}`} onClick={() => onChange(item.id, 1)} className="h-7 w-7">+</button>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="space-y-2 border-b border-zinc-200 py-4 text-sm">
                  <p className="flex justify-between"><span>Subtotal</span><span>{peso(subtotal)}</span></p>
                  {mode === "Delivery" && (
                    <p className="flex justify-between">
                      <span>Standard delivery</span>
                      <span>{fee === 0 ? <><s className="mr-2 text-zinc-400">{peso(baseFee)}</s><span className="text-brand">Free</span></> : peso(fee)}</span>
                    </p>
                  )}
                  <p className="flex justify-between"><span>Service fee</span><span>{peso(serviceFee)}</span></p>
                  {mode === "Delivery" && fee > 0 && <p className="text-brand">Add {peso(Math.round((300 - subtotal) * 100) / 100)} more for free delivery.</p>}
                </div>
                <label className="flex items-start justify-between gap-3 py-4 text-sm">
                  <span>
                    <span className="block font-bold">Cutlery</span>
                    <span className="text-zinc-500">{cutlery ? "Cutlery will be included." : "No cutlery. Thanks for reducing waste."}</span>
                  </span>
                  <input type="checkbox" role="switch" checked={cutlery} onChange={(e) => setCutlery(e.target.checked)} className="mt-1 h-5 w-5 accent-brand" />
                </label>
              </div>
            )}
            <div className="sticky -bottom-5 -mx-5 -mb-5 border-t border-zinc-200 bg-white p-5">
              <p className="flex justify-between text-lg font-bold"><span>Total</span><span className={saved > 0 ? "text-brand" : ""}>{peso(subtotal + fee + serviceFee)}</span></p>
              {saved > 0 && <p className="text-right text-sm text-zinc-400"><s>{peso(subtotal + fee + serviceFee + saved)}</s></p>}
              <button onClick={onCheckout} disabled={cart.length === 0} className={`${primary} mt-3 w-full disabled:opacity-40`}>Review payment and address</button>
            </div>
          </div>
        </aside>
      </div>

      {count > 0 && (
        <button onClick={onCart} className="fixed inset-x-4 bottom-4 z-30 flex justify-between rounded-xl bg-brand px-5 py-4 font-bold text-white shadow-lg lg:hidden">
          <span>View cart ({count})</span><span>{peso(subtotal + fee + serviceFee)}</span>
        </button>
      )}

      {info === "info" && (
        <Dialog title={shop.name} onClose={() => setInfo(null)}>
          <p>{categories.join(", ")}</p>
          <p className="mt-2">About {shop.time} minutes, {shop.km} km away.</p>
          <p className="mt-2 text-sm text-zinc-500">Sample details only. Prices and menu are not official.</p>
        </Dialog>
      )}
      {info === "group" && (
        <Dialog title="Order together" onClose={() => setInfo(null)}>
          <p>Group orders let friends add to one cart. This demo has no server yet, so it is not available.</p>
        </Dialog>
      )}
    </div>
  )
}