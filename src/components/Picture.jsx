import { useState } from "react"

// Stock photos ito (Unsplash), hindi mismong produkto ng kainan.
// Kapag may sariling picture sa images folder, iyon ang uunahin.
const stock = (id) => `https://images.unsplash.com/photo-${id}?w=500&h=400&fit=crop`
const photos = [
  [/halo|flan|mcflurry|milkshake|pie|buchi/i, "1563805042-7684c019e1cb"],
  [/milk tea|taro|lychee/i, "1558857563-b371033873b8"],
  [/latte|coffee|macchiato|mocha|frappuccino/i, "1509042239860-f550ce710b93"],
  [/iced tea|lemonade/i, "1513558161293-cdaf765ed2fd"],
  [/fries|mojos|potato/i, "1573080496219-bb080dd4f877"],
  [/burger|big mac|yumburger|quesadilla|burrito|bunwich/i, "1568901346375-23c9450c58cd"],
  [/pizza/i, "1513104890138-7c749659a591"],
  [/spaghetti|carbonara|lasagna|macaroni|palabok|pancit|japchae|noodles/i, "1551183053-bf91a1d81141"],
  [/donut|munchkins/i, "1551024601-bec78aea704b"],
  [/cake|overload|mamon|muffin|ensaymada|polvoron|cupcake/i, "1578985545062-69928b1d9587"],
  [/bread/i, "1509440159596-0249088772ff"],
  [/inasal|bbq|liempo|squid|sisig|lechon/i, "1529193591184-b1d58069ecdd"],
  [/chicken|wings|nuggets|chickenjoy|dokito/i, "1626082927389-6cd097cdc6ec"],
  [/sinigang|bulalo|kare|soup/i, "1547592166-23ac45744acd"],
]
const byCuisine = { Chicken: "chicken", Burgers: "burger", Pizza: "pizza", Cakes: "cake", Coffee: "coffee", "Milk Tea": "milk tea", American: "fries" }
const rice = "1512058564366-18510be2db19" // para sa iba pang ulam at rice meals
const stockFor = (text) => stock(photos.find(([pattern]) => pattern.test(text))?.[1] ?? rice)

const picture = (name) => `/images/${name.toLowerCase().replaceAll("'", "").replaceAll(" ", "-")}.jpg`

// Sariling picture muna, tapos stock photo, tapos pangalan kung parehong wala
export default function Picture({ name, kind = name, className }) {
  const [step, setStep] = useState(0)
  const sources = [picture(name), stockFor(byCuisine[kind] ?? kind)]
  if (step >= sources.length) return <div className={`flex items-center justify-center bg-tint p-2 text-center text-sm font-semibold text-brand ${className}`}>{name}</div>
  return <img src={sources[step]} alt={name} loading="lazy" onError={() => setStep(step + 1)} className={`object-cover ${className}`} />
}