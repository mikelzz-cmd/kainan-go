import { useEffect, useRef, useState } from "react"
import Picture from "./Picture"
import { input } from "./styles"

const peso = (amount) => `₱${Number.isInteger(amount) ? amount : amount.toFixed(2)}`
const cents = (amount) => Math.round(amount * 100) / 100
const SHOWN = 5 // ilang choice muna bago "View more"

// Sample na options at presyo. Dito magdagdag o magbago.
// Bawat choice: [pangalan, dagdag bayad bago ang discount]
const toys = { title: "Choose your toy or book", required: true, choices: ["Toy car", "Puzzle set", "Story book", "Coloring book", "Spinning top", "Sticker book", "Building blocks"].map((name) => [name, 0]) }
const fries = { title: "Choose your fries", required: true, choices: [["Regular fries", 0], ["Medium fries", 30], ["Large fries", 60], ["Cheese fries, regular", 15], ["Cheese fries, large", 70], ["BBQ fries, medium", 40]] }
const drinks = [["Iced tea, regular", 0], ["Coke, regular", 0], ["Iced tea, large", 25], ["Coke, large", 25], ["Sprite, regular", 0], ["Royal, regular", 0], ["Pineapple juice", 30], ["Hot coffee", 20], ["Bottled water", 10]]
const mealDrink = { title: "Choose your drink", required: true, choices: drinks }
const addDrink = { title: "Add a drink", choices: drinks.map(([name, price]) => [name, price || 35]) }
const riceExtras = { title: "Add-ons", many: true, choices: [["Extra rice", 25], ["Extra gravy", 10], ["Extra sauce", 10]] }
const burgerExtras = { title: "Add-ons", many: true, choices: [["Extra cheese", 15], ["Extra patty", 40], ["No onions", 0]] }
const sandwichExtras = { title: "Preferences", many: true, choices: [["Warm it up", 0], ["Extra cheese", 25], ["No mayo", 0]] }
const pizzaExtras = { title: "Add-ons", many: true, choices: [["Extra cheese", 49], ["Extra toppings", 69]] }

// Para sa mga inumin
const size = { title: "Choose your size", required: true, choices: [["Regular", 0], ["Large", 25]] }
const cafeSize = { title: "Choose your size", required: true, choices: [["Tall", 0], ["Grande", 20], ["Venti", 40]] }
const ice = { title: "Ice level", required: true, choices: [["Regular ice", 0], ["Less ice", 0], ["No ice", 0]] }
const sugar = { title: "Sugar level", required: true, choices: [["100% sugar", 0], ["75% sugar", 0], ["50% sugar", 0], ["25% sugar", 0], ["No sugar", 0]] }
const sinkers = { title: "Add-ons", many: true, choices: [["Pearls", 15], ["Nata de coco", 15], ["Egg pudding", 20], ["Cream cheese", 25], ["Grass jelly", 15]] }
const milk = { title: "Milk", choices: [["Whole milk", 0], ["Non-fat milk", 0], ["Soy milk", 30], ["Oat milk", 35], ["Almond milk", 35]] }
const coffeeExtras = { title: "Add-ons", many: true, choices: [["Extra espresso shot", 30], ["Vanilla syrup", 25], ["Caramel syrup", 25], ["Whipped cream", 20]] }
const frappeExtras = { title: "Add-ons", many: true, choices: [["Whipped cream", 0], ["Caramel drizzle", 25], ["Java chips", 30], ["Extra espresso shot", 30]] }

const drinkName = /milk tea|green tea|\btea\b|latte|coffee|macchiato|cappuccino|flat white|espresso|ristretto|cold brew|mocha|frappuccino|americano|refresher|chocolate$|strawberry drink|lemonade|juice|coke|sprite|float|shake/i
const notDrink = /cake|pie|cookie|muffin|donut|brownie|croissant|bread|roll|munchkins|sandwich|wrap|waffle|tiramisu|bean|instant|bottled|water|sundae|mcflurry/i

// category: galing sa menu kung meron. cuisine: uri ng kainan.
export function isDrinkItem(name, category = "", cuisine = "") {
  if (/bakery|donut|munchkin|cake|dessert|pastr|sandwich|^other$/i.test(category) || notDrink.test(name)) return false
  if (/espresso|coffee|frappuccino|tea|refresher|beverage|drink/i.test(category)) return true
  return drinkName.test(name) || (!category && (cuisine === "Coffee" || cuisine === "Milk Tea"))
}

function drinkGroups(name, category, cuisine) {
  const has = (pattern) => pattern.test(`${name} ${category}`)
  const sized = /large|regular|medium|small|tall|grande|venti|\boz\b/i.test(name)
  const pick = (group) => (sized ? [] : [group])
  if (has(/coke|sprite|royal|juice|soda|softdrink/i)) return [...pick(size), ice]
  if (has(/frappuccino/i)) return [...pick(cafeSize), frappeExtras]
  if (has(/milk tea/i) || (cuisine === "Milk Tea" && !has(/coffee/i))) return [...pick(size), sugar, ice, sinkers]

  const iced = has(/iced|cold|frap|float|shake|refresher|strawberry drink/i)
  const tea = has(/\btea\b|refresher/i) && !has(/latte/i)
  const coffee = !tea && !has(/chocolate$|strawberry drink/i)
  const milky = has(/latte|cappuccino|flat white|macchiato|mocha|ristretto/i)
  const single = /^espresso( macchiato)?$/i.test(name) // walang size ang espresso shot
  return [
    ...(single ? [] : pick(/starbucks|espresso|frappuccino|cold coffee|refresher/i.test(category) ? cafeSize : size)),
    ...(iced ? [ice] : []),
    ...(milky ? [milk] : []),
    ...(coffee ? [coffeeExtras] : []),
  ]
}

function groupsFor(item, cuisine) {
  const { name, category = "", parts } = item
  const has = (pattern) => pattern.test(name)

  // Bundle: nakadepende sa laman nito
  if (parts) {
    const count = parts.filter((part) => isDrinkItem(part, "", cuisine)).length
    if (count === parts.length) return [sugar, ice]
    if (count > 0) return []
    return parts.some((part) => /chicken|pork|rice|sisig|bbq/i.test(part)) ? [mealDrink, riceExtras] : [addDrink]
  }

  if (has(/happy meal/i)) return [toys, fries, mealDrink]
  const meal = has(/meal|with (rice|fries|drink)|w\/|combo|saver|treat|bundle/i)
  if (!meal && isDrinkItem(name, category, cuisine)) return drinkGroups(name, category, cuisine)

  if (/sandwich/i.test(category) || has(/sandwich|wrap|clubhouse/i)) return [sandwichExtras, addDrink]
  if (/bakery|donut|munchkin|cake|dessert|pastr|^other$/i.test(category)) return []
  if (has(/cake|pie|sundae|mcflurry|halo|flan|donut|munchkins|ensaymada|polvoron|muffin|mamon|cookie|brownie|cone|water|gravy|sauce|\brice$/i)) return []
  if (has(/pizza/i) || cuisine === "Pizza" && !has(/chicken|pasta|spaghetti|lasagn|carbonara|mojos|fries/i)) return [pizzaExtras, addDrink]
  const burger = has(/burger(?! steak)|big mac|yum|champ|bunwich/i)
  if (meal && (burger || has(/fries/i))) return [fries, mealDrink]
  // Extra rice at gravy: sa ulam na may kanin lang
  const ulam = has(/chicken(?! (sandwich|nuggets|burger|wrap|caesar))|pork|liempo|paa|pecho|inasal|bbq|barbecue|sisig|steak|tapa|bangus|longganisa|chickenjoy|lechon|rice|squid|calamares|adobo|sinigang|bulalo|kare|shanghai|wings/i)
  if (meal) return ulam ? [mealDrink, riceExtras] : [mealDrink]
  if (burger) return [burgerExtras, addDrink]
  if (has(/burrito|taco|quesadilla|nachos/i)) return [addDrink]
  if (ulam && !has(/bucket|spaghetti|palabok|pasta|nuggets/i)) return [riceExtras, addDrink]
  return [addDrink]
}

export default function ItemDialog({ item, cuisine, deal, suggestions, onClose, onAdd }) {
  const ref = useRef(null)
  const groups = groupsFor(item, cuisine)
  const [picks, setPicks] = useState({}) // pamagat ng group -> listahan ng napili
  const [more, setMore] = useState([]) // mga group na naka-"View more"
  const [together, setTogether] = useState([])
  const [note, setNote] = useState("")
  const [qty, setQty] = useState(1)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])

  const sale = (price) => cents((price * (100 - deal)) / 100)
  const picked = (group) => picks[group.title] ?? []
  const selected = groups.flatMap((group) => group.choices.filter(([label]) => picked(group).includes(label)))
  const price = cents(item.price + selected.reduce((sum, [, extra]) => sum + sale(extra), 0))
  const was = cents(item.was + selected.reduce((sum, [, extra]) => sum + extra, 0))
  const others = suggestions.filter((entry) => together.includes(entry.name))
  const total = cents(price * qty + others.reduce((sum, entry) => sum + entry.price, 0))
  const ready = groups.every((group) => !group.required || picked(group).length > 0)
  const off = item.was > item.price ? Math.round((1 - item.price / item.was) * 100) : 0

  function choose(group, label) {
    const current = picked(group)
    const next = !group.many ? [label] : current.includes(label) ? current.filter((entry) => entry !== label) : [...current, label]
    setPicks({ ...picks, [group.title]: next })
  }

  function submit(event) {
    event.preventDefault()
    if (!ready) return
    const labels = selected.map(([label]) => label)
    if (note.trim()) labels.push(`Note: ${note.trim()}`)
    onAdd({ price, was, options: labels.join(", "), qty, others })
  }

  const badge = (required) => (
    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${required ? "bg-brand text-white" : "bg-zinc-100 text-zinc-600"}`}>{required ? "Required" : "Optional"}</span>
  )

  return (
    <dialog ref={ref} onClose={onClose} aria-label={item.name} className="m-auto max-h-[92dvh] w-[calc(100%-1rem)] max-w-xl overflow-hidden rounded-2xl p-0 backdrop:bg-black/50">
      <form onSubmit={submit} className="flex max-h-[92dvh] flex-col">
        <div className="relative flex min-h-0 flex-col">
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg">✕</button>
          {scrolled && <p className="absolute inset-x-0 top-0 z-10 truncate border-b border-zinc-200 bg-white py-4 pl-6 pr-20 font-display text-lg font-extrabold">{item.name}</p>}

          <div onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 240)} className="min-h-0 overflow-y-auto">
            <Picture name={item.image} className="h-64 w-full shrink-0" />
            <div className="p-6">
              <h2 className="text-2xl font-extrabold">{item.name}</h2>
              <p className="mt-3 flex flex-wrap items-baseline gap-2">
                <span className="text-xl font-extrabold text-brand">{peso(item.price)}</span>
                {off > 0 && <><s className="text-zinc-400">{peso(item.was)}</s><span className="font-bold text-brand">{off}% off</span></>}
              </p>
              {item.text && <p className="mt-3 text-zinc-600">{item.text}</p>}

              {groups.map((group) => {
                const open = more.includes(group.title)
                const list = open ? group.choices : group.choices.slice(0, SHOWN)
                return (
                  <fieldset key={group.title} className={`mt-5 rounded-xl border border-zinc-200 p-5 ${group.required ? "bg-tint/60" : ""}`}>
                    <legend className="sr-only">{group.title}</legend>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-extrabold">{group.title}</p>
                        <p className="text-sm font-semibold text-zinc-600">{group.many ? "Select any" : "Select 1"}</p>
                      </div>
                      {badge(group.required)}
                    </div>
                    <div className="mt-2">
                      {list.map(([label, extra]) => (
                        <label key={label} className="flex cursor-pointer items-center gap-3 py-2.5">
                          <span className="flex-1 font-semibold">{label}</span>
                          <span className="text-right text-sm">
                            {extra ? <><span className="block font-bold text-brand">+ {peso(sale(extra))}</span>{deal > 0 && <s className="block text-zinc-400">{peso(extra)}</s>}</> : "Free"}
                          </span>
                          <input type={group.many ? "checkbox" : "radio"} name={group.title} checked={picked(group).includes(label)} onChange={() => choose(group, label)} className="h-5 w-5 shrink-0 accent-brand" />
                        </label>
                      ))}
                    </div>
                    {group.choices.length > SHOWN && (
                      <button type="button" aria-expanded={open} onClick={() => setMore(open ? more.filter((title) => title !== group.title) : [...more, group.title])} className="mt-1 font-bold">
                        {open ? "⌃ View less" : `⌄ View ${group.choices.length - SHOWN} more`}
                      </button>
                    )}
                  </fieldset>
                )
              })}

              {suggestions.length > 0 && (
                <fieldset className="mt-6">
                  <legend className="sr-only">Frequently bought together</legend>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-lg font-extrabold">Frequently bought together</p>
                    {badge(false)}
                  </div>
                  {suggestions.map((entry) => (
                    <label key={entry.name} className="flex cursor-pointer items-center gap-3 py-2">
                      <Picture name={entry.image} className="h-12 w-12 shrink-0 rounded-lg text-[8px]" />
                      <span className="min-w-0 flex-1 font-semibold">{entry.name}</span>
                      <span className="text-sm font-bold text-brand">+ {peso(entry.price)}</span>
                      <input type="checkbox" checked={together.includes(entry.name)} onChange={() => setTogether(together.includes(entry.name) ? together.filter((name) => name !== entry.name) : [...together, entry.name])} className="h-5 w-5 shrink-0 accent-brand" />
                    </label>
                  ))}
                </fieldset>
              )}

              <label className="mt-6 block border-t border-zinc-200 pt-5 text-lg font-extrabold">
                Special instructions
                <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={150} rows={2} placeholder="e.g. No onions, please" className={`${input} mt-2 text-sm font-normal`} />
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-zinc-200 p-4 sm:px-6">
          <button type="button" aria-label="Decrease quantity" disabled={qty === 1} onClick={() => setQty(qty - 1)} className="h-10 w-10 shrink-0 rounded-full border border-zinc-300 text-xl disabled:opacity-40">−</button>
          <span aria-live="polite" className="w-5 text-center font-bold">{qty}</span>
          <button type="button" aria-label="Increase quantity" onClick={() => setQty(qty + 1)} className="h-10 w-10 shrink-0 rounded-full border border-zinc-300 text-xl">+</button>
          <button disabled={!ready} className="ml-2 flex-1 rounded-xl bg-brand py-4 font-bold text-white hover:bg-leaf disabled:cursor-not-allowed disabled:bg-zinc-300">
            Add to cart · {peso(total)}
          </button>
        </div>
      </form>
    </dialog>
  )
}