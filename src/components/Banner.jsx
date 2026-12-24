import { useState } from "react"

export default function Banner({ onApply }) {
  const [show, setShow] = useState(true)
  if (!show) return null

  return (
    <div className="relative bg-brand px-12 py-3">
      <div className="flex flex-wrap justify-center gap-4">
        {["Sign up to be a restaurant partner", "Sign up for a business account"].map((label) => (
          <button key={label} onClick={() => onApply(label)} className="rounded-lg border border-white px-5 py-3 text-sm font-bold uppercase text-white hover:bg-white hover:text-brand">
            {label}
          </button>
        ))}
      </div>
      <button aria-label="Close banner" onClick={() => setShow(false)} className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl text-white">×</button>
    </div>
  )
}