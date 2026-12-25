import { useEffect, useState } from "react"
import { menus } from "../data/menus"

// Pagkakasunod ng photo:
// 1. Sarili mong picture sa public/images/ (laging ito ang nauuna)
// 2. Para sa pagkain: libreng photo mula sa Wikimedia Commons, hinahanap ayon sa pangalan
// 3. Stock photo (Unsplash), tapos pangalan kung wala talaga

const dishNames = new Set(Object.values(menus).flat().map(([name]) => name))

// [salita sa pangalan ng pagkain, salitang ihahanap]. Ang unang tumama ang gagamitin.
// Magdagdag dito kung may pagkaing mali ang lumalabas na picture.
const searches = [
  [/super meal/i, "fried chicken rice meal"],
  [/champ/i, "hamburger"],
  [/longganisa/i, "longganisa"],
  [/sausage/i, "breakfast sausage"],
  [/cone/i, "ice cream cone"],
  [/halo[- ]?halo/i, "halo-halo dessert"],
  [/leche flan|\bflan\b/i, "leche flan"],
  [/mais/i, "mais con yelo"],
  [/buchi/i, "buchi sesame balls"],
  [/mcflurry/i, "McFlurry"],
  [/sundae/i, "ice cream sundae"],
  [/float/i, "ice cream float"],
  [/milkshake|shake/i, "milkshake"],
  [/frappu/i, "frappuccino"],
  [/macchiato/i, "latte macchiato"],
  [/mocha/i, "caffe mocha"],
  [/latte/i, "caffe latte"],
  [/americano|coffee|brew/i, "cup of coffee"],
  [/milk tea|boba|taro/i, "bubble tea"],
  [/iced tea/i, "iced tea glass"],
  [/lemonade/i, "lemonade glass"],
  [/coke|sprite|royal|soda|softdrink/i, "cola glass ice"],
  [/water/i, "bottled water"],
  [/juice/i, "fruit juice glass"],
  [/donut|doughnut/i, "donuts"],
  [/munchkin/i, "doughnut holes"],
  [/ensaymada/i, "ensaymada"],
  [/polvoron/i, "polvoron"],
  [/mamon/i, "mamon cake"],
  [/muffin/i, "muffin"],
  [/cupcake/i, "cupcake"],
  [/ube.*cake|cake.*ube/i, "ube cake"],
  [/mango.*(cake|cream)/i, "mango cake"],
  [/cheesecake/i, "cheesecake"],
  [/cake|overload|dedication/i, "chocolate cake"],
  [/pie/i, "fried pie dessert"],
  [/spaghetti/i, "Filipino spaghetti"],
  [/carbonara/i, "carbonara"],
  [/lasagn/i, "lasagna"],
  [/macaroni/i, "macaroni salad"],
  [/palabok/i, "pancit palabok"],
  [/pancit|canton|bihon/i, "pancit canton"],
  [/japchae/i, "japchae"],
  [/pizza|margherita|pepperoni|hawaiian|supreme/i, "pizza"],
  [/burger|big mac|cheesedog|yum/i, "hamburger"],
  [/hotdog|hot dog/i, "hot dog"],
  [/burrito/i, "burrito"],
  [/quesadilla/i, "quesadilla"],
  [/nachos/i, "nachos"],
  [/taco/i, "tacos"],
  [/shawarma/i, "shawarma wrap"],
  [/sandwich|bunwich|clubhouse/i, "sandwich"],
  [/mojos/i, "potato wedges"],
  [/fries/i, "french fries"],
  [/mashed/i, "mashed potatoes"],
  [/nuggets/i, "chicken nuggets"],
  [/wings/i, "chicken wings"],
  [/sisig/i, "sisig"],
  [/lechon/i, "lechon kawali"],
  [/liempo/i, "inihaw na liempo"],
  [/pork (bbq|barbecue)/i, "pork barbecue skewers"],
  [/inasal|^paa|^pecho/i, "chicken inasal"],
  [/chicken (bbq|barbecue)/i, "barbecue chicken"],
  [/kare/i, "kare-kare"],
  [/sinigang/i, "sinigang"],
  [/bulalo/i, "bulalo"],
  [/caldereta/i, "kaldereta"],
  [/adobo/i, "adobo"],
  [/bangus/i, "bangus dish"],
  [/squid|calamares|pusit/i, "calamares"],
  [/shrimp|hipon/i, "shrimp dish"],
  [/siomai/i, "siomai"],
  [/lumpia|shanghai/i, "lumpiang shanghai"],
  [/chopsuey|vegetable/i, "chopsuey"],
  [/salad/i, "salad bowl"],
  [/soup/i, "soup bowl"],
  [/chicken|chickenjoy|dokito/i, "fried chicken"],
  [/pork|tonkatsu/i, "pork chop dish"],
  [/beef|tapa|steak/i, "beef tapa"],
  [/egg/i, "fried egg"],
  [/garlic rice|java rice|rice/i, "sinangag rice"],
  [/bread|roll|pandesal/i, "bread rolls"],
  [/gravy|sauce|dip/i, "gravy sauce"],
]
const queryFor = (name) =>
  searches.find(([pattern]) => pattern.test(name))?.[1] ??
  name.replace(/\(.*?\)|\d+[- ]?(pc|pcs|oz)?\b|\b(solo|meal|value|regular|large|medium|small|family|with|w\/)\b/gi, " ").replace(/\s+/g, " ").trim()

// Pictures sa front page: iba-iba ang hinahanap sa bawat kainan at cuisine para hindi magkakamukha
const covers = {
  Chicken: "fried chicken", Filipino: "kare-kare", Burgers: "cheeseburger", Pizza: "margherita pizza",
  Cakes: "strawberry cake", Coffee: "cup of coffee", "Milk Tea": "bubble tea",
  Jollibee: "Chickenjoy", "McDonald's": "Big Mac", "Mang Inasal": "chicken inasal", KFC: "fried chicken bucket",
  Greenwich: "lasagna", "Shakey's": "pepperoni pizza", "Pizza Hut": "pan pizza", "Angel's Pizza": "Hawaiian pizza",
  "Red Ribbon": "chocolate cake", Goldilocks: "mamon cake", "Max's Restaurant": "roast chicken", "Gerry's Grill": "sisig",
  Bonchon: "Korean fried chicken", "Andok's": "lechon manok", Chowking: "siomai", "Army Navy": "burrito",
  Starbucks: "frappuccino", "Dunkin'": "donuts", Chatime: "milk tea pearls", "Potato Corner": "french fries",
  "Manok ni Aling Rosa": "chicken adobo", "Lutong Bahay Express": "sinigang", "Kanto Burger Co": "hamburger",
  "Hurno Pizza House": "wood fired pizza", "Tamis Cake Studio": "cupcake", "Brew Haven": "latte art",
  "Pearl Stop Milk Tea": "taro milk tea",
}

const pools = new Map() // salita -> listahan ng photos
const chosen = new Map() // pangalan ng pagkain -> photo
const used = new Map() // photo url -> ilang beses nagamit
const credits = new Map() // photo url -> detalye para sa credits
const plain = (html = "") => new DOMParser().parseFromString(html, "text/html").body.textContent.trim()

function search(query) {
  if (!pools.has(query)) {
    const params = new URLSearchParams({
      action: "query", format: "json", origin: "*", generator: "search", gsrnamespace: "6", gsrlimit: "50",
      gsrsearch: `${query} filetype:bitmap`, prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "500",
    })
    pools.set(query, fetch(`https://commons.wikimedia.org/w/api.php?${params}`)
      .then((response) => response.json())
      .then((data) => Object.values(data.query?.pages ?? {})
        .sort((a, b) => a.index - b.index)
        .filter((page) => !/logo|sign|store|branch|restaurant|menu|building|map|poster|people/i.test(page.title))
        .map((page) => ({
          url: page.imageinfo[0].thumburl,
          page: page.imageinfo[0].descriptionurl,
          title: page.title.replace(/^File:|\.\w+$/g, ""),
          author: plain(page.imageinfo[0].extmetadata?.Artist?.value) || "Unknown author",
          license: page.imageinfo[0].extmetadata?.LicenseShortName?.value ?? "See file page",
        })))
      .catch(() => { pools.delete(query); return [] }))
  }
  return pools.get(query)
}

// Ang hindi pa nagagamit (o pinakakaunti ang gamit) ang pipiliin para hindi magkakamukha
async function photoFor(name) {
  const list = await search(covers[name] ?? queryFor(name))
  if (chosen.has(name)) return chosen.get(name)
  const best = [...list].sort((a, b) => (used.get(a.url) ?? 0) - (used.get(b.url) ?? 0))[0]
  if (!best) return ""
  used.set(best.url, (used.get(best.url) ?? 0) + 1)
  credits.set(best.url, best)
  chosen.set(name, best.url)
  return best.url
}

// Kailangan ng lisensya ng Commons na pangalanan ang kumuha ng photo
export function PhotoCredits() {
  const [list, setList] = useState(null)
  return (
    <div className="mt-6 text-sm text-zinc-500">
      <button onClick={() => setList(list ? null : [...credits.values()])} aria-expanded={!!list} className="underline underline-offset-4">
        {list ? "Hide photo credits" : "Photo credits"}
      </button>
      <p className="mt-1">Food photos are for illustration only and may differ from the actual dish.</p>
      {list && (
        <ul className="mt-3 space-y-1">
          {list.map((photo) => (
            <li key={photo.url}><a href={photo.page} target="_blank" rel="noreferrer" className="underline">{photo.title}</a> by {photo.author} ({photo.license}), Wikimedia Commons</li>
          ))}
        </ul>
      )}
    </div>
  )
}

const stock = (id) => `https://images.unsplash.com/photo-${id}?w=500&h=400&fit=crop`
const stocks = [
  [/milk tea/i, "1558857563-b371033873b8"],
  [/coffee/i, "1509042239860-f550ce710b93"],
  [/burger/i, "1568901346375-23c9450c58cd"],
  [/pizza/i, "1513104890138-7c749659a591"],
  [/cake/i, "1578985545062-69928b1d9587"],
  [/chicken/i, "1626082927389-6cd097cdc6ec"],
  [/fries/i, "1573080496219-bb080dd4f877"],
]
const byCuisine = { Chicken: "chicken", Burgers: "burger", Pizza: "pizza", Cakes: "cake", Coffee: "coffee", "Milk Tea": "milk tea", American: "fries" }
const stockFor = (text) => stock(stocks.find(([pattern]) => pattern.test(text))?.[1] ?? "1512058564366-18510be2db19")

const picture = (name) => `/images/${name.toLowerCase().replaceAll("'", "").replaceAll(" ", "-")}.jpg`

export default function Picture({ name, kind = name, className }) {
  const [step, setStep] = useState(0)
  const [found, setFound] = useState(null) // null = hinahanap pa
  const searchable = name in covers || dishNames.has(name)

  useEffect(() => {
    let current = true
    setStep(0)
    setFound(null)
    if (searchable) photoFor(name).then((url) => current && setFound(url))
    return () => { current = false }
  }, [name])

  const sources = [picture(name), ...(searchable ? [found] : []), stockFor(byCuisine[kind] ?? kind)]
  if (step >= sources.length) return <div className={`flex items-center justify-center bg-tint p-2 text-center text-sm font-semibold text-brand ${className}`}>{name}</div>
  if (sources[step] === null) return <div role="img" aria-label={name} className={`animate-pulse bg-zinc-200 ${className}`} />
  if (sources[step] === "") return <img src={sources.at(-1)} alt={name} loading="lazy" onError={() => setStep(sources.length)} className={`object-cover ${className}`} />
  return <img key={sources[step]} src={sources[step]} alt={name} loading="lazy" onError={() => setStep(step + 1)} className={`object-cover ${className}`} />
}