import { useRef, useState } from "react"
import Dialog from "./Dialog"
import { primary, outline, input } from "./styles"

// Sa browser lang ng gumagamit naka-save ang reviews. Kailangan ng backend para makita ng lahat.
const load = (key) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? [] } catch { return [] }
}
const stars = (count) => "★".repeat(count) + "☆".repeat(5 - count)

function ReviewCard({ review, className = "" }) {
  return (
    <article className={`rounded-xl border border-zinc-200 p-5 ${className}`}>
      <p className="text-sm"><span className="text-amber-500">{stars(review.rating)}</span><span className="ml-2 text-zinc-500">{review.date}</span></p>
      <p className="mt-2 line-clamp-3 text-sm">{review.text}</p>
      <p className="mt-3 text-sm font-semibold">{review.name}</p>
    </article>
  )
}

export default function Reviews({ shop }) {
  const key = `reviews-${shop.id}`
  const [reviews, setReviews] = useState(() => load(key))
  const [dialog, setDialog] = useState(null) // "write" | "all"
  const row = useRef(null)
  const average = reviews.length ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10 : shop.rating

  function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    const next = [{ name: data.name.trim(), text: data.text.trim(), rating: Number(data.rating), date: new Date().toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" }) }, ...reviews]
    setReviews(next)
    try { localStorage.setItem(key, JSON.stringify(next)) } catch { /* puno o naka-block ang storage */ }
    setDialog(null)
  }

  return (
    <section id="reviews" className="mb-10 scroll-mt-[160px]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold">Fellow foodies say</h2>
        <div className="flex gap-4 text-sm font-bold">
          <button onClick={() => setDialog("write")} className="text-brand">Write a review</button>
          {reviews.length > 0 && <button onClick={() => setDialog("all")}>See all</button>}
        </div>
      </div>
      <div className="flex gap-4">
        <div className="w-44 shrink-0 rounded-xl border border-zinc-200 p-5 text-center">
          <p className="text-4xl font-extrabold">{average} / 5</p>
          <p className="mt-2 text-xl text-amber-500">{stars(Math.round(average))}</p>
          <p className="mt-1 text-sm font-semibold">{reviews.length ? `${reviews.length} ${reviews.length === 1 ? "rating" : "ratings"}` : "Sample rating"}</p>
        </div>
        {reviews.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 p-4 text-center text-sm text-zinc-500">
            <p>No reviews yet.</p>
            <button onClick={() => setDialog("write")} className={`${outline} mt-3 text-zinc-800`}>Be the first to review</button>
          </div>
        ) : (
          <>
            <div ref={row} className="flex min-w-0 flex-1 gap-4 overflow-x-auto">
              {reviews.map((review, i) => <ReviewCard key={i} review={review} className="w-72 shrink-0" />)}
            </div>
            {reviews.length > 1 && <button aria-label="Next reviews" onClick={() => row.current.scrollBy({ left: 300, behavior: "smooth" })} className="h-9 w-9 shrink-0 self-center rounded-full border border-zinc-200 shadow">→</button>}
          </>
        )}
      </div>

      {dialog === "write" && (
        <Dialog title={`Review ${shop.name}`} onClose={() => setDialog(null)}>
          <form onSubmit={submit} className="space-y-3">
            <select name="rating" required defaultValue="" aria-label="Rating" className={input}>
              <option value="" disabled>Choose a rating</option>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{stars(n)}</option>)}
            </select>
            <input name="name" required pattern=".*\S.*" maxLength={40} placeholder="Your name" aria-label="Your name" className={input} />
            <textarea name="text" required maxLength={400} rows={4} placeholder="How was your order?" aria-label="Review" className={input} />
            <button className={`${primary} w-full`}>Post review</button>
            <p className="text-sm text-zinc-500">Demo only. Saved in this browser.</p>
          </form>
        </Dialog>
      )}
      {dialog === "all" && (
        <Dialog title="All reviews" onClose={() => setDialog(null)}>
          <div className="space-y-3">{reviews.map((review, i) => <ReviewCard key={i} review={review} />)}</div>
        </Dialog>
      )}
    </section>
  )
}