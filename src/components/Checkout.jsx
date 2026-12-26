import { useEffect, useState } from "react"
import { discountOf } from "./VouchersPage"
import LocationPicker from "./LocationPicker"
import { primary, outline, input } from "./styles"

const peso = (amount) => `₱${Number.isInteger(amount) ? amount : amount.toFixed(2)}`
const card = "rounded-2xl bg-white p-5 shadow-sm md:p-7"
const heading = "text-2xl font-extrabold"
const chip = (on) => `rounded-full border px-4 py-2 font-semibold ${on ? "border-brand bg-tint text-brand" : "border-zinc-300"}`
const PRIORITY = 39 // sample na dagdag bayad

export default function Checkout({ shop, cart, mode, subtotal, baseFee, fee, serviceFee, saved, address, setAddress, onChange, onBack, onAddMore, onPlaceOrder, wallet, method, setMethod, pro, voucher, setVoucher, vouchers, discount, profile, onSaveProfile, places, onSavePlace, onRemovePlace }) {
  const delivery = mode === "Delivery"
  // Kung may naka-save na address, iyon na agad ang gamit
  const [first] = useState(() => places.find((place) => place.text === address) ?? (address ? null : places[0]))
  const freeLabel = () => ["Home", "Work"].find((name) => !places.some((place) => place.label === name)) ?? "Other"
  const [position, setPosition] = useState(first?.point ?? null) // [lat, lng] mula sa pin
  const [picking, setPicking] = useState(false)
  const [addressSaved, setAddressSaved] = useState(Boolean(first))
  const [label, setLabel] = useState(() => first?.label ?? freeLabel())
  const [floor, setFloor] = useState(first?.floor ?? "")
  const [note, setNote] = useState(first?.note ?? "")
  const [contactless, setContactless] = useState(false)
  const [priority, setPriority] = useState(false)
  // Auto-fill mula sa profile ng naka-log in
  const complete = Boolean(profile?.email && profile.first && profile.last && /^09\d{9}$/.test(profile.mobile))
  const [person, setPerson] = useState(() => (complete ? { email: profile.email, first: profile.first, last: profile.last, mobile: profile.mobile } : null))
  const [editing, setEditing] = useState(!complete)
  const [tip, setTip] = useState(() => {
    try { return Number(localStorage.getItem("tip")) || 0 } catch { return 0 }
  })
  const [rememberTip, setRememberTip] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
    if (first) setAddress(first.text)
  }, [])

  const terms = { subtotal, fee, delivery, shopName: shop.name }
  const usable = vouchers.filter((entry) => !entry.shop || entry.shop === shop.name)
  const extra = delivery && priority && !pro ? PRIORITY : 0
  const riderTip = delivery ? tip : 0
  const total = Math.round((subtotal + fee + serviceFee + extra + riderTip - discount) * 100) / 100
  const lacking = method === "wallet" && wallet < total
  const ready = cart.length > 0 && person && !editing && (!delivery || addressSaved) && !lacking

  function saveAddress(event) {
    event.preventDefault()
    if (!position) return setPicking(true)
    setAddressSaved(true)
    onSavePlace?.({ label, text: address, point: position, floor: floor.trim(), note: note.trim() })
  }

  // Isang pindot: punan lahat mula sa naka-save
  function usePlace(place) {
    setAddress(place.text)
    setPosition(place.point)
    setLabel(place.label)
    setFloor(place.floor)
    setNote(place.note)
    setAddressSaved(true)
  }

  function newAddress() {
    setAddress("")
    setPosition(null)
    setLabel(freeLabel())
    setFloor("")
    setNote("")
    setAddressSaved(false)
    setPicking(true)
  }

  const current = places.find((place) => place.text === address && String(place.point) === String(position))
  const stored = current && current.label === label && current.floor === floor.trim() && current.note === note.trim()

  function saveLocation(text, point) {
    setAddress(text)
    setPosition(point)
    setAddressSaved(true)
    setPicking(false)
  }

  const mapQuery = position ? position.join(",") : address.trim() || "Quezon City, Philippines"

  function savePerson(event) {
    event.preventDefault()
    const details = Object.fromEntries(new FormData(event.currentTarget))
    setPerson(details)
    onSaveProfile?.({ ...profile, ...details }) // para hindi na ulit i-type sa susunod
    setEditing(false)
  }

  function placeOrder() {
    try {
      if (rememberTip) localStorage.setItem("tip", tip)
    } catch { /* naka-block ang storage */ }
    onPlaceOrder(total, position)
  }

  const placeButton = (
    <button onClick={placeOrder} disabled={!ready} className={`${primary} w-full py-4 disabled:cursor-not-allowed disabled:bg-zinc-300`}>Place order</button>
  )

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="sticky top-0 z-30 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <button onClick={onBack} className="text-2xl font-extrabold text-brand">KainanGo</button>
          <button onClick={onBack} className="font-semibold underline">Back to menu</button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10">
        <h1 className="text-3xl font-extrabold md:text-4xl">Review and place your order</h1>

        <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
          <div className="min-w-0 space-y-6">
            {delivery ? (
              <>
                <section className={card}>
                  <h2 className={heading}>Delivery address</h2>
                  {places.length > 0 && (
                    <div className="mt-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        {places.map((place) => (
                          <button type="button" key={place.id} onClick={() => usePlace(place)} aria-pressed={current?.id === place.id} className={`rounded-xl border p-4 text-left ${current?.id === place.id ? "border-brand bg-tint" : "border-zinc-200 hover:border-zinc-400"}`}>
                            <span className="block font-bold">{place.label}</span>
                            <span className="line-clamp-2 text-sm text-zinc-600">{place.text}</span>
                          </button>
                        ))}
                      </div>
                      <div className="mt-3 flex justify-between gap-4 text-sm font-bold">
                        <button type="button" onClick={newAddress} className="text-brand">+ Add new address</button>
                        {current && <button type="button" onClick={() => onRemovePlace(current.id)} className="text-zinc-500 underline">Remove {current.label}</button>}
                      </div>
                    </div>
                  )}
                  <div className="relative mt-4">
                    <iframe title="Map of delivery address" src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=17&output=embed`} loading="lazy" tabIndex={-1} className="h-60 w-full rounded-xl border-0 bg-zinc-200" />
                    <button type="button" onClick={() => setPicking(true)} aria-label="Choose location on map" className="absolute inset-0" />
                  </div>
                  <div className="mt-3 flex items-start justify-between gap-4">
                    <p className="font-semibold">{position ? address : "Pin your exact location so the rider can find you."}</p>
                    <button type="button" onClick={() => setPicking(true)} className="shrink-0 font-bold text-brand">{position ? "Edit" : "Set location"}</button>
                  </div>
                  <form onSubmit={saveAddress} className="mt-4 space-y-3 border-t border-zinc-200 pt-4">
                    <input value={floor} onChange={(e) => setFloor(e.target.value)} placeholder="Floor / unit number" aria-label="Floor" className={input} />
                    <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note to rider, e.g. building or landmark" aria-label="Note to rider" className={input} />
                    <p className="pt-2 font-bold">Add a label</p>
                    <div className="flex flex-wrap gap-3">
                      {["Home", "Work", "Partner", "Other"].map((name) => (
                        <button type="button" key={name} onClick={() => setLabel(name)} aria-pressed={label === name} className={chip(label === name)}>{name}</button>
                      ))}
                    </div>
                    <button className={`${primary} w-full py-3`}>{onSavePlace ? (stored ? "Saved" : "Save address") : addressSaved ? "Saved" : "Submit"}</button>
                  </form>
                  <label className="mt-5 flex items-center justify-between border-t border-zinc-200 pt-5 font-semibold">
                    Contactless delivery
                    <input type="checkbox" role="switch" checked={contactless} onChange={(e) => setContactless(e.target.checked)} className="h-5 w-5 accent-brand" />
                  </label>
                </section>

                <section className={card}>
                  <h2 className={heading}>Delivery options</h2>
                  {[[false, "Standard", `${shop.time}–${shop.time + 15} mins`], [true, "Priority", `${shop.time - 5}–${shop.time + 5} mins`]].map(([value, name, time]) => (
                    <label key={name} className={`mt-3 flex items-center gap-3 rounded-xl border p-4 ${priority === value ? "border-zinc-800" : "border-zinc-200"}`}>
                      <input type="radio" name="speed" checked={priority === value} onChange={() => setPriority(value)} className="h-5 w-5 accent-brand" />
                      <span className="font-bold">{name}</span>
                      <span>{time}</span>
                      {value && <span className="ml-auto rounded-full border border-zinc-200 px-3 py-1 text-sm font-semibold">{pro ? "Free with Pro" : `+ ${peso(PRIORITY)}`}</span>}
                    </label>
                  ))}
                </section>
              </>
            ) : (
              <section className={card}>
                <h2 className={heading}>Pick-up</h2>
                <p className="mt-2">Collect your order at {shop.name} in about {shop.time} minutes.</p>
              </section>
            )}

            <section className={card}>
              <div className="flex items-center justify-between">
                <h2 className={heading}>Personal details</h2>
                {person && <button onClick={() => setEditing(!editing)} className="font-bold">{editing ? "Cancel" : "Edit"}</button>}
              </div>
              {editing ? (
                <form onSubmit={savePerson} className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input name="email" type="email" required autoComplete="email" defaultValue={person?.email ?? profile?.email} placeholder="Email" aria-label="Email" className={`${input} sm:col-span-2`} />
                  <input name="first" required autoComplete="given-name" defaultValue={person?.first ?? profile?.first} placeholder="First name" aria-label="First name" className={input} />
                  <input name="last" required autoComplete="family-name" defaultValue={person?.last ?? profile?.last} placeholder="Last name" aria-label="Last name" className={input} />
                  <input name="mobile" type="tel" required pattern="09[0-9]{9}" autoComplete="tel" defaultValue={person?.mobile ?? profile?.mobile} placeholder="Mobile number (09XXXXXXXXX)" aria-label="Mobile number" className={`${input} sm:col-span-2`} />
                  <button className={`${primary} sm:col-span-2`}>Save</button>
                </form>
              ) : (
                <p className="mt-3">{person.first} {person.last}<br />{person.email}<br />{person.mobile}</p>
              )}
            </section>

            {delivery && (
              <section className={card}>
                <h2 className={heading}>Tip your rider</h2>
                <p className="mt-1 text-zinc-500">The whole tip goes to your rider.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {[0, 10, 20, 50, 100].map((amount) => (
                    <button key={amount} onClick={() => setTip(amount)} aria-pressed={tip === amount} className={chip(tip === amount)}>{amount ? peso(amount) : "Not now"}</button>
                  ))}
                </div>
                <label className="mt-4 flex gap-3 font-semibold"><input type="checkbox" checked={rememberTip} onChange={(e) => setRememberTip(e.target.checked)} />Save for your next order</label>
              </section>
            )}

            <section className={card}>
              <h2 className={heading}>Payment method</h2>
              {[["cod", delivery ? "Cash on delivery" : "Pay at the counter"], ["wallet", `KainanPay balance (${peso(wallet)})`]].map(([key, name]) => (
                <label key={key} className={`mt-3 flex items-center gap-3 rounded-xl border p-4 font-bold ${method === key ? "border-zinc-800" : "border-zinc-200"}`}>
                  <input type="radio" name="payment" checked={method === key} onChange={() => setMethod(key)} className="h-5 w-5 accent-brand" />
                  {name}
                </label>
              ))}
              {lacking && <p role="alert" className="mt-2 text-sm text-brand">Not enough KainanPay balance. Choose cash or top up.</p>}
            </section>

            {placeButton}
            {!ready && !lacking && <p className="text-sm text-brand">Save your {delivery ? "address and " : ""}personal details to place the order.</p>}
            <p className="text-sm text-zinc-500">Demo only. No order is sent and no payment is made.</p>
          </div>

          <aside className={`${card} min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto`}>
            <h2 className={heading}>Your order from</h2>
            <p className="font-semibold">{shop.name}</p>
            <div className="mt-4 space-y-3 text-sm">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <button aria-label={`Decrease ${item.name}`} onClick={() => onChange(item.id, -1)} className="h-7 w-7 rounded-full border">−</button>
                  <span>{item.qty}</span>
                  <button aria-label={`Increase ${item.name}`} onClick={() => onChange(item.id, 1)} className="h-7 w-7 rounded-full border">+</button>
                  <span className="min-w-0 flex-1">
                    {item.name}
                    {item.options && <span className="block text-xs text-zinc-500">{item.options}</span>}
                  </span>
                  <span>{peso(item.price * item.qty)}</span>
                </div>
              ))}
            </div>
            <button onClick={onAddMore} className="mt-4 font-bold">+ Add more items</button>

            <h3 className="mt-5 border-t border-zinc-200 pt-5 text-lg font-extrabold">Vouchers for your order</h3>
            <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
              {usable.map((entry) => {
                const works = discountOf(entry, terms) > 0
                const on = voucher === entry.code
                return (
                  <div key={entry.code} className={`w-64 shrink-0 rounded-xl border p-4 ${on && discount ? "border-brand bg-tint" : "border-zinc-200"}`}>
                    <p className="font-bold">{entry.title}</p>
                    <p className="text-sm text-zinc-500">{entry.code}{entry.min > subtotal && ` · add ${peso(Math.round((entry.min - subtotal) * 100) / 100)} more`}</p>
                    <button disabled={!works && !on} onClick={() => setVoucher(on ? "" : entry.code)} className={`${outline} mt-3 w-full py-1.5 text-sm disabled:opacity-40`}>
                      {on ? "Remove" : works ? "Apply" : "Not applicable"}
                    </button>
                  </div>
                )
              })}
            </div>

            <div className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-sm">
              <p className="flex justify-between"><span>Subtotal</span><span>{peso(subtotal)}</span></p>
              {delivery && <p className="flex justify-between"><span>Standard delivery</span><span>{fee === 0 && baseFee > 0 ? <span className="text-brand">Free</span> : peso(fee)}</span></p>}
              {extra > 0 && <p className="flex justify-between"><span>Priority delivery</span><span>{peso(extra)}</span></p>}
              <p className="flex justify-between"><span>Service fee</span><span>{peso(serviceFee)}</span></p>
              {riderTip > 0 && <p className="flex justify-between"><span>Rider tip</span><span>{peso(riderTip)}</span></p>}
              {discount > 0 && <p className="flex justify-between text-brand"><span>Voucher {voucher}</span><span>−{peso(discount)}</span></p>}
            </div>
            <p className="mt-4 flex justify-between text-2xl font-extrabold"><span>Total</span><span className="text-brand">{peso(total)}</span></p>
            {saved + discount > 0 && <p className="text-right text-sm text-zinc-400"><s>{peso(Math.round((total + saved + discount) * 100) / 100)}</s></p>}
            <div className="mt-4">{placeButton}</div>
          </aside>
        </div>
      </div>
      {picking && <LocationPicker address={address} position={position} onClose={() => setPicking(false)} onSave={saveLocation} />}
    </div>
  )
}