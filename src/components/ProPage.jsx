import { useEffect, useState } from "react"
import Dialog from "./Dialog"
import { primary, outline } from "./styles"

// SAMPLE: imbentong presyo at perks. Walang totoong singil.
const plans = [
  { months: 1, monthly: 59, total: 59 },
  { months: 6, monthly: 49.83, total: 299, save: "Save 16%" },
  { months: 12, monthly: 41.58, total: 499, save: "Save 30%" },
]
const perks = [
  ["Unlimited free delivery", "Free delivery", "The delivery fee is removed from every order while your membership is on.", "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"],
  ["25% off restaurants", "Voucher PRO25", "Apply the PRO25 voucher at checkout. One voucher per order.", "M3 3h8l10 10-8 8L3 11zM8 8h.01"],
]
const surprise = [
  ["Free priority delivery", "Unlimited", "Choose Priority at checkout without the extra fee.", "M13 2 4 14h7l-1 8 9-12h-7z"],
]
const faqs = [
  ["What is KainanPro?", "A sample membership for KainanGo with free delivery and member discounts."],
  ["How do I use my perks?", "Stay logged in. Free delivery applies by itself, and PRO25 appears in your checkout vouchers."],
  ["When can I enjoy my perks?", "Right after you choose a plan."],
  ["Can I unsubscribe?", "Yes. Tap Cancel membership on this page at any time."],
]
const icon = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }
const crown = <svg viewBox="0 0 24 24" className="h-14 w-14" fill="currentColor" aria-hidden="true"><path d="M2 7l5.5 4L12 3l4.5 8L22 7l-2 13H4z" /></svg>
const pattern = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='90'%3E%3Cpath d='M20 24l6 4 6-9 6 9 6-4-2 14H22z' fill='%23000' fill-opacity='.12'/%3E%3C/svg%3E")`
const money = (amount) => `₱${amount.toFixed(2)}`

function Perk({ title, tag, text, path }) {
  return (
    <details className="group rounded-xl bg-violet-900/60 p-5 text-white md:p-7">
      <summary className="flex cursor-pointer list-none items-center gap-5 [&::-webkit-details-marker]:hidden">
        <svg {...icon} className="h-12 w-12 shrink-0 text-violet-300"><path d={path} /></svg>
        <span className="flex-1">
          <span className="block text-xl font-extrabold md:text-2xl">{title}</span>
          <span className="mt-2 inline-block rounded-full bg-sky-100 px-3 py-0.5 text-xs font-bold text-slate-700">{tag}</span>
        </span>
        <svg {...icon} className="h-6 w-6 group-open:rotate-180"><path d="m6 9 6 6 6-6" /></svg>
      </summary>
      <p className="mt-4 text-white/85">{text}</p>
    </details>
  )
}

export default function ProPage({ userMenu, count, pro, setPro, onHome, onCart }) {
  const [dialog, setDialog] = useState(null) // plan object | "discount"
  const close = () => setDialog(null)
  const toPlans = () => document.getElementById("plans").scrollIntoView({ behavior: "smooth" })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 bg-white shadow-md">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-4">
          <button onClick={onHome} className="mr-auto text-2xl font-extrabold text-brand">KainanGo</button>
          {userMenu}
          <button onClick={onCart} aria-label={`Cart, ${count} items`} className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-100">
            <svg {...icon} className="h-6 w-6"><path d="M6 8h12l1 13H5L6 8ZM9 10V6a3 3 0 0 1 6 0v4" /></svg>
            {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-white">{count}</span>}
          </button>
        </div>
      </header>

      <div className="bg-violet-800 px-5 pb-16 pt-20 text-white" style={{ backgroundImage: "radial-gradient(circle at 12% 0%, rgba(255,255,255,.4), transparent 25%), radial-gradient(circle at 85% 2%, rgba(255,255,255,.35), transparent 28%)" }}>
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              {crown}
              <p className="mt-1 text-3xl font-extrabold">Kainan <span className="rounded bg-white px-2 italic text-violet-800">pro</span></p>
              <h1 className="mt-6 text-4xl font-extrabold md:text-5xl">Eat like a KainanPro</h1>
            </div>
            <button onClick={toPlans} className="w-full rounded-xl bg-white px-6 py-4 font-bold text-brand md:w-96">{pro ? "View your plan" : "Choose your plan"}</button>
          </div>

          <h2 className="mt-16 text-3xl font-extrabold">Perks</h2>
          <div className="mt-6 space-y-4">{perks.map(([title, tag, text, path]) => <Perk key={title} {...{ title, tag, text, path }} />)}</div>
          <h2 className="mt-12 text-3xl font-extrabold">Surprise perks</h2>
          <div className="mt-6 space-y-4">{surprise.map(([title, tag, text, path]) => <Perk key={title} {...{ title, tag, text, path }} />)}</div>

          <h2 id="plans" className="mt-16 scroll-mt-24 text-3xl font-extrabold">Choose your plan</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <div key={plan.months} className="flex flex-col rounded-xl bg-white p-5 text-zinc-800 shadow-lg">
                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold">{plan.months} {plan.months === 1 ? "month" : "months"}</p>
                  {plan.save && <span className="rounded bg-violet-100 px-3 py-1 text-xs font-bold uppercase text-violet-800">{plan.save}</span>}
                </div>
                <p className="mt-4 text-2xl font-extrabold">{money(plan.monthly)}<span className="text-base">/mo.</span></p>
                <p className="mb-4 mt-2 text-sm">{money(plan.total)} for {plan.months === 1 ? "1 month" : `${plan.months} months`}</p>
                <button onClick={() => setDialog(plan)} disabled={pro === plan.months} className={`${primary} mt-auto py-3 disabled:opacity-50`}>{pro === plan.months ? "Current plan" : "Select plan"}</button>
              </div>
            ))}
          </div>
          {pro > 0 && <button onClick={() => setPro(0)} className="mt-6 font-bold underline">Cancel membership</button>}
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-5 py-16">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-300 bg-zinc-50 p-8">
          <div>
            <h2 className="text-2xl font-extrabold">Are you a senior citizen or a person with a disability?</h2>
            <p className="mt-2 text-lg">You may be eligible for a 20% discount on your own food.</p>
          </div>
          <button onClick={() => setDialog("discount")} className={outline}>Learn more</button>
        </div>

        <h2 className="mt-16 text-3xl font-extrabold">Frequently asked questions</h2>
        <div className="mt-8 space-y-4">
          {faqs.map(([question, answer]) => (
            <details key={question} className="rounded-xl border border-zinc-300 p-5">
              <summary className="cursor-pointer font-bold">{question}</summary>
              <p className="mt-3">{answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-10 text-sm font-semibold">Demo only. No payment is collected and nothing renews by itself.</p>
      </div>

      <div className="bg-violet-800 px-5 py-20 text-white" style={{ backgroundImage: pattern }}>
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-10">
          <div>
            <h2 className="text-3xl font-extrabold">Eat like a KainanPro</h2>
            <p className="mt-4 font-bold">No hidden charges. Unsubscribe anytime.</p>
            <button onClick={toPlans} className="mt-6 rounded-lg bg-white px-5 py-3 font-bold text-brand">{pro ? "View your plan" : "Select plan"}</button>
          </div>
          <div className="flex h-40 w-64 -rotate-6 flex-col items-center justify-center rounded-2xl bg-violet-100 text-violet-800 shadow-2xl">
            <p className="text-2xl font-extrabold">Kainan <span className="rounded bg-violet-800 px-1.5 text-white">PRO</span></p>
            {crown}
          </div>
        </div>
      </div>

      {dialog?.months && (
        <Dialog title="Confirm plan" onClose={close}>
          <p>{dialog.months} month plan, {money(dialog.total)}.</p>
          <p className="mt-2 text-sm text-zinc-500">This is a demo. You will not be charged.</p>
          <button onClick={() => { setPro(dialog.months); close() }} className={`${primary} mt-4 w-full`}>Activate demo membership</button>
        </Dialog>
      )}
      {dialog === "discount" && (
        <Dialog title="Senior and PWD discount" onClose={close}>
          <p>Philippine law gives senior citizens and persons with disability a 20% discount on qualified purchases. A valid ID is needed, and it usually covers only food for the card holder.</p>
          <p className="mt-2 text-sm text-zinc-500">This demo does not check IDs or apply the discount.</p>
        </Dialog>
      )}
    </div>
  )
}