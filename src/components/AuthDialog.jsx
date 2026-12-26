import { useEffect, useRef, useState } from "react"
import { input } from "./styles"

const foodPhoto = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=700&fit=crop&q=80"
const social = [
  ["Facebook", "bg-[#1877f2] text-white hover:opacity-90"],
  ["Google", "border border-zinc-300 bg-white hover:bg-zinc-100"],
  ["Apple", "bg-black text-white hover:opacity-90"],
]
const texts = {
  "Terms and Conditions": "KainanGo is a demo. All restaurants, prices and offers are samples, and nothing is sold or delivered.",
  "Privacy Policy": "Your password is not saved. Your email and name are kept only in your own browser.",
}

const next = "w-full rounded-lg bg-brand py-4 font-bold text-white hover:bg-leaf disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400"
const validEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

// onSubmit: tumatanggap ng form na may "email"
// knownEmail: email ng naka-save na profile sa browser na ito
export default function AuthDialog({ onClose, onSubmit, knownEmail }) {
  const ref = useRef(null)
  const [step, setStep] = useState("welcome") // "welcome" | "email" | "password"
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const exists = knownEmail?.toLowerCase() === email.trim().toLowerCase()
  const [note, setNote] = useState("")
  const [reading, setReading] = useState("") // bukas na Terms o Privacy

  useEffect(() => {
    if (!ref.current.open) ref.current.showModal()
  }, [])

  const link = (name) => (
    <button type="button" onClick={() => setReading(reading === name ? "" : name)} aria-expanded={reading === name} className="font-bold text-brand">{name}</button>
  )

  const back = () => {
    setPassword("")
    setStep(step === "password" ? "email" : "welcome")
  }

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="auth-title" className={`m-auto max-h-[94dvh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-2xl p-0 backdrop:bg-black/60 ${step === "welcome" ? "max-w-md md:max-w-4xl" : "max-w-lg"}`}>
      <div className={step === "welcome" ? "grid md:grid-cols-[1.3fr_1fr]" : ""}>
        <div className={step !== "welcome" ? "hidden" : "hidden flex-col justify-end bg-leaf bg-cover bg-center p-10 text-white md:flex"} style={{ backgroundImage: `linear-gradient(0deg, rgba(15,61,42,.96) 35%, rgba(15,61,42,.45)), url(${foodPhoto})` }}>
          <p className="font-display text-4xl font-extrabold leading-tight">50% off your first 2 orders</p>
          <p className="mt-3 text-white/85">Use this code at checkout.</p>
          <p className="mt-4 self-start rounded-full border-2 border-dashed border-calamansi px-5 py-2 text-lg font-extrabold text-calamansi">UNANGKAIN</p>
        </div>

        <div className="relative flex min-h-[30rem] flex-col p-7 md:p-10">
          {step !== "welcome" && (
            <button onClick={back} aria-label="Back" className="absolute left-5 top-4 flex h-10 w-10 items-center justify-center rounded-full text-2xl hover:bg-zinc-100">←</button>
          )}
          <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg hover:bg-zinc-100">✕</button>
          {step !== "welcome" && (
            <span aria-hidden="true" className="mt-12 flex h-20 w-20 items-center justify-center rounded-full bg-tint text-brand">
              <svg viewBox="0 0 24 24" className="h-11 w-11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d={step === "email" ? "M3 6h18v12H3zM3 7l9 7 9-7" : "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4M12 15v2"} />
              </svg>
            </span>
          )}
          <h2 id="auth-title" className="mt-4 text-3xl font-extrabold">
            {step === "welcome" ? "Welcome!" : step === "email" ? "What's your email?" : exists ? "Welcome back" : "Create your account"}
          </h2>

          {step === "welcome" ? (
            <>
              <p className="mt-3">Sign up or log in to continue</p>
              <div className="mt-6 space-y-3">
                {social.map(([name, color]) => (
                  <button key={name} onClick={() => setNote(`${name} login is not connected in this demo. Please use Log in or Sign up below.`)} className={`w-full rounded-lg py-3 font-bold ${color}`}>Continue with {name}</button>
                ))}
              </div>
              {note && <p role="status" className="mt-3 text-sm text-zinc-600">{note}</p>}
              <div className="my-5 flex items-center gap-4 text-sm text-zinc-500">
                <span className="h-px flex-1 bg-zinc-200" />or<span className="h-px flex-1 bg-zinc-200" />
              </div>
              <button autoFocus onClick={() => setStep("email")} className="w-full rounded-lg bg-brand py-4 font-bold text-white hover:bg-leaf">Log in</button>
              <button onClick={() => setStep("email")} className="mt-3 w-full rounded-lg border border-zinc-800 py-4 font-bold hover:bg-zinc-100">Sign up</button>
              <p className="mt-6 text-sm text-zinc-500">By signing up, you agree to our {link("Terms and Conditions")} and {link("Privacy Policy")}.</p>
              {reading && <p className="mt-2 rounded-lg bg-zinc-100 p-3 text-sm">{texts[reading]}</p>}
            </>
          ) : step === "email" ? (
            <form key="email" noValidate onSubmit={(e) => { e.preventDefault(); if (validEmail(email.trim())) setStep("password") }}>
              <p className="mt-3 text-zinc-600">We'll check if you have an account</p>
              <input type="email" autoFocus autoComplete="email" placeholder="Email" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${input} mt-6 rounded-xl py-4`} />
              <button disabled={!validEmail(email.trim())} className={`${next} mt-6`}>Continue</button>
              <p className="mt-4 text-sm text-zinc-500">Demo only. It checks just the account saved in this browser.</p>
            </form>
          ) : (
            <form key="password" onSubmit={onSubmit}>
              <p className="mt-3 break-all text-zinc-600">{exists ? "Enter your password for" : "Set a password for"} <b>{email.trim()}</b></p>
              <input type="hidden" name="email" value={email.trim()} />
              {!exists && (
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <input name="first" required pattern=".*\S.*" maxLength={30} autoFocus autoComplete="given-name" placeholder="First name" aria-label="First name" className={`${input} rounded-xl py-4`} />
                  <input name="last" required pattern=".*\S.*" maxLength={30} autoComplete="family-name" placeholder="Last name" aria-label="Last name" className={`${input} rounded-xl py-4`} />
                  <input name="mobile" type="tel" required pattern="09[0-9]{9}" autoComplete="tel" placeholder="Mobile number (09XXXXXXXXX)" aria-label="Mobile number" className={`${input} rounded-xl py-4 sm:col-span-2`} />
                </div>
              )}
              <input type="password" required minLength={8} autoFocus={exists} autoComplete="off" placeholder="Password (8 or more characters)" aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${input} ${exists ? "mt-6" : "mt-3"} rounded-xl py-4`} />
              <button disabled={password.length < 8} className={`${next} mt-6`}>{exists ? "Log in" : "Sign up"}</button>
              <p className="mt-4 text-sm text-zinc-500">Demo only. The password is not saved or checked, so do not use your real one.</p>
            </form>
          )}
        </div>
      </div>
    </dialog>
  )
}