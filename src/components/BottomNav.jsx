// Menu sa baba, sa phone lang
const icons = {
  Back: "M19 12H5m6-6-6 6 6 6",
  Home: "M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10",
  Search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  Orders: "M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21V3zM10 8h4M10 12h4",
  Profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6 8-6s8 2 8 6",
}

export default function BottomNav({ active, onBack, onHome, onSearch, onOrders, onProfile }) {
  const items = [["Home", onHome], ["Search", onSearch], ["Orders", onOrders], ["Profile", onProfile]]
  if (onBack) items.unshift(["Back", onBack])

  return (
    <nav aria-label="Main menu" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-zinc-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      {items.map(([name, onClick]) => (
        <button key={name} onClick={onClick} aria-current={active === name ? "page" : undefined} className={`flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-bold ${active === name ? "text-brand" : "text-zinc-500"}`}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={active === name ? 2.5 : 2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>
          {name}
        </button>
      ))}
    </nav>
  )
}