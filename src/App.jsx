import { useRef, useState } from "react"
import { cuisines, tags, shops, deals } from "./data/Shops.js";
import { primary, outline, input } from "./components/styles.js";
import Picture from "./components/Picture"
import Dialog from "./components/Dialog"
import Banner from "./components/Banner"
import Filters from "./components/Filters"
import ShopPage from "./components/ShopPage"
import CartDialog from "./components/CartDialog"
import Checkout from "./components/Checkout"
import PayPage from "./components/PayPage"
import ProPage from "./components/ProPage"
import OrdersPage from "./components/OrdersPage"
import ProfilePage from "./components/ProfilePage"
import VouchersPage, { discountOf, myVouchers } from "./components/VouchersPage"
import Footer from "./components/Footer"
import LocationPicker from "./components/LocationPicker"
import UserMenu, { AddressButton } from "./components/UserMenu"
import Business from "./components/Business"
import Partner from "./components/Partner"

// Background photos (Unsplash). Puwedeng palitan ng sarili mo, hal. "/images/hero.jpg"
const photo = (id, width) => `https://images.unsplash.com/photo-${id}?w=${width}&fit=crop&q=80`
const heroPhoto = photo("1504674900247-0877df9cc836", 2000)
const dealPhotos = ["1626082927389-6cd097cdc6ec", "1568901346375-23c9450c58cd", "1513104890138-7c749659a591"]

export default function App() {
  const [mode, setMode] = useState("Delivery")
  const [address, setAddress] = useState("")
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState("Relevance")
  const [topOnly, setTopOnly] = useState(false)
  const [voucherOnly, setVoucherOnly] = useState(false)
  const [picked, setPicked] = useState([])
  const [cart, setCart] = useState([])
  const [user, setUser] = useState("")
  const [dialog, setDialog] = useState(null) // "login" | "signup" | "cart" | "done"
  const [copied, setCopied] = useState("")
  const [voucher, setVoucher] = useState("") // napiling voucher
  const row = useRef(null)
  const [page, setPage] = useState("home")
  const [shopOpen, setShopOpen] = useState(null)
  const [checkout, setCheckout] = useState(false)
  const [picking, setPicking] = useState(false)
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem("profile")) } catch { return null }
  })
  const [plan, updatePlan] = useState(() => {
    try { return Number(localStorage.getItem("pro")) || 0 } catch { return 0 }
  })
  const [wallet, updateWallet] = useState(() => {
    try { return Number(localStorage.getItem("wallet")) || 0 } catch { return 0 }
  })
  const [method, updateMethod] = useState(() => {
    try { return localStorage.getItem("method") ?? "" } catch { return "" }
  })
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem("favorites")) ?? [] } catch { return [] }
  })

  const toggle = (name) => setPicked(picked.includes(name) ? picked.filter((c) => c !== name) : [...picked, name])
  const query = search.trim().toLowerCase()
  const order = { "Fastest delivery": (a, b) => a.time - b.time, Distance: (a, b) => a.km - b.km, "Top rated": (a, b) => b.rating - a.rating }
  const results = shops.filter((shop) =>
    (mode === "Delivery" || shop.pickup) &&
    (!topOnly || shop.rating >= 4) &&
    (!voucherOnly || shop.voucher) &&
    (picked.length === 0 || [shop.cuisine, ...(shop.extra ?? tags[shop.id])].some((name) => picked.includes(name))) &&
    [shop.name, shop.cuisine, ...shop.items.map(([item]) => item)].join(" ").toLowerCase().includes(query)
  )
  if (order[sort]) results.sort(order[sort])

  const count = cart.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  const baseFee = mode === "Delivery" && cart.length ? cart[0].fee : 0
  const pro = user ? plan : 0 // perks lang habang naka-log in
  const fee = pro || subtotal >= 300 ? 0 : baseFee // libreng delivery mula ₱300
  const serviceFee = Math.round(subtotal * 2.5) / 100 // sample: 2.5%
  const saved = cart.reduce((sum, item) => sum + ((item.was ?? item.price) - item.price) * item.qty, 0) + baseFee - fee

  // Isang kainan lang bawat order
  function add(shop, name, price, was = price, image = name) {
    const id = `${shop.id}-${name}`
    const same = cart.filter((item) => item.shopId === shop.id)
    const next = same.some((item) => item.id === id)
      ? same.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item))
      : [...same, { id, shopId: shop.id, name, price, was, image, fee: shop.fee, qty: 1 }]
    setCart(next)
  }

  function change(id, amount) {
    const next = cart.map((item) => (item.id === id ? { ...item, qty: item.qty + amount } : item)).filter((item) => item.qty > 0)
    setCart(next)
    if (next.length === 0) setCheckout(false)
  }

  function login(event) {
    event.preventDefault()
    const email = new FormData(event.currentTarget).get("email")
    // Gamitin ang naka-save na profile kung pareho ang email
    const next = profile?.email === email ? profile : { first: email.split("@")[0], last: "", mobile: "", email }
    setProfile(next)
    setUser(next.first)
    setDialog(null)
  }

  const close = () => setDialog(null)
  const [orders, setOrders] = useState(() => {
    try { return JSON.parse(localStorage.getItem("orders")) ?? [] } catch { return [] }
  })

  function setWallet(amount) {
    const next = Math.round(amount * 100) / 100
    updateWallet(next)
    try { localStorage.setItem("wallet", next) } catch { /* naka-block ang storage */ }
  }

  function setMethod(next) {
    updateMethod(next)
    try { localStorage.setItem("method", next) } catch { /* naka-block ang storage */ }
  }

  function setPro(months) {
    updatePlan(months)
    try { localStorage.setItem("pro", months) } catch { /* naka-block ang storage */ }
  }

  function saveProfile(next) {
    setProfile(next)
    setUser(next.first)
    try { localStorage.setItem("profile", JSON.stringify(next)) } catch { /* naka-block ang storage */ }
  }

  function placeOrder(total) {
    if (method === "wallet") setWallet(wallet - total)
    const shop = shops.find((entry) => entry.id === cart[0].shopId)
    const date = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })
    const next = [{ id: Date.now(), shopId: shop.id, shop: shop.name, date, items: cart, total, mode }, ...orders].slice(0, 20)
    setOrders(next)
    try { localStorage.setItem("orders", JSON.stringify(next)) } catch { /* naka-block ang storage */ }
    setCart([])
    setVoucher("")
    setCheckout(false)
    if (user) {
      setShopOpen(null)
      setPage("orders") // makikita agad ang active order
    }
    setDialog("done")
  }

  function reorder(order) {
    setCart(order.items)
    setShopOpen(shops.find((entry) => entry.id === order.shopId) ?? null)
  }

  function toggleFavorite(id) {
    const next = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id]
    setFavorites(next)
    try { localStorage.setItem("favorites", JSON.stringify(next)) } catch { /* naka-block ang storage */ }
  }
  const goCheckout = () => { setDialog(null); setCheckout(true) }

  function go(key) {
    if (!user && ["pay", "pro", "orders", "vouchers", "profile"].includes(key)) return setDialog("login")
    setShopOpen(null)
    setCheckout(false)
    setPage(key)
    window.scrollTo(0, 0)
  }

  function useVoucher(picked) {
    setVoucher(picked.code)
    setPage("home")
    const shop = shops.find((entry) => entry.name === picked.shop)
    if (shop) setShopOpen(shop)
    else setTimeout(() => document.getElementById("restaurants")?.scrollIntoView(), 0)
  }

  const footer = (
    <Footer
      onGo={go}
      onCity={(city) => { setAddress(city); go("home") }}
    />
  )

  const banner = !user && <Banner onApply={(label) => { setShopOpen(null); setPage(label.includes("business") ? "business" : "partner") }} />

  const userMenu = user && <UserMenu user={user} shops={shops} favorites={favorites} onOpenShop={setShopOpen} onPay={() => { setShopOpen(null); setCheckout(false); setPage("pay") }} onPro={() => { setShopOpen(null); setCheckout(false); setPage("pro") }} onOrders={() => { setShopOpen(null); setCheckout(false); setPage("orders") }} onProfile={() => go("profile")} onVouchers={() => go("vouchers")} onLogout={() => setUser("")} />

  const dialogs = (
    <>
      {voucher && page === "home" && !checkout && (
        <p role="status" className="fixed bottom-4 left-4 right-4 z-40 mx-auto flex w-fit items-center gap-4 rounded-full bg-zinc-900 px-5 py-3 text-sm text-white shadow-xl">
          Voucher {voucher} will be applied at checkout
          <button onClick={() => setVoucher("")} aria-label="Remove voucher" className="font-bold">✕</button>
        </p>
      )}
      {picking && <LocationPicker address={address} position={null} onClose={() => setPicking(false)} onSave={(text) => { setAddress(text); setPicking(false) }} />}
    {(dialog === "login" || dialog === "signup") && (
      <Dialog key={dialog} title={dialog === "login" ? "Log in" : "Sign up"} onClose={close}>
        <form onSubmit={login} className="space-y-3">
          <input name="email" type="email" required placeholder="Email" aria-label="Email" className={input} />
          <input type="password" required minLength={8} placeholder="Password" aria-label="Password" className={input} />
          <button className={`${primary} w-full`}>Continue</button>
          <p className="text-sm text-zinc-500">Demo only. No real account is created.</p>
        </form>
      </Dialog>
    )}

    {dialog === "cart" && (
      <CartDialog
        cart={cart} mode={mode} fee={fee} serviceFee={serviceFee} subtotal={subtotal}
        change={change} onClose={close}
        onCheckout={goCheckout}
      />
    )}

    {dialog === "done" && (
      <Dialog title="Order summary" onClose={close}>
        <p>This is a demo. No order was sent and no payment was made.</p>
      </Dialog>
    )}
    </>
  )

  if (page === "partner") return <Partner onBack={() => setPage("home")} />
  if (page === "pay" && user && !shopOpen && !checkout) return (
    <>
      <PayPage
        userMenu={userMenu} count={count} shops={shops} wallet={wallet} setWallet={setWallet} method={method} setMethod={setMethod}
        onHome={() => setPage("home")} onCart={() => setDialog("cart")} onOpenShop={(shop) => { setPage("home"); setShopOpen(shop) }}
      />
      {dialogs}
    </>
  )
  if (page === "pro" && user && !shopOpen && !checkout) return (
    <>
      <ProPage userMenu={userMenu} count={count} pro={pro} setPro={setPro} onHome={() => setPage("home")} onCart={() => setDialog("cart")} />
      {dialogs}
    </>
  )
  if (page === "orders" && user && !shopOpen && !checkout) return (
    <>
      <OrdersPage
        userMenu={userMenu} count={count} shops={shops} orders={orders} onHome={() => setPage("home")} onCart={() => setDialog("cart")}
        onReorder={(order) => { setPage("home"); reorder(order) }} onOpenShop={(shop) => { setPage("home"); setShopOpen(shop) }}
      />
      {dialogs}
    </>
  )
  if (page === "profile" && user && !shopOpen && !checkout) return (
    <>
      <ProfilePage userMenu={userMenu} count={count} profile={profile} onSave={saveProfile} onHome={() => setPage("home")} onCart={() => setDialog("cart")}
        shops={shops} onOpenShop={(shop) => { setPage("home"); setShopOpen(shop) }} wallet={wallet} method={method} onPay={() => go("pay")} footer={footer} />
      {dialogs}
    </>
  )
  if (page === "vouchers" && user && !shopOpen && !checkout) return (
    <>
      <VouchersPage
        userMenu={userMenu} count={count} address={address} pro={pro} selected={voucher} footer={footer}
        onUse={useVoucher} onPro={() => go("pro")} onPickAddress={() => setPicking(true)} onHome={() => go("home")} onCart={() => setDialog("cart")}
      />
      {dialogs}
    </>
  )
  if (page === "business") return <Business onBack={() => setPage("home")} />
  if (checkout && cart.length > 0) {
    const shop = shops.find((item) => item.id === cart[0].shopId)
    return (
      <Checkout
        shop={shop} cart={cart} mode={mode} subtotal={subtotal} baseFee={baseFee} fee={fee} serviceFee={serviceFee} saved={saved}
        address={address} setAddress={setAddress} onChange={change}
        onBack={() => setCheckout(false)}
        onAddMore={() => { setCheckout(false); setShopOpen(shop) }}
        onPlaceOrder={placeOrder} pro={pro} wallet={wallet} method={method || "cod"} setMethod={setMethod}
        voucher={voucher} setVoucher={setVoucher} vouchers={myVouchers(pro)} discount={discountOf(myVouchers(pro).find((entry) => entry.code === voucher), { subtotal, fee, delivery: mode === "Delivery", shopName: shop.name })}
      />
    )
  }
  if (shopOpen) return (
    <>
      <ShopPage
        key={shopOpen.id} shop={shopOpen} banner={banner} mode={mode} setMode={setMode}
        cart={cart} count={count} subtotal={subtotal} baseFee={baseFee} fee={fee} serviceFee={serviceFee} saved={saved}
        address={address} user={user} userMenu={userMenu} onPickAddress={() => setPicking(true)}
        favorite={favorites.includes(shopOpen.id)} onFavorite={() => toggleFavorite(shopOpen.id)}
        onAdd={add} onChange={change} onBack={() => setShopOpen(null)}
        onLogin={() => setDialog("login")} onSignup={() => setDialog("signup")} onCart={() => setDialog("cart")} onCheckout={goCheckout}
      />
      {dialogs}
    </>
  )

  return (
    <div className="min-h-screen bg-white">
      {banner}

      <header className="sticky top-0 z-30 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-5 py-4">
          <a href="#top" className="text-2xl font-extrabold text-brand">KainanGo</a>
          <AddressButton address={address} onClick={() => setPicking(true)} className="hidden flex-1 md:flex" />
          <div className="ml-auto flex items-center gap-2">
            {user ? userMenu : (
              <>
                <button onClick={() => setDialog("login")} className={outline}>Log in</button>
                <button onClick={() => setDialog("signup")} className={`${primary} hidden sm:block`}>Sign up</button>
              </>
            )}
            <button onClick={() => setDialog("cart")} aria-label={`Cart, ${count} items`} className="relative flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 hover:bg-zinc-200">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 8h12l1 13H5L6 8Z" />
                <path d="M9 10V6a3 3 0 0 1 6 0v4" />
              </svg>
              {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-white">{count}</span>}
            </button>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5">
          <div className="flex gap-6">
            {["Delivery", "Pick-up"].map((tab) => (
              <button key={tab} onClick={() => setMode(tab)} aria-pressed={mode === tab} className={`border-b-4 px-2 py-3 font-semibold ${mode === tab ? "border-zinc-800" : "border-transparent text-zinc-500"}`}>{tab}</button>
            ))}
          </div>
          <input type="search" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search for restaurants and dishes" className={`${input} mb-2 bg-zinc-100 md:max-w-md`} />
        </div>
      </header>

      <section id="top" className="bg-zinc-900 bg-cover bg-center" style={{ backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.82), rgba(0,0,0,.55), rgba(0,0,0,.2)), url(${heroPhoto})` }}>
        <div className="mx-auto max-w-7xl px-5 py-20 text-white md:py-28">
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight md:text-6xl">Your favorite food, delivered to your door</h1>
          <p className="mt-5 max-w-lg text-lg text-white/85">Order from restaurants near you, for delivery or pick-up.</p>
          <form
            onSubmit={(e) => { e.preventDefault(); document.getElementById("restaurants").scrollIntoView({ behavior: "smooth" }) }}
            className="mt-8 flex max-w-xl flex-col gap-2 rounded-xl bg-white p-2 sm:flex-row"
          >
            <input aria-label="Your address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Enter your delivery address" className="min-w-0 flex-1 rounded-lg px-4 py-3 text-zinc-800" />
            <button className={primary}>Find food</button>
          </form>
          {!user && (
            <button onClick={() => setDialog("signup")} className="mt-5 text-sm font-semibold underline underline-offset-4">
              Sign up for free delivery on your first order
            </button>
          )}
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 md:grid-cols-[240px_1fr]">
        <Filters
          sort={sort} setSort={setSort}
          topOnly={topOnly} setTopOnly={setTopOnly}
          voucherOnly={voucherOnly} setVoucherOnly={setVoucherOnly}
          picked={picked} toggle={toggle}
        />

        <main className="min-w-0">

          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Cuisines</h2>
            <div className="flex gap-2">
              <button aria-label="Scroll left" onClick={() => row.current.scrollBy({ left: -300, behavior: "smooth" })} className="h-9 w-9 rounded-full border border-zinc-300">←</button>
              <button aria-label="Scroll right" onClick={() => row.current.scrollBy({ left: 300, behavior: "smooth" })} className="h-9 w-9 rounded-full border border-zinc-300">→</button>
            </div>
          </div>
          <div ref={row} className="mt-4 flex gap-4 overflow-x-auto pb-2">
            {cuisines.map((name) => (
              <button key={name} onClick={() => toggle(name)} aria-pressed={picked.includes(name)} className="w-28 shrink-0">
                <Picture name={name} className={`h-28 w-28 rounded-xl ${picked.includes(name) ? "ring-4 ring-brand" : ""}`} />
                <span className="mt-2 block font-semibold text-brand">{name}</span>
              </button>
            ))}
          </div>

          <h2 className="mt-10 text-2xl font-bold">Your daily deals</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {deals.map(([title, code], index) => (
              <div key={code} className="flex min-h-44 flex-col justify-end rounded-2xl bg-zinc-800 bg-cover bg-center p-5 text-white" style={{ backgroundImage: `linear-gradient(0deg, rgba(0,0,0,.85), rgba(0,0,0,.25)), url(${photo(dealPhotos[index], 600)})` }}>
                <p className="text-xl font-extrabold">{title}</p>
                <button onClick={() => { navigator.clipboard?.writeText(code); setCopied(code) }} className="mt-3 self-start rounded-full bg-white px-3 py-1 text-sm font-semibold text-zinc-800">
                  {copied === code ? "Copied" : `Copy code ${code}`}
                </button>
              </div>
            ))}
          </div>

          <h2 id="restaurants" className="mt-10 scroll-mt-40 text-2xl font-bold">Restaurants ({results.length})</h2>
          {results.length === 0 && <p className="mt-4 text-zinc-500">No restaurants match your filters.</p>}
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((shop) => (
              <button key={shop.id} onClick={() => setShopOpen(shop)} className="group text-left">
                <Picture name={shop.name} kind={shop.cuisine} className="h-44 w-full rounded-2xl transition group-hover:brightness-90" />
                <span className="mt-2 flex justify-between gap-2 font-bold"><span className="truncate">{shop.name}</span><span>★ {shop.rating}</span></span>
                <span className="block text-sm text-zinc-500">{shop.time} min · {shop.km} km · {shop.cuisine}</span>
                <span className="block text-sm text-brand">{mode === "Delivery" ? `₱${shop.fee} delivery` : "Pick-up, no fee"}</span>
              </button>
            ))}
          </div>
        </main>
      </div>

      {footer}

      {dialogs}
    </div>
  )
+}
