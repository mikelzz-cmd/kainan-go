import { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { tags, shops } from "./data/shops"
import Banner from "./components/Banner"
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
import UserMenu from "./components/UserMenu"
import Home from "./components/Home"
import AuthDialog from "./components/AuthDialog"
import TrackingPage, { progressOf, stageOf } from "./components/TrackingPage"
import Business from "./components/Business"
import Partner from "./components/Partner"
import BottomNav from "./components/BottomNav"
import { readPath, writePath } from "./routes"

// useState na naka-save sa browser, kaya hindi nawawala pag ni-refresh
function useSaved(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* puno o naka-block ang storage */ }
  }, [key, value])
  return [value, setValue]
}

export default function App() {
  const [start] = useState(() => readPath(window.location.pathname)) // saang link binuksan
  const [mode, setMode] = useSaved("kg-mode", "Delivery")
  const [address, setAddress] = useSaved("kg-address", "")
  const [allPlaces, setAllPlaces] = useSaved("kg-places", []) // naka-save na address
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState("Relevance")
  const [topOnly, setTopOnly] = useState(false)
  const [voucherOnly, setVoucherOnly] = useState(false)
  const [picked, setPicked] = useState([])
  const [items, setItems] = useSaved("kg-cart", []) // laman ng lahat ng cart
  const [selected, setSelected] = useSaved("kg-selected", null) // id ng kainang iche-checkout
  const [tracked, setTracked] = useState(start.tracked) // id ng order na sinusubaybayan
  const [user, setUser] = useSaved("kg-user", "") // pangalan lang, walang password
  const [dialog, setDialog] = useState(null) // "login" | "signup" | "cart"
  const [voucher, setVoucher] = useSaved("kg-voucher", "") // napiling voucher
  const [page, setPage] = useState(start.page)
  const [shopOpen, setShopOpen] = useState(start.shop)
  const [checkout, setCheckout] = useState(start.checkout)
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

  // Hiwalay ang cart ng bawat kainan. Ito ang cart ng kainang bukas o pinili.
  const activeId = shopOpen?.id ?? selected
  const cart = items.filter((item) => item.shopId === activeId)
  const count = items.reduce((sum, item) => sum + item.qty, 0)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  const baseFee = mode === "Delivery" && cart.length ? cart[0].fee : 0
  const pro = user ? plan : 0 // perks lang habang naka-log in
  const fee = pro || subtotal >= 300 ? 0 : baseFee // libreng delivery mula ₱300
  const serviceFee = Math.round(subtotal * 2.5) / 100 // sample: 2.5%
  const saved = cart.reduce((sum, item) => sum + ((item.was ?? item.price) - item.price) * item.qty, 0) + baseFee - fee

  function add(shop, name, price, was = price, image = name, options = "", qty = 1) {
    const id = `${shop.id}-${name}-${options}` // magkaibang options, magkahiwalay sa cart
    // Function ang setItems para hindi mawala ang iba kapag sabay-sabay ang pag-add
    setItems((current) => current.some((item) => item.id === id)
      ? current.map((item) => (item.id === id ? { ...item, qty: item.qty + qty } : item))
      : [...current, { id, shopId: shop.id, name, price, was, image, options, fee: shop.fee, qty }])
    setSelected(shop.id)
  }

  function change(id, amount) {
    const next = items.map((item) => (item.id === id ? { ...item, qty: item.qty + amount } : item)).filter((item) => item.qty > 0)
    setItems(next)
    if (!next.some((item) => item.shopId === activeId)) setCheckout(false)
  }

  function removeCart(shopId) {
    setItems(items.filter((item) => item.shopId !== shopId))
    if (shopId === activeId) setCheckout(false)
  }

  function login(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget)) // hindi kinukuha ang password
    const email = data.email
    // Gamitin ang naka-save na profile kung pareho ang email
    const next = profile?.email === email ? profile : { first: data.first?.trim() || email.split("@")[0], last: data.last?.trim() ?? "", mobile: data.mobile ?? "", email }
    saveProfile(next) // para nandiyan pa rin ang detalye pag ni-refresh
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

  function placeOrder(total, point) {
    if (method === "wallet") setWallet(wallet - total)
    const shop = shops.find((entry) => entry.id === cart[0].shopId)
    const date = new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" })
    const next = [{ id: Date.now(), shopId: shop.id, shop: shop.name, date, items: cart, total, mode, address, point, payment: method || "cod" }, ...orders].slice(0, 20)
    setOrders(next)
    try { localStorage.setItem("orders", JSON.stringify(next)) } catch { /* naka-block ang storage */ }
    setItems(items.filter((item) => item.shopId !== shop.id))
    setVoucher("")
    setCheckout(false)
    setShopOpen(null)
    setTracked(next[0].id)
    setPage("track") // confirmation at tracking
  }

  function updateOrder(id, changes) {
    const next = orders.map((entry) => (entry.id === id ? { ...entry, ...changes } : entry))
    setOrders(next)
    try { localStorage.setItem("orders", JSON.stringify(next)) } catch { /* naka-block ang storage */ }
  }

  function cancelOrder(id, reason) {
    const found = orders.find((entry) => entry.id === id)
    // Bawal na kapag niluluto na, kahit nakabukas pa ang tanong
    if (!found || found.cancelled || stageOf(found, Date.now()).index > 0) return window.alert("Sorry, the restaurant is already preparing this order.")
    updateOrder(id, { cancelled: true, reason })
    if (found.payment === "wallet") setWallet(wallet + found.total)
  }

  // Lumalabas din ang rating sa reviews ng kainan (sa browser lang na ito)
  function rateOrder(id, stars, text) {
    const found = orders.find((entry) => entry.id === id)
    if (!found || found.rating || !stars) return
    updateOrder(id, { rating: { stars, text } })
    try {
      const key = `reviews-${found.shopId}`
      const reviews = JSON.parse(localStorage.getItem(key)) ?? []
      const date = new Date().toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })
      localStorage.setItem(key, JSON.stringify([{ name: user || "Guest", text, rating: stars, date }, ...reviews]))
    } catch { /* naka-block ang storage */ }
  }

  // Sariling address lang ng naka-log in ang nakikita
  const owner = user ? profile?.email : null
  const places = owner ? allPlaces.filter((place) => place.owner === owner) : []

  // Iisa lang ang Home at Work; puwedeng marami ang iba
  function savePlace(place) {
    const same = (old) => old.owner === owner && (old.text === place.text || (old.label === place.label && ["Home", "Work"].includes(place.label)))
    setAllPlaces((list) => [...list.filter((old) => !same(old)), { ...place, owner, id: Date.now() }])
  }

  const removePlace = (id) => setAllPlaces((list) => list.filter((place) => place.id !== id))

  function reorder(order) {
    setItems([...items.filter((item) => item.shopId !== order.shopId), ...order.items])
    setSelected(order.shopId)
    setShopOpen(shops.find((entry) => entry.id === order.shopId) ?? null)
  }

  function toggleFavorite(id) {
    const next = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id]
    setFavorites(next)
    try { localStorage.setItem("favorites", JSON.stringify(next)) } catch { /* naka-block ang storage */ }
  }
  const goCheckout = () => { setDialog(null); setCheckout(true) }

  function openCheckout(shopId) {
    setSelected(shopId)
    setShopOpen(null)
    setPage("home")
    goCheckout()
  }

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

  function track(id) {
    setTracked(id)
    go("track")
  }
  // Pinakabagong order na hindi pa dumarating
  const ongoing = orders.find((entry) => !entry.cancelled && progressOf(entry, Date.now()) < 1)

  const dialogs = (
    <>
      {ongoing && page === "home" && !shopOpen && !checkout && (
        <button onClick={() => track(ongoing.id)} className="fixed bottom-20 right-4 z-40 md:bottom-4 rounded-full bg-brand px-6 py-3 font-bold text-white shadow-xl hover:bg-leaf">Track your order</button>
      )}
      {voucher && page === "home" && !checkout && (
        <p role="status" className="fixed bottom-36 left-4 right-4 z-40 md:bottom-20 mx-auto flex w-fit items-center gap-4 rounded-full bg-zinc-900 px-5 py-3 text-sm text-white shadow-xl">
          Voucher {voucher} will be applied at checkout
          <button onClick={() => setVoucher("")} aria-label="Remove voucher" className="font-bold">✕</button>
        </p>
      )}
      {picking && <LocationPicker address={address} position={null} onClose={() => setPicking(false)} onSave={(text) => { setAddress(text); setPicking(false) }} places={places} onPick={(place) => { setAddress(place.text); setPicking(false) }} />}
    {(dialog === "login" || dialog === "signup") && <AuthDialog onClose={close} onSubmit={login} knownEmail={profile?.email} />}

    {dialog === "cart" && (
      <CartDialog
        items={items} mode={mode} onClose={close} onRemove={removeCart} onCheckout={openCheckout}
        onAddMore={(shop) => { close(); setCheckout(false); setPage("home"); setShopOpen(shop) }}
      />
    )}

    </>
  )

  const atHome = !shopOpen && !(checkout && cart.length > 0) && (page === "home" || (!user && !["partner", "business", "track"].includes(page)))

  // Ang link sa address bar ay sumusunod sa kung anong screen ang nakikita
  const protectedPage = ["pay", "pro", "orders", "vouchers", "profile"].includes(page)
  const missingOrder = page === "track" && !orders.some((entry) => entry.id === tracked)
  const path = writePath({
    page: (protectedPage && !user) || missingOrder ? "home" : page,
    shop: shopOpen,
    checkout: checkout && cart.length > 0,
    tracked,
  })

  // Back/forward ng browser o phone
  const [pops, setPops] = useState(0)
  const seenPops = useRef(-1) // -1: unang bukas, huwag magdagdag sa history
  useEffect(() => {
    const restore = () => {
      const next = readPath(window.location.pathname)
      setPage(next.page)
      setShopOpen(next.shop)
      setCheckout(next.checkout)
      setTracked(next.tracked)
      setDialog(null)
      setPops((count) => count + 1)
      window.scrollTo(0, 0)
    }
    window.addEventListener("popstate", restore)
    return () => window.removeEventListener("popstate", restore)
  }, [])

  useEffect(() => {
    const replace = pops !== seenPops.current
    seenPops.current = pops
    if (window.location.pathname === path) return
    const depth = window.history.state?.depth ?? 0 // ilang page na ang dinaanan sa loob ng app
    if (replace) window.history.replaceState({ depth }, "", path)
    else window.history.pushState({ depth: depth + 1 }, "", path)
  }, [path, pops])

  useEffect(() => {
    const name = checkout && cart.length > 0 ? "Checkout" : shopOpen?.name ?? { pro: "KainanPro", pay: "Kainan Pay", orders: "Orders", profile: "Profile", vouchers: "Vouchers", business: "For business", partner: "Partner with us", track: "Track order" }[page]
    document.title = name ? `${name} | KainanGo` : "KainanGo"
  }, [page, shopOpen, checkout, cart.length])

  // Kung direkta sa link pumasok, pauwi sa home ang Back (hindi palabas ng site)
  function goBack() {
    if (window.history.state?.depth > 0) return window.history.back()
    if (checkout) return setCheckout(false)
    go("home")
  }

  // Menu sa baba ng phone: wala sa restaurant, checkout at business pages (may sarili silang button)
  const paying = checkout && cart.length > 0
  const showNav = !shopOpen && !paying && !["partner", "business"].includes(page)
  const tab = protectedPage && !user ? "Home" : { home: search ? "Search" : "Home", orders: "Orders", track: "Orders", profile: "Profile" }[page]

  function openHome() {
    setSearch("")
    go("home")
  }

  function openSearch() {
    flushSync(() => go("home")) // para lumabas muna ang search box bago i-focus
    document.querySelector('input[type="search"]')?.focus()
  }

  const screen = () => {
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
          onTrack={track} onCancel={cancelOrder} onRate={rateOrder} onReorder={(order) => { setPage("home"); reorder(order) }} onOpenShop={(shop) => { setPage("home"); setShopOpen(shop) }}
        />
        {dialogs}
      </>
    )
    if (page === "profile" && user && !shopOpen && !checkout) return (
      <>
        <ProfilePage userMenu={userMenu} count={count} profile={profile ?? { first: user, last: "", mobile: "", email: "" }} onSave={saveProfile} onHome={() => setPage("home")} onCart={() => setDialog("cart")}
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
    const current = orders.find((entry) => entry.id === tracked)
    const currentShop = current && shops.find((entry) => entry.id === current.shopId)
    if (page === "track" && currentShop && !shopOpen && !checkout) return (
      <>
        <TrackingPage order={current} shop={currentShop} onCancel={cancelOrder} onRate={rateOrder} userMenu={userMenu} onHome={() => go("home")} onOrders={user ? () => go("orders") : null} />
        {dialogs}
      </>
    )
    if (page === "business") return <Business onBack={() => setPage("home")} />
    if (checkout && cart.length > 0) {
      const shop = shops.find((item) => item.id === cart[0].shopId)
      return (
        <Checkout
          shop={shop} cart={cart} mode={mode} subtotal={subtotal} baseFee={baseFee} fee={fee} serviceFee={serviceFee} saved={saved}
          address={address} setAddress={setAddress} onChange={change} places={places} onSavePlace={owner ? savePlace : null} onRemovePlace={removePlace}
          onBack={() => setCheckout(false)}
          onAddMore={() => { setCheckout(false); setShopOpen(shop) }}
          onPlaceOrder={placeOrder} profile={user ? profile : null} onSaveProfile={user ? saveProfile : null} pro={pro} wallet={wallet} method={method || "cod"} setMethod={setMethod}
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
          onSearch={(text) => { setSearch(text); setShopOpen(null); setPage("home") }} onPro={() => go("pro")}
        />
        {dialogs}
      </>
    )

    return (
      <>
        <Home
          banner={banner} footer={footer} user={user} userMenu={userMenu} count={count} mode={mode} setMode={setMode}
          address={address} setAddress={setAddress} search={search} setSearch={setSearch} sort={sort} setSort={setSort}
          topOnly={topOnly} setTopOnly={setTopOnly} voucherOnly={voucherOnly} setVoucherOnly={setVoucherOnly}
          picked={picked} toggle={toggle} results={results}
          clear={() => { setPicked([]); setTopOnly(false); setVoucherOnly(false) }}
          onOpenShop={setShopOpen} onCart={() => setDialog("cart")} onLogin={() => setDialog("login")}
          onSignup={() => setDialog("signup")} onPickAddress={() => setPicking(true)}
        />
        {dialogs}
      </>
    )
  }

  return (
    <>
      {screen()}
      {showNav && (
        <>
          <div className="h-16 md:hidden" />
          <BottomNav active={tab} onBack={atHome ? null : goBack} onHome={openHome} onSearch={openSearch} onOrders={() => go("orders")} onProfile={() => go("profile")} />
        </>
      )}
      {!atHome && (
        <button onClick={goBack} className={`fixed left-4 z-40 ${showNav || paying ? "hidden md:flex" : "flex"} items-center gap-2 rounded-full bg-zinc-900 py-3 pl-4 pr-5 font-bold text-white shadow-xl ring-1 ring-white/20 hover:bg-zinc-700 ${shopOpen && !checkout && cart.length > 0 ? "bottom-24 lg:bottom-4" : "bottom-4"}`}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
          Back
        </button>
      )}
    </>
  )
}