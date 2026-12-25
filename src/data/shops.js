import { menus } from "./menus.js"
// SAMPLE DATA: imbento ang mga kainan, rating at promo. Palitan ng totoo.
// Pictures: ilagay sa public/images/, hal. public/images/chicken.jpg
export const cuisines = ["Chicken", "Filipino", "Burgers", "Pizza", "Cakes", "Coffee", "Milk Tea"]
export const allCuisines = ["American", "Asian", "BBQ", "Beverages", "Biryani", "Bread", "Bulalo", "Burgers", "Cakes", "Chicken", "Coffee", "Desserts", "Filipino", "Milk Tea", "Pizza"]
// Dagdag na kategorya ng bawat kainan (shop id: tags)
export const tags = { 1: ["BBQ", "Asian"], 2: ["Bulalo", "Asian"], 3: ["American"], 4: ["American", "Bread"], 5: ["Desserts", "Bread"], 6: ["Beverages"], 7: ["Beverages", "Asian", "Desserts"] }

const otherShops = [
  { id: 1, name: "Manok ni Aling Rosa", cuisine: "Chicken", rating: 4.8, time: 25, km: 1.2, fee: 49, voucher: true, pickup: true },
  { id: 2, name: "Lutong Bahay Express", cuisine: "Filipino", rating: 4.6, time: 30, km: 2.0, fee: 39, voucher: false, pickup: true },
  { id: 3, name: "Kanto Burger Co", cuisine: "Burgers", rating: 4.3, time: 20, km: 0.8, fee: 29, voucher: true, pickup: true },
  { id: 4, name: "Hurno Pizza House", cuisine: "Pizza", rating: 4.7, time: 40, km: 3.1, fee: 69, voucher: true, pickup: false },
  { id: 5, name: "Tamis Cake Studio", cuisine: "Cakes", rating: 3.9, time: 45, km: 4.0, fee: 79, voucher: false, pickup: true },
  { id: 6, name: "Brew Haven", cuisine: "Coffee", rating: 4.9, time: 15, km: 0.5, fee: 29, voucher: true, pickup: true },
  { id: 7, name: "Pearl Stop Milk Tea", cuisine: "Milk Tea", rating: 4.4, time: 18, km: 1.5, fee: 39, voucher: false, pickup: true },
]

// Sample lang ang rating, oras, layo, fee at presyo ng mga ito. Hindi opisyal na datos.
const popular = [
  ["Jollibee", "Chicken", ["Burgers", "Filipino"], 4.8, 20, 0.6, 39],
  ["Mang Inasal", "Chicken", ["BBQ", "Filipino"], 4.7, 25, 1.1, 39],
  ["McDonald's", "Burgers", ["American", "Chicken"], 4.6, 20, 0.9, 39],
  ["Chowking", "Filipino", ["Asian", "Chicken"], 4.5, 25, 1.3, 39],
  ["KFC", "Chicken", ["American"], 4.5, 25, 1.6, 49],
  ["Greenwich", "Pizza", ["Filipino"], 4.4, 35, 2.2, 49],
  ["Shakey's", "Pizza", ["American"], 4.6, 40, 2.5, 59],
  ["Pizza Hut", "Pizza", ["American"], 4.3, 40, 2.8, 59],
  ["Angel's Pizza", "Pizza", [], 4.7, 35, 1.9, 49],
  ["Goldilocks", "Cakes", ["Filipino", "Bread", "Desserts"], 4.5, 30, 1.4, 49],
  ["Red Ribbon", "Cakes", ["Bread", "Desserts"], 4.6, 30, 1.2, 49],
  ["Max's Restaurant", "Filipino", ["Chicken"], 4.5, 45, 3.0, 69],
  ["Gerry's Grill", "Filipino", ["BBQ", "Bulalo"], 4.4, 45, 3.4, 69],
  ["Andok's", "Chicken", ["Filipino", "BBQ"], 4.3, 20, 0.7, 29],
  ["Bonchon", "Chicken", ["Asian"], 4.6, 30, 2.1, 49],
  ["Army Navy", "Burgers", ["American"], 4.5, 30, 2.3, 49],
  ["Starbucks", "Coffee", ["Beverages"], 4.7, 20, 0.8, 49],
  ["Dunkin'", "Coffee", ["Bread", "Desserts", "Beverages"], 4.4, 15, 0.5, 29],
  ["Chatime", "Milk Tea", ["Beverages"], 4.5, 20, 1.0, 39],
  ["Potato Corner", "American", ["Beverages"], 4.4, 15, 0.9, 29],
].map(([name, cuisine, extra, rating, time, km, fee], index) => ({
  id: 101 + index, name, cuisine, extra, rating, time, km, fee, voucher: index % 2 === 0, pickup: true,
}))

export const shops = [...popular, ...otherShops]

// Nasa menus.js ang mga pagkain ng bawat kainan
shops.forEach((shop) => { shop.items = menus[shop.name] ?? [] })

export const deals = [["50% off your first 2 orders", "UNANGKAIN"], ["₱100 off orders over ₱500", "PASKO100"], ["Free delivery this week", "LIBRENGHATID"]]