// Sariling link bawat page. Hal. /jollibee, /jollibee/checkout, /orders
import { shops } from "./data/shops"

const pages = ["pro", "pay", "orders", "profile", "vouchers", "business", "partner"]

// "McDonald's" -> "mcdonalds", "Mang Inasal" -> "mang-inasal"
export const slugOf = (name) => name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

// Link -> kung anong screen ang bubuksan
export function readPath(pathname) {
  const [first = "", second] = pathname.split("/").filter(Boolean)
  const screen = { page: "home", shop: null, checkout: false, tracked: null }
  if (first === "checkout") return { ...screen, checkout: true }
  if (first === "orders" && second) return { ...screen, page: "track", tracked: Number(second) }
  if (pages.includes(first)) return { ...screen, page: first }
  const shop = shops.find((entry) => slugOf(entry.name) === first) ?? null
  return { ...screen, shop, checkout: Boolean(shop) && second === "checkout" }
}

// Screen -> link
export function writePath({ page, shop, checkout, tracked }) {
  if (page === "partner") return "/partner"
  if (checkout) return shop ? `/${slugOf(shop.name)}/checkout` : "/checkout"
  if (shop) return `/${slugOf(shop.name)}`
  if (page === "track") return `/orders/${tracked}`
  return page === "home" ? "/" : `/${page}`
}