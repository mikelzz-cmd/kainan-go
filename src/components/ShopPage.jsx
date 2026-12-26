import { useEffect, useRef, useState } from "react"
import { tags } from "../data/shops"
import Picture, { PhotoCredits } from "./Picture"
import Dialog from "./Dialog"
import Reviews from "./Reviews"
import ItemDialog, { isDrinkItem } from "./ItemDialog"
import { AddressButton } from "./UserMenu"
import { primary, outline } from "./styles"

const peso = (amount) => `₱${Number.isInteger(amount) ? amount : amount.toFixed(2)}`

// Sample na discount sa lahat ng item (porsyento). Gawing 0 kung ayaw mo ng discount.
export const DEAL = 15
const discounted = (price) => Math.round(price * (100 - DEAL)) / 100
const icon = { viewBox: "0 0 24 24", className: "h-5 w-5 shrink-0", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }
const bag = "M6 8h12l1 13H5L6 8ZM9 10V6a3 3 0 0 1 6 0v4"
const percent = "M19 5 5 19M7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM16.500 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"

// Sample na paglalarawan ayon sa uri ng pagkain. Palitan ng totoo.
const descriptions = [
  [/^(paa|pecho)|inasal/i, "Chargrilled chicken with a smoky inasal marinade."],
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
  return { name, price, was, image: items[0].name, parts: items.map((item) => item.name), text: `${items.map((item) => item.name).join(" + ")}. Save ₱${Math.floor(separate - price)} vs buying separately.` }
}

function sectionsFor(shop) {
  // Kapag may category ang menu, iyon ang susundin (walang sample discount o bundle)
  if (shop.items[0]?.[2]) {
    const groups = new Map()
    for (const [name, price, category] of shop.items) {
      if (!groups.has(category)) groups.set(category, [])
      groups.get(category).push({ name, price: discounted(price), was: price, image: name, category, text: describe(name) })
    }
    return [...groups]
  }

  const all = shop.items.map(([name, was]) => ({ name, was, price: discounted(was), image: name, text: describe(name) }))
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

// Hanggang 3 panghimagas, inumin, o side mula sa parehong kainan
function extrasFor(sections, chosen, cuisine) {
  const all = sections.flatMap(([, items]) => items).filter((item, index, list) => !item.parts && item.name !== chosen.name && list.findIndex((other) => other.name === item.name) === index)
  const drink = (item) => isDrinkItem(item.name, item.category, cuisine)
  const treats = all.filter((item) => !drink(item) && /cake|muffin|donut|cookie|brownie|croissant|roll|pie|sundae|fries|flan|mamon/i.test(item.name))
  // Sa inumin, pagkain muna ang iminumungkahi. Sa pagkain, puwede ring inumin.
  const list = drink(chosen) && treats.length ? treats : [...treats, ...all.filter(drink)]
  return list.sort((a, b) => a.price - b.price).slice(0, 3)
}

export default function ShopPage({ shop, banner, mode, setMode, cart, count, subtotal, baseFee, fee, serviceFee, saved, address, user, userMenu, onPickAddress, favorite, onFavorite, onAdd, onChange, onBack, onLogin, onSignup, onCart, onCheckout, onSearch, onPro }) {
  const sections = sectionsFor(shop)
  const [search, setSearch] = useState("")
  const [active, setActive] = useState(sections[0][0])
  const [info, setInfo] = useState(null) // "info" | "group"
  const [noLogo, setNoLogo] = useState(false)
  const [cutlery, setCutlery] = useState(false)
  const [chosen, setChosen] = useState(null) // item na pinipilian ng options
  const [everywhere, setEverywhere] = useState("") // search sa buong KainanGo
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
          <AddressButton address={address} onClick={onPickAddress} className="hidden max-w-xs md:flex" />
          <span className="hidden shrink-0 items-center gap-2 rounded-lg bg-zinc-100 px-3 py-2 text-sm font-bold xl:flex">
            <svg {...icon}><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" /></svg>
            {shop.time}–{shop.time + 15} mins
          </span>
          <form onSubmit={(e) => { e.preventDefault(); if (everywhere.trim()) onSearch(everywhere.trim()) }} className="hidden min-w-0 flex-1 items-center gap-2 rounded-full bg-zinc-100 px-4 lg:flex">
            <svg {...icon}><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" /></svg>
            <input type="search" aria-label="Search in KainanGo" placeholder="Search in KainanGo" value={everywhere} onChange={(e) => setEverywhere(e.target.value)} className="w-full min-w-0 bg-transparent py-2.5 outline-none" />
          </form>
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

        <div className="mt-5 flex flex-wrap items-end gap-6">
          <div className="flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-zinc-100 sm:h-48 sm:w-48">
            {noLogo
              ? <Picture name={shop.name} kind={shop.cuisine} className="h-full w-full" />
              : <img src={logo} alt={`${shop.name} logo`} onError={() => setNoLogo(true)} className="max-h-full max-w-full object-contain p-3" />}
          </div>
          <div className="min-w-0 flex-1 basis-64">
            <p className="text-zinc-500">{categories.join(" · ")}</p>
            <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">{shop.name}</h1>
            <p className="mt-3 text-sm font-bold">No min. order</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 font-bold">
              <span><span className="text-amber-500">★</span> {shop.rating}/5</span>
              <button onClick={() => document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" })}>See reviews</button>
              <button onClick={() => setInfo("info")} className="flex items-center gap-2"><svg {...icon}><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01" /></svg>More info</button>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setInfo("group")} className={`${outline} flex items-center gap-3 py-3`}>
              <svg {...icon}><path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 3a4 4 0 0 1 0 8M19 15.500c2 1 3 3 3 5.500" /></svg>
              Start group order
            </button>
            <button onClick={onFavorite} aria-pressed={favorite} aria-label="Add to favorites" className={`${outline} flex items-center gap-3 py-3`}>
              <svg {...icon} fill={favorite ? "currentColor" : "none"} className={`h-5 w-5 ${favorite ? "text-brand" : ""}`}><path d="M12 20S4 15 4 9a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11Z" /></svg>
              {favorite ? "Saved" : "Add to favorites"}
            </button>
          </div>
        </div>
        <p className="mt-6 text-sm">
          {mode === "Delivery" ? `₱${shop.fee} delivery` : "Pick-up, no fee"} · {shop.km} km away ·{" "}
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.name} ${address || "Quezon City"}`)}`} target="_blank" rel="noreferrer" className="font-bold text-brand underline underline-offset-4">Open in Maps</a>
        </p>
      </div>

      <div className="border-t border-zinc-200">
        <div className="mx-auto max-w-6xl px-5 py-10">
          <h2 className="text-2xl font-extrabold">Available deals</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-[repeat(2,minmax(0,350px))]">
            {[
              ["bg-zinc-800 text-white", "Member deals", "Join KainanPro for free delivery and more", onPro],
              ...(DEAL ? [["bg-tint text-brand", `${DEAL}% off`, "Valid for all items. Auto applied", () => go(sections[0][0])]] : []),
            ].map(([color, title, text, action]) => (
              <button key={title} onClick={action} className={`relative min-h-32 overflow-hidden rounded-xl p-4 text-left ${color}`}>
                <span className="flex items-center gap-2 font-extrabold"><svg {...icon}><path d={percent} /></svg>{title}</span>
                <span className={`mt-2 block max-w-64 text-sm ${color.includes("tint") ? "text-zinc-800" : ""}`}>{text}</span>
                <svg {...icon} className="absolute -bottom-4 -right-3 h-20 w-20 opacity-20"><path d={percent} /></svg>
              </button>
            ))}
          </div>
        </div>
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
                  const qty = mine.filter((entry) => entry.name === item.name).reduce((sum, entry) => sum + entry.qty, 0)
                  return (
                    <button key={item.name} onClick={() => setChosen(item)} disabled={deliveryOff} aria-label={`Add ${item.name}, ${peso(item.price)}`} className="flex gap-3 rounded-xl border border-zinc-200 p-4 text-left hover:border-zinc-400 hover:shadow-md disabled:opacity-50">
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
                        <span className={`absolute bottom-2 right-2 flex h-9 min-w-9 items-center justify-center rounded-full px-2 text-xl font-semibold shadow-lg ${qty ? "bg-zinc-800 text-white" : "bg-white"}`}>
                          {qty ? <span className="text-base">{qty}</span> : "+"}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          ))}
          <PhotoCredits />
        </main>

        <aside className="hidden lg:block">
          <div className="sticky top-[150px] max-h-[calc(100vh-170px)] overflow-y-auto rounded-xl border border-zinc-200 p-5">
            <div className="grid grid-cols-2 rounded-lg bg-zinc-100 p-1">
              {["Delivery", "Pick-up"].map((tab) => (
                <button key={tab} onClick={() => setMode(tab)} aria-pressed={mode === tab} className={`relative rounded-md py-3 font-semibold ${mode === tab ? "bg-white shadow" : "text-zinc-500"}`}>
                  {tab}
                  {tab === "Pick-up" && shop.pickup && <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-tint px-2 text-xs font-bold text-brand">No fee</span>}
                </button>
              ))}
            </div>
            {deliveryOff && <p className="mt-3 text-sm text-brand">Pick-up is not available here.</p>}
            {cart.length === 0 ? (
              <div className="py-10 text-center">
                <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-tint text-brand"><svg {...icon} strokeWidth={1.5} className="h-12 w-12"><path d={bag} /></svg></span>
                <p className="mt-5 text-xl font-extrabold">Hungry?</p>
                <p className="mx-auto mt-2 max-w-56">You haven't added anything to your cart!</p>
              </div>
            ) : (
              <div className="mt-4">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-3 border-b border-zinc-200 py-3 text-sm">
                    <Picture key={item.id} name={item.image ?? item.name} className="h-14 w-14 shrink-0 rounded-lg text-[8px]" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{item.name}</p>
                      {item.options && <p className="mt-0.5 text-xs text-zinc-500">{item.options}</p>}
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
              <p className="flex justify-between text-lg font-bold"><span>Total <span className="text-xs font-normal text-zinc-500">(incl. fees)</span></span><span className={saved > 0 ? "text-brand" : ""}>{peso(subtotal + fee + serviceFee)}</span></p>
              {saved > 0 && <p className="text-right text-sm text-zinc-400"><s>{peso(subtotal + fee + serviceFee + saved)}</s></p>}
              {cart.length > 0 && <button onClick={onCart} className="mt-1 text-sm font-bold underline underline-offset-4">See summary</button>}
              <button onClick={onCheckout} disabled={cart.length === 0} className={`${primary} mt-3 w-full disabled:opacity-40`}>Review payment and address</button>
            </div>
          </div>
        </aside>
      </div>

      {cart.length > 0 && (
        <button onClick={onCart} className="fixed inset-x-4 bottom-4 z-30 flex justify-between rounded-xl bg-brand px-5 py-4 font-bold text-white shadow-lg lg:hidden">
          <span>View cart ({cart.reduce((sum, item) => sum + item.qty, 0)})</span><span>{peso(subtotal + fee + serviceFee)}</span>
        </button>
      )}

      {chosen && (
        <ItemDialog
          item={chosen} cuisine={shop.cuisine} deal={DEAL} onClose={() => setChosen(null)}
          suggestions={extrasFor(sections, chosen, shop.cuisine)}
          onAdd={({ price, was, options, qty, others }) => {
            onAdd(shop, chosen.name, price, was, chosen.image, options, qty)
            others.forEach((entry) => onAdd(shop, entry.name, entry.price, entry.was, entry.image))
            setChosen(null)
          }}
        />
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