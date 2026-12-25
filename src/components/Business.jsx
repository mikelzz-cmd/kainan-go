import { useEffect, useState } from "react"
import Dialog from "./Dialog"
import SignupForm from "./SignupForm"
import { primary, outline, input } from "./styles"

const heading = "text-3xl font-extrabold"
const wrap = "mx-auto max-w-6xl px-5 py-16"

const perks = [
  ["Corporate allowance", "Give meal allowances to employees from one dashboard.", "Set a daily or monthly budget per employee or department. Unused amounts are not charged."],
  ["KainanGo Pro subscription", "Give your team member-only deals.", "Sample perk: discounts and free delivery for enrolled employees."],
]
const reasons = [
  ["Pay only what employees use", "No money wasted on unused food allowances."],
  ["In-depth tracking", "The company dashboard makes it easy to see orders and spending."],
  ["Save time and money", "Set different allowances per department, and deliver to the office or to homes."],
]
const team = [
  ["01", "Meal allowances for daily work and overtime"],
  ["02", "Gift vouchers for hard work and special occasions"],
  ["03", "Member discounts on team orders"],
]
const featured = ["Jollibee", "Mang Inasal", "Shakey's", "Chowking"]
// Palitan ng totoong contact mo
const contacts = [
  ["Become a business client", "sales@example.com"],
  ["Order questions", "support@example.com"],
  ["List your restaurant", "partners@example.com"],
]

export default function Business({ onBack }) {
  const [dialog, setDialog] = useState(null) // "login" | "dashboard" | "sent" | perk
  const [signup, setSignup] = useState(false)
  const close = () => setDialog(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  function submit(event) {
    event.preventDefault()
    setDialog("sent")
  }

  if (signup) return <SignupForm onBack={() => setSignup(false)} />

  return (
    <div className="bg-white">
      <header className="sticky top-0 z-30 bg-zinc-100">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <button onClick={onBack} className="text-2xl font-extrabold text-brand">
            KainanGo <span className="font-medium text-zinc-700">for business</span>
          </button>
          <div className="flex items-center gap-4">
            <button onClick={() => setDialog("login")} className="text-sm font-semibold">Log in to company portal</button>
            <button onClick={() => setSignup(true)} className={primary}>Get started</button>
          </div>
        </div>
      </header>

      <section className="bg-zinc-900 bg-cover bg-center text-white" style={{ backgroundImage: "linear-gradient(90deg, rgba(0,0,0,.85), rgba(0,0,0,.35)), url(https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=2000&q=80)" }}>
        <div className="mx-auto max-w-6xl px-5 py-24 md:py-36">
          <h1 className="max-w-2xl text-5xl font-extrabold md:text-6xl">Food worth working for</h1>
          <p className="mt-6 max-w-xl text-lg text-white/85">Treat your co-workers and clients to good food. For work-from-home days, late nights in the office, company events, and client meetings.</p>
          <button onClick={() => setSignup(true)} className={`${primary} mt-8`}>Get started</button>
        </div>
      </section>

      <section className={wrap}>
        <h2 className={heading}>Business perks</h2>
        <div className="mt-8 grid gap-10 md:grid-cols-2">
          {perks.map(([title, text, more]) => (
            <div key={title}>
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="mt-3">{text}</p>
              <button onClick={() => setDialog([title, more])} className={`${outline} mt-5`}>Learn more</button>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-zinc-50">
        <div className={`${wrap} grid items-center gap-10 md:grid-cols-2`}>
          <div>
            <h2 className={heading}>Why KainanGo for business?</h2>
            {reasons.map(([title, text]) => (
              <div key={title} className="mt-8">
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-2">{text}</p>
              </div>
            ))}
            <button onClick={() => setDialog("dashboard")} className={`${primary} mt-8 w-full`}>Take a sneak peek at the dashboard</button>
          </div>
          <Dashboard />
        </div>
      </section>

      <section className={`${wrap} text-center`}>
        <h2 className={heading}>Keep your team happy and fed</h2>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {team.map(([icon, text]) => (
            <div key={text}>
              <p aria-hidden="true" className="mx-auto w-14 border-b-4 border-brand pb-2 text-2xl font-extrabold text-brand">{icon}</p>
              <p className="mt-4 font-semibold">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-zinc-50">
        <div className={`${wrap} text-center`}>
          <h2 className={heading}>Treat your team to popular restaurants</h2>
          <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
            {featured.map((name) => (
              <div key={name} className="flex h-40 items-center justify-center rounded-xl bg-white p-4 text-2xl font-extrabold shadow-sm"><Logo name={name} /></div>
            ))}
          </div>
        </div>
      </section>

      <section className={wrap}>
        <h2 className={heading}>What others are saying</h2>
        {/* Huwag mag-imbento ng review. Ilagay lang ang totoong sinabi ng kliyente, may pahintulot. */}
        <blockquote className="mt-8 rounded-xl bg-zinc-50 p-8 text-zinc-500">
          Your client's feedback goes here. (Placeholder, not a real review.)
        </blockquote>
      </section>

      <section className="bg-zinc-50">
        <div className={wrap}>
          <h2 className={heading}>Contact us</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {contacts.map(([title, email]) => (
              <div key={title}>
                <h3 className="font-bold">{title}</h3>
                <a href={`mailto:${email}`} className="mt-2 block underline">{email}</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-zinc-900 px-5 py-10 text-center text-sm text-white/70">Demo site, not affiliated with the restaurants listed.</footer>

      {dialog === "login" && (
        <Dialog title="Company portal" onClose={close}>
          <form onSubmit={submit} className="space-y-3">
            <input required type="email" placeholder="Work email" aria-label="Work email" className={input} />
            <input required type="password" minLength={8} placeholder="Password" aria-label="Password" className={input} />
            <button className={`${primary} w-full`}>Log in</button>
          </form>
        </Dialog>
      )}
      {dialog === "sent" && (
        <Dialog title="Demo only" onClose={close}>
          <p>Nothing was sent or saved.</p>
        </Dialog>
      )}
      {dialog === "dashboard" && (
        <Dialog title="Dashboard preview" onClose={close}>
          <Dashboard />
        </Dialog>
      )}
      {Array.isArray(dialog) && (
        <Dialog title={dialog[0]} onClose={close}>
          <p>{dialog[1]}</p>
        </Dialog>
      )}
    </div>
  )
}

// Halimbawang dashboard, sample na numero lang
function Dashboard() {
  return (
    <div className="rounded-xl border-8 border-zinc-800 bg-white p-4 text-left text-sm">
      <p className="font-bold text-brand">Company dashboard (sample)</p>
      {[["Marketing", 72], ["Engineering", 54], ["Sales", 38]].map(([name, used]) => (
        <div key={name} className="mt-4">
          <p className="flex justify-between"><span>{name}</span><span>{used}% used</span></p>
          <div className="mt-1 h-2 rounded bg-zinc-100"><div className="h-2 rounded bg-brand" style={{ width: `${used}%` }} /></div>
        </div>
      ))}
    </div>
  )
}

// Ilagay ang logo files sa public/images/logos/, hal. jollibee.png. Pangalan muna kapag wala pa.
function Logo({ name }) {
  const [missing, setMissing] = useState(false)
  const file = name.toLowerCase().replaceAll("'", "").replaceAll(" ", "-")
  if (missing) return name
  return <img src={`/images/logos/${file}.png`} alt={name} onError={() => setMissing(true)} className="max-h-full max-w-full object-contain" />
}