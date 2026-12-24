import { useState } from "react"
import { allCuisines } from "../data/Shops"

export default function Filters({ sort, setSort, topOnly, setTopOnly, voucherOnly, setVoucherOnly, picked, toggle }) {
  const [cuisineSearch, setCuisineSearch] = useState("")
  const [showAll, setShowAll] = useState(false)
  const matches = allCuisines.filter((name) => name.toLowerCase().includes(cuisineSearch.trim().toLowerCase()))

  return (
    <aside className="h-fit rounded-xl border border-zinc-200 p-5 md:sticky md:top-36 md:max-h-[calc(100vh-10rem)] md:overflow-y-auto">
      <h2 className="text-xl font-bold">Filters</h2>
      <fieldset className="mt-4 space-y-2">
        <legend className="mb-2 font-semibold">Sort by</legend>
        {["Relevance", "Fastest delivery", "Distance", "Top rated"].map((option) => (
          <label key={option} className="flex gap-2"><input type="radio" name="sort" checked={sort === option} onChange={() => setSort(option)} />{option}</label>
        ))}
      </fieldset>
      <button onClick={() => setTopOnly(!topOnly)} aria-pressed={topOnly} className={`mt-5 rounded-full border px-4 py-1.5 text-sm ${topOnly ? "border-brand bg-tint" : "border-zinc-300"}`}>Ratings 4+</button>
      <label className="mt-5 flex gap-2"><input type="checkbox" checked={voucherOnly} onChange={() => setVoucherOnly(!voucherOnly)} />Accepts vouchers</label>
      <fieldset className="mt-5">
        <legend className="mb-2 font-semibold">Cuisines</legend>
        <input type="search" value={cuisineSearch} onChange={(e) => setCuisineSearch(e.target.value)} placeholder="Search for cuisine" aria-label="Search for cuisine" className="w-full rounded-full bg-zinc-100 px-4 py-2.5 text-sm" />
        <div className="mt-3 space-y-3">
          {(showAll ? matches : matches.slice(0, 6)).map((name) => (
            <label key={name} className="flex items-center gap-3 font-medium">
              <input type="checkbox" checked={picked.includes(name)} onChange={() => toggle(name)} className="h-5 w-5 accent-zinc-800" />
              {name}
            </label>
          ))}
        </div>
        {matches.length > 6 && (
          <button type="button" onClick={() => setShowAll(!showAll)} aria-expanded={showAll} className="mt-3 text-sm font-semibold text-brand">
            {showAll ? "Show less" : "Show more"}
          </button>
        )}
      </fieldset>
    </aside>
  )
}