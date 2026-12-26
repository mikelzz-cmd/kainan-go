// Cancel at rating ng order (ginagamit sa TrackingPage at OrdersPage)
import { useState } from "react"
import Dialog from "./Dialog"
import { primary, outline, input } from "./styles"

const reasons = ["I ordered by mistake", "I want to change my items", "Wrong address", "It takes too long"]
const stars = (count) => "★".repeat(count) + "☆".repeat(5 - count)

export function CancelOrder({ order, onCancel, className = "" }) {
  const [open, setOpen] = useState(false)

  function submit(event) {
    event.preventDefault()
    onCancel(order.id, new FormData(event.currentTarget).get("reason"))
    setOpen(false)
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className={`rounded-lg border border-red-300 px-5 py-3 font-bold text-red-700 hover:bg-red-50 ${className}`}>Cancel order</button>
      {open && (
        <Dialog title="Cancel this order?" onClose={() => setOpen(false)}>
          <form onSubmit={submit}>
            <p className="text-sm text-zinc-600">{order.payment === "wallet" ? "The full amount goes back to your KainanPay balance." : "You chose cash, so there is nothing to refund."}</p>
            <fieldset className="mt-4 space-y-3">
              <legend className="mb-2 font-bold">Why are you cancelling?</legend>
              {reasons.map((reason) => (
                <label key={reason} className="flex items-center gap-3">
                  <input type="radio" name="reason" value={reason} required className="h-5 w-5 accent-brand" />
                  {reason}
                </label>
              ))}
            </fieldset>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" onClick={() => setOpen(false)} className={outline}>Keep my order</button>
              <button className={primary}>Cancel order</button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  )
}

export function RateOrder({ order, onRate }) {
  const [score, setScore] = useState(0)

  if (order.rating) return (
    <p className="text-sm">
      <span className="font-bold">Your rating: </span>
      <span className="text-lg text-amber-500" aria-label={`${order.rating.stars} out of 5 stars`}>{stars(order.rating.stars)}</span>
      {order.rating.text && <span className="block text-zinc-600">{order.rating.text}</span>}
    </p>
  )

  function submit(event) {
    event.preventDefault()
    onRate(order.id, score, new FormData(event.currentTarget).get("comment").trim())
  }

  return (
    <form onSubmit={submit}>
      <fieldset>
        <legend className="font-bold">How was your order from {order.shop}?</legend>
        <div className="mt-2 flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="cursor-pointer rounded-lg has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand">
              <input type="radio" name="score" value={value} checked={score === value} onChange={() => setScore(value)} className="sr-only" />
              <span aria-hidden="true" className={`block px-1 text-4xl ${value <= score ? "text-amber-500" : "text-zinc-300"}`}>★</span>
              <span className="sr-only">{value} out of 5 stars</span>
            </label>
          ))}
        </div>
      </fieldset>
      {score > 0 && (
        <>
          <textarea name="comment" rows="3" maxLength="300" aria-label="Comment (optional)" placeholder="Tell us about the food (optional)" className={`${input} mt-3`} />
          <button className={`${primary} mt-3`}>Submit rating</button>
        </>
      )}
    </form>
  )
}