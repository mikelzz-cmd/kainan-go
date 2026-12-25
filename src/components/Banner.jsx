import { useState } from "react"

export default function Banner({ onApply }) {
  const [show, setShow] = useState(true)
  if (!show) return null

  return (
    <div className="relative border-b border-zinc-200 bg-white px-12 py-2">
      <div className="flex flex-wrap justify-center gap-x-8 gap-y-1">
        {["Sign up to be a restaurant partner", "Sign up for a business account"].map((label) => (
          <button key={label} onClick={() => onApply(label)} className="py-1 text-sm font-bold text-brand underline underline-offset-4 hover:text-leaf">
            {label}
          </button>
        ))}
      </div>
      <button aria-label="Close banner" onClick={() => setShow(false)} className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl text-zinc-500">×</button>
    </div>
  )
}