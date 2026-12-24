import { useEffect, useState } from "react"
import { primary } from "./styles"

const field = "w-full rounded-xl border border-zinc-300 bg-white px-5 py-4"
const employees = ["1 to 10", "11 to 50", "51 to 200", "201 to 1,000", "More than 1,000"]
const cities = ["Caloocan", "Las Piñas", "Makati", "Malabon", "Mandaluyong", "Manila", "Marikina", "Muntinlupa", "Navotas", "Parañaque", "Pasay", "Pasig", "Pateros", "Quezon City", "San Juan", "Taguig", "Valenzuela"]
const reasons = ["Meal allowances", "Employee vouchers", "Company events", "Client meetings", "Other"]

function Text({ label, ...props }) {
  return <input required aria-label={label} placeholder={label} {...props} className={field} />
}

function Select({ label, options }) {
  return (
    <select required aria-label={label} name={label} defaultValue="" className={field}>
      <option value="" disabled>{label}</option>
      {options.map((option) => <option key={option}>{option}</option>)}
    </select>
  )
}

export default function SignupForm({ onBack }) {
  const [sent, setSent] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // DEMO LANG: walang naipapadala o nase-save
  function submit(event) {
    event.preventDefault()
    setSent(true)
  }

  return (
    <div className="min-h-screen bg-zinc-900 bg-cover bg-fixed bg-center px-4 py-10" style={{ backgroundImage: "linear-gradient(rgba(0,0,0,.65), rgba(0,0,0,.65)), url(https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=2000&q=80)" }}>
      <main className="mx-auto max-w-3xl rounded-2xl bg-white px-5 py-10 md:px-16">
        <button onClick={onBack} className="text-sm font-semibold underline">← Back</button>

        {sent ? (
          <p role="status" className="mt-8 text-lg">This is a demo, so your sign up was not sent or saved.</p>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-6">
            <h1 className="text-2xl font-extrabold">Company details</h1>
            <Text label="Company name" autoComplete="organization" />
            <Select label="No. of employees" options={employees} />
            <Text label="Street name" autoComplete="street-address" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="Postal code" inputMode="numeric" pattern="[0-9]{4}" title="4 digits" autoComplete="postal-code" />
              <Select label="City" options={cities} />
            </div>

            <hr className="border-zinc-200" />

            <h2 className="text-2xl font-extrabold">Your details</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Text label="First name" autoComplete="given-name" />
              <Text label="Last name" autoComplete="family-name" />
            </div>
            <Text label="Corporate email" type="email" autoComplete="email" />
            <div className="flex gap-3">
              <span className="flex shrink-0 items-center whitespace-nowrap rounded-xl border border-zinc-300 px-4">PH +63</span>
              <Text label="Phone" type="tel" pattern="9[0-9]{9}" title="10 digits, starting with 9" />
            </div>
            <Select label="Reason for choosing us" options={reasons} />
            <button className={`${primary} w-full py-4 uppercase`}>Sign up</button>
          </form>
        )}
      </main>
    </div>
  )
}