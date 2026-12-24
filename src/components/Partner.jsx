import { useEffect, useState } from "react"
import Dialog from "./Dialog"
import Resources, { Card, articles, photo } from "./Resources"
import { primary, input } from "./styles"

const shade = (id) => ({ backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.8), rgba(0,0,0,.35)), url(${photo(id, 2000)})` })
const heading = "text-center text-3xl font-extrabold md:text-4xl"

const opportunities = [
  ["1504674900247-0877df9cc836", "Connect with new customers", "Reach customers in neighborhoods beyond your own."],
  ["1517248135467-4c7edcad34c4", "Grow your revenue", "Let people enjoy your food from home or the office."],
  ["1414235077428-338989a2e8c0", "Focus on your business", "We handle delivery so you can focus on your kitchen."],
]
const steps = [
  ["The customer orders", "An order is placed through KainanGo."],
  ["You prepare", "You get a notification and start cooking."],
  ["We deliver", "A rider picks up the order and brings it to the customer."],
  ["You grow", "Track your sales and performance over time."],
]
// HALIMBAWA LANG: palitan ng totoong patakaran mo
const faqs = [
  ["Why should I partner with KainanGo?", "You can reach more customers without hiring your own riders."],
  ["Is my restaurant a good fit?", "Your store should be inside our delivery area, have a fixed location, and be open at least 4 hours a day, 5 days a week."],
  ["What are the requirements?", "A valid ID, BIR Form 2303, business permit, and your menu with prices."],
  ["Can I join without a storefront?", "A fixed kitchen address is required, even without dine-in."],
  ["How do I get started?", "Fill out the registration form at the top of this page."],
  ["How long does approval take?", "Usually a few working days after complete documents."],
]
const types = ["Restaurant", "Cafe", "Bakery", "Milk tea shop", "Food stall", "Home kitchen", "Other"]

export default function Partner({ onBack }) {
  const [dialog, setDialog] = useState(null) // "login" | "sent"
  const [sent, setSent] = useState(false)
  const [blog, setBlog] = useState(null) // null = landing, "all" o title ng article
  const close = () => setDialog(null)
  const toForm = () => document.getElementById("register").scrollIntoView({ behavior: "smooth" })
  const landing = () => { setBlog(null); window.scrollTo(0, 0) }

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="bg-white">
      <header className="sticky top-0 z-30 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <button onClick={blog ? landing : onBack} className="text-2xl font-extrabold text-brand">
            KainanGo <span className="rounded bg-brand px-2 text-white">partner</span>
          </button>
          <div className="flex items-center gap-5">
            <button onClick={() => setBlog("all")} className="text-sm font-semibold hover:text-brand">Resources</button>
            <button onClick={() => setDialog("login")} className={primary}>Login</button>
          </div>
        </div>
      </header>

      {blog ? <Resources current={blog} onOpen={setBlog} onRegister={landing} /> : <>
      <section className="bg-zinc-900 bg-cover bg-center" style={shade("1556910103-1c02745aae4d")}>
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="max-w-lg">
            <h1 className="text-4xl font-extrabold text-white md:text-5xl">Register your restaurant with us</h1>
            <p className="mt-4 text-lg font-semibold text-white">Sign up, show your menu, and start reaching new customers.</p>

            <div id="register" className="mt-8 scroll-mt-24 rounded-2xl bg-white p-6 md:p-8">
              <h2 className="text-2xl font-extrabold">Ready to boost your sales?</h2>
              {sent ? (
                <p role="status" className="mt-5">This is a demo, so your registration was not sent or saved.</p>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); setSent(true) }} className="mt-5 space-y-4">
                  <input required placeholder="Business name" aria-label="Business name" className={input} />
                  <input required placeholder="Owner first name" aria-label="Owner first name" className={input} />
                  <input required placeholder="Owner last name" aria-label="Owner last name" className={input} />
                  <select required defaultValue="" aria-label="Business type" className={input}>
                    <option value="" disabled>What describes your business?</option>
                    {types.map((type) => <option key={type}>{type}</option>)}
                  </select>
                  <fieldset>
                    <legend className="font-semibold">Do you have BIR Form 2303?</legend>
                    <div className="mt-2 flex gap-5">
                      {["Yes", "No"].map((answer) => (
                        <label key={answer} className="flex gap-2"><input required type="radio" name="bir" value={answer} />{answer}</label>
                      ))}
                    </div>
                  </fieldset>
                  <label className="block text-sm text-zinc-500">
                    Number of branches
                    <input required type="number" min="1" defaultValue="1" className={input} />
                  </label>
                  <input required type="email" placeholder="Business email" aria-label="Business email" className={input} />
                  <input required type="tel" placeholder="Mobile number (09XXXXXXXXX)" aria-label="Mobile number" pattern="09[0-9]{9}" className={input} />
                  <label className="flex gap-3 text-sm"><input type="checkbox" />Send me updates and promotions</label>
                  <label className="flex gap-3 text-sm"><input required type="checkbox" />I agree to the terms and privacy policy</label>
                  <button className={`${primary} w-full py-3`}>Register</button>
                </form>
              )}
              <p className="mt-4 text-sm">
                Already have an account? <button onClick={() => setDialog("login")} className="font-semibold text-brand underline">Login</button>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className={heading}>KainanGo brings <span className="text-brand">new opportunities</span></h2>
        <div className="mt-12 grid gap-10 text-center md:grid-cols-3">
          {opportunities.map(([id, title, text]) => (
            <div key={title}>
              <img src={photo(id, 300)} alt="" className="mx-auto h-36 w-36 rounded-full bg-tint object-cover" />
              <h3 className="mt-5 text-xl font-bold">{title}</h3>
              <p className="mt-2 text-zinc-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20">
        <h2 className={heading}>Tips for new partners</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {articles.slice(0, 3).map((article) => <Card key={article.title} article={article} onOpen={setBlog} />)}
        </div>
        <p className="mt-10 text-center"><button onClick={() => setBlog("all")} className={primary}>See all articles</button></p>
      </section>

      <section className="bg-brand px-5 py-10">
        <div className="mx-auto flex min-h-80 max-w-6xl items-center justify-end rounded-xl bg-zinc-900 bg-cover bg-center p-8 text-white" style={shade("1442512595331-e89e73853f31")}>
          <div className="max-w-md">
            <h2 className="text-3xl font-extrabold md:text-4xl">Partner with KainanGo today</h2>
            <p className="mt-4 text-lg font-semibold">Reach new customers and grow your sales.</p>
            <button onClick={toForm} className="mt-6 rounded-lg bg-white px-6 py-3 font-bold text-brand">Register now</button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className={heading}>We make it <span className="text-brand">simple and easy</span></h2>
        <ol className="mt-12 grid gap-6 text-center sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, text], index) => (
            <li key={title} className="rounded-xl bg-zinc-50 p-6">
              <p className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand text-xl font-extrabold text-white">{index + 1}</p>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-zinc-500">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Huwag mag-imbento ng review. Totoong sinabi lang ng partner, may pahintulot. */}
      <section className="mx-auto grid max-w-6xl md:grid-cols-2">
        <img src={photo("1556742049-0cfed4f6a45d")} alt="" className="h-full min-h-64 w-full bg-tint object-cover" />
        <div className="flex flex-col justify-center bg-brand p-10 text-white">
          <p className="text-2xl">Your partner's story goes here.</p>
          <p className="mt-4 text-sm text-white/80">Placeholder, not a real review.</p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-20">
        <h2 className={heading}>Any questions?</h2>
        <div className="mt-10 border-t border-zinc-200">
          {faqs.map(([question, answer]) => (
            <details key={question} className="border-b border-zinc-200 py-5">
              <summary className="cursor-pointer font-bold">{question}</summary>
              <p className="mt-3">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      </>}

      <footer className="bg-zinc-900 px-5 py-10 text-center text-sm text-white/70">© {new Date().getFullYear()} KainanGo. Demo site.</footer>

      {dialog === "login" && (
        <Dialog title="Partner login" onClose={close}>
          <form onSubmit={(e) => { e.preventDefault(); setDialog("sent") }} className="space-y-3">
            <input required type="email" placeholder="Email" aria-label="Email" className={input} />
            <input required type="password" minLength={8} placeholder="Password" aria-label="Password" className={input} />
            <button className={`${primary} w-full`}>Log in</button>
          </form>
        </Dialog>
      )}
      {dialog === "sent" && (
        <Dialog title="Demo only" onClose={close}>
          <p>No account was checked and nothing was saved.</p>
        </Dialog>
      )}
    </div>
  )
}