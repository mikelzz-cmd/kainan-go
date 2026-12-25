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
const size = { title: "Choose your size", required: true, choices: [["Regular", 0], ["Large", 25]] }
const ice = { title: "Ice level", required: true, choices: [["Regular ice", 0], ["Less ice", 0], ["No ice", 0]] }
const riceExtras = { title: "Add-ons", many: true, choices: [["Extra rice", 25], ["Extra gravy", 10], ["Extra sauce", 10]] }
const burgerExtras = { title: "Add-ons", many: true, choices: [["Extra cheese", 15], ["Extra patty", 40], ["No onions", 0]] }
const pizzaExtras = { title: "Add-ons", many: true, choices: [["Extra cheese", 49], ["Extra toppings", 69]] }

function groupsFor(name) {
  const has = (pattern) => pattern.test(name)
  if (has(/happy meal/i)) return [toys, fries, mealDrink]
  const meal = has(/meal|with (rice|fries|drink)|w\/|combo|saver|treat|bundle/i)
  if (!meal && has(/tea\b|latte|coffee|macchiato|mocha|frappuccino|americano|lemonade|juice|coke|sprite|float|shake/i)) {
    return [...(has(/large|regular|medium|small|tall|grande|venti|\boz\b/i) ? [] : [size]), ...(has(/hot|brewed/i) ? [] : [ice])]
  }
  if (has(/cake|pie|sundae|mcflurry|halo|flan|donut|munchkins|ensaymada|polvoron|muffin|mamon|cone|water|gravy|sauce|\brice$/i)) return []
  if (has(/pizza/i)) return [pizzaExtras, addDrink]
  const burger = has(/burger(?! steak)|big mac|yum|champ|sandwich|bunwich/i)
  if (meal && (burger || has(/fries/i))) return [fries, mealDrink]
  if (meal) return [mealDrink, riceExtras]
  if (burger) return [burgerExtras, addDrink]
  if (has(/fries|nachos|mojos|nuggets|bucket/i)) return [addDrink]
  return [riceExtras, addDrink]
}

export default function ItemDialog({ item, deal, suggestions, onClose, onAdd }) {
  const ref = useRef(null)
  const groups = groupsFor(item.name)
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