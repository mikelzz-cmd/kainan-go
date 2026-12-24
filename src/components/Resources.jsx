import { useEffect, useState } from "react"
import { primary, input } from "./styles"

export const photo = (id, width = 800) => `https://images.unsplash.com/photo-${id}?w=${width}&fit=crop&q=80`
const hide = (e) => { e.currentTarget.style.visibility = "hidden" }

// Body: "## " = subheading, array = bullet list, iba pa = paragraph
export const articles = [
  {
    tag: "Manage", image: "1556910103-1c02745aae4d", title: "Getting through the lunch rush without losing orders",
    intro: "Between 11:30 and 1:00 there is little room for mistakes. Fix the setup before the rush, not during it.",
    body: [
      "When ten tickets arrive at once, speed matters less than order. A kitchen that knows who does what will finish faster than one where everyone helps with everything.",
      "## Before 11:00",
      ["Cook rice and sauces in batches based on last week's sales.", "Pre-pack utensils, napkins and condiments.", "Check which items are running low and mark them unavailable early."],
      "## During the rush",
      "Give one person the job of checking bags. They read the ticket, count the items, and seal. It feels like a luxury until you add up the refunds from missing drinks.",
      "If you are already behind, raise your preparation time in advance. A customer who was told 30 minutes and waits 30 is calmer than one who was told 15 and waits 25.",
    ],
  },
  {
    tag: "Manage", image: "1504674900247-0877df9cc836", title: "How to price a dish so you still earn after fees",
    intro: "A worked example you can copy for every item on your menu.",
    body: [
      "Many new sellers copy the price of the shop next door. That shop may have cheaper rent, smaller servings, or may also be losing money.",
      "## Count everything in one order",
      "Say a rice meal sells for ₱150. Ingredients cost ₱45 and packaging costs ₱8. If the platform fee were 25%, that is another ₱37.50. What is left is ₱59.50, and it still has to cover rent, wages, gas and electricity.",
      "The 25% is only an example. Use the rate written in your own agreement.",
      "## What to do when the number is too small",
      ["Check the serving size. Twenty extra grams of meat adds up over a month.", "Bundle it with a drink or side that costs little to make.", "Raise the price, or remove the item from delivery."],
    ],
  },
  {
    tag: "Grow", image: "1517248135467-4c7edcad34c4", title: "Designing a menu people can read on a phone",
    intro: "Your customer is scrolling with one thumb. A long menu works against you.",
    body: [
      "A printed menu can show forty dishes at a glance. A phone shows about four. Whatever sits at the top gets most of the attention.",
      "## Keep it short",
      ["Put your five best sellers in the first section.", "Name dishes plainly: \"Chicken Inasal with Rice\" beats \"Meal B\".", "State what is included, such as rice, drink or sauce.", "Hide items that travel badly, like anything that turns soggy in ten minutes."],
      "Review the list once a month. If something sold twice in four weeks, it is taking up space and probably wasting ingredients.",
    ],
  },
  {
    tag: "Grow", image: "1555939594-58d7cb561ad1", title: "Food photos using only your phone",
    intro: "You do not need a studio. You need a window and a clean table.",
    body: [
      "Shoot near a window in the morning or late afternoon. Turn off the yellow ceiling light, because mixing the two makes food look grey or orange.",
      ["Wipe the lens. It is the most common reason for a cloudy photo.", "Shoot bowls from above and burgers from the side.", "Show the real serving. Customers notice when the box does not match."],
      "Take all your menu photos on the same surface and from the same distance. A consistent menu looks more trustworthy than one great photo surrounded by poor ones.",
    ],
  },
  {
    tag: "Open", image: "1556742049-0cfed4f6a45d", title: "Paperwork to prepare before you sell online",
    intro: "Gather these first so your application does not stall halfway.",
    body: [
      "Requirements differ by city and business type, so confirm with your local office. These are the documents food businesses in the Philippines are commonly asked for.",
      ["DTI registration (sole proprietor) or SEC registration (partnership or corporation)", "Barangay clearance and mayor's permit", "BIR Form 2303, the Certificate of Registration", "Sanitary permit and health certificates for food handlers", "A valid ID of the owner and bank or e-wallet details"],
      "Scan each one and keep them in a single folder on your phone. Note the expiry dates, since permits are renewed yearly.",
    ],
  },
  {
    tag: "Open", image: "1565299624946-b28f40a0ae38", title: "Packaging that survives a motorcycle ride",
    intro: "Test it yourself before a customer does.",
    body: [
      "Pack your three most popular dishes, put them in a bag, and carry it around for twenty minutes. Then open it. You will learn more from this than from any supplier's catalog.",
      "## Common problems",
      ["Soup leaking: seal the lid with film or tape.", "Soggy fries or fried chicken: use a box with vent holes.", "Cold items getting warm: bag them separately from hot food.", "Drinks tipping over: use a cup carrier."],
      "Add the packaging cost to each dish. It is easy to forget and it comes out of your profit every single order.",
    ],
  },
  {
    tag: "Promotion", image: "1513104890138-7c749659a591", title: "Before you run a discount, do this math",
    intro: "A 20% discount can need far more than 20% more orders to pay off.",
    body: [
      "Using the ₱150 meal from our pricing guide: ₱53 for food and packaging, and an example 25% fee, leaves ₱59.50.",
      "At 20% off, the price is ₱120. The fee becomes ₱30 and you keep ₱37. To earn the same as before, you need about 61% more orders.",
      "This assumes the fee is computed on the discounted price and that you pay for the whole discount. Check how yours works.",
      "## Safer ways to start",
      ["Discount one item with a good margin, not the whole menu.", "Set an end date before you launch.", "Offer a free add-on that costs you little."],
    ],
  },
  {
    tag: "Promotion", image: "1568901346375-23c9450c58cd", title: "Bundles that raise your average order",
    intro: "Make the next item an easy yes.",
    body: [
      "A bundle works when the customer would plausibly want those things together. Burger, fries and a drink is obvious. Burger and leche flan is a clearance sale.",
      ["Solo meal: main, rice and drink", "Barkada set: good for three or four, with one shared side", "Merienda pair: a snack and a drink for the slow afternoon hours"],
      "Price the bundle a little below the items bought separately, and check that the margin still holds.",
    ],
  },
  {
    tag: "Manage", image: "1414235077428-338989a2e8c0", title: "Replying to a bad review",
    intro: "The reply is for everyone who reads it later, not only the person who wrote it.",
    body: [
      "Wait until you are no longer annoyed. Then check the ticket and ask your staff what happened.",
      ["Name the problem, so it does not read like a copied message.", "Apologize once, without excuses.", "Say what you will change, only if you will actually change it."],
      "Example: \"Sorry your sisig arrived without egg. We missed it at packing and now check add-ons before sealing.\"",
      "Never post the customer's name, address or number, even if you think the complaint is unfair.",
    ],
  },
  {
    tag: "Grow", image: "1442512595331-e89e73853f31", title: "Filling your slow hours",
    intro: "Your rent is the same at 3 PM as it is at noon.",
    body: [
      "Look at your sales by hour for the last two weeks. Pick one quiet window and work on only that.",
      "Offices and students often want something small in the afternoon. A short merienda list with fast preparation is easier to run than your full menu.",
      "Try it for two weeks, then compare. If orders did not change, stop and try a different window or item.",
    ],
  },
]

const tags = ["All", "Open", "Manage", "Grow", "Promotion", "Partner Story"]
const minutes = (article) => Math.max(1, Math.round(`${article.intro} ${article.body.flat().join(" ")}`.split(/\s+/).length / 180))

export function Card({ article, onOpen }) {
  return (
    <button onClick={() => onOpen(article.title)} className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white text-left hover:shadow-xl">
      <img src={photo(article.image, 600)} alt="" loading="lazy" onError={hide} className="h-52 w-full bg-tint object-cover" />
      <span className="flex grow flex-col items-start p-6">
        <span className="text-xs font-bold uppercase tracking-wide text-zinc-500">{article.tag} · {minutes(article)} min</span>
        <span className="mt-3 text-xl font-bold leading-snug">{article.title}</span>
        <span className="mt-2 grow text-zinc-500">{article.intro}</span>
        <span className="mt-5 font-bold text-brand">Read more →</span>
      </span>
    </button>
  )
}

export default function Resources({ current, onOpen, onRegister }) {
  const [tag, setTag] = useState("All")
  const [search, setSearch] = useState("")
  const article = articles.find((item) => item.title === current)
  const shown = articles.filter((item) => (tag === "All" || item.tag === tag) && `${item.title} ${item.intro}`.toLowerCase().includes(search.trim().toLowerCase()))

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [current])

  const crumbs = (
    <nav aria-label="Breadcrumb" className="flex gap-2 text-sm text-zinc-500">
      <button onClick={onRegister} className="hover:text-brand">Home</button>
      <span>›</span>
      <button onClick={() => onOpen("all")} className="hover:text-brand">Blog</button>
    </nav>
  )
  const banner = (
    <div className="mt-16 flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-tint p-8">
      <div>
        <h2 className="text-2xl font-extrabold">Ready to sell online?</h2>
        <p className="mt-1">Register your restaurant with KainanGo.</p>
      </div>
      <button onClick={onRegister} className={primary}>Register now</button>
    </div>
  )

  if (article) {
    const related = [...articles].sort((a, b) => (b.tag === article.tag) - (a.tag === article.tag)).filter((item) => item !== article).slice(0, 3)
    return (
      <main className="mx-auto max-w-6xl px-5 py-10">
        {crumbs}
        <article className="mx-auto mt-8 max-w-3xl">
          <p className="text-sm font-bold uppercase text-brand">{article.tag} · {minutes(article)} min read</p>
          <h1 className="mt-3 text-3xl font-extrabold md:text-5xl">{article.title}</h1>
          <p className="mt-4 text-xl text-zinc-500">{article.intro}</p>
          <img src={photo(article.image, 1400)} alt="" onError={hide} className="mt-8 h-64 w-full rounded-2xl bg-tint object-cover md:h-96" />
          <div className="mt-8 space-y-5 text-lg leading-relaxed">
            {article.body.map((block, i) => {
              if (Array.isArray(block)) return <ul key={i} className="list-disc space-y-2 pl-6">{block.map((line) => <li key={line}>{line}</li>)}</ul>
              if (block.startsWith("## ")) return <h2 key={i} className="pt-4 text-2xl font-extrabold">{block.slice(3)}</h2>
              return <p key={i}>{block}</p>
            })}
          </div>
        </article>
        <h2 className="mt-16 mb-6 text-2xl font-extrabold">Keep reading</h2>
        <div className="grid gap-8 md:grid-cols-3">{related.map((item) => <Card key={item.title} article={item} onOpen={onOpen} />)}</div>
        {banner}
      </main>
    )
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-5 py-10">
      {crumbs}
      <h1 className="mt-6 text-4xl font-extrabold">Resources for partners</h1>
      <p className="mt-2 text-zinc-500">Practical guides on opening, running and growing a food business.</p>
      <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search articles" aria-label="Search articles" className={`${input} mt-6 max-w-sm`} />
      <div className="mt-6 flex flex-wrap gap-2">
        {tags.map((item) => (
          <button key={item} onClick={() => setTag(item)} aria-pressed={tag === item} className={`rounded-full px-5 py-2.5 font-semibold ${tag === item ? "bg-brand text-white" : "text-zinc-500 hover:bg-zinc-100"}`}>
            {item === "All" ? "All articles" : item}
          </button>
        ))}
      </div>
      <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">{shown.map((item) => <Card key={item.title} article={item} onOpen={onOpen} />)}</div>
      {shown.length === 0 && (
        <p className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-zinc-500">
          {tag === "Partner Story" && !search ? "No partner stories yet. Real stories from real partners will appear here." : "No articles found. Try another word or category."}
        </p>
      )}
      {banner}
    </main>
  )
}