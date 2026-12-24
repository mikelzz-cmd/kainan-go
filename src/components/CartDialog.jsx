import Dialog from "./Dialog"
import { primary } from "./styles"

const peso = (amount) => `₱${Number.isInteger(amount) ? amount : amount.toFixed(2)}`

export default function CartDialog({ cart, mode, fee, serviceFee, subtotal, change, onClose, onCheckout }) {
  return (
    <Dialog title="Your cart" onClose={onClose}>
      {cart.length === 0 ? <p className="text-zinc-500">Your cart is empty.</p> : (
        <>
          {cart.map((item) => (
            <div key={item.id} className="flex items-center gap-3 py-2">
              <span className="flex-1">{item.name}</span>
              <button aria-label={`Decrease ${item.name}`} onClick={() => change(item.id, -1)} className="h-8 w-8 rounded-full border">−</button>
              <span>{item.qty}</span>
              <button aria-label={`Increase ${item.name}`} onClick={() => change(item.id, 1)} className="h-8 w-8 rounded-full border">+</button>
              <span className="w-16 text-right">{peso(item.price * item.qty)}</span>
            </div>
          ))}
          <p className="mt-3 flex justify-between border-t pt-3"><span>{mode === "Delivery" ? "Delivery fee" : "Pick-up"}</span><span>{peso(fee)}</span></p>
          <p className="flex justify-between"><span>Service fee</span><span>{peso(serviceFee)}</span></p>
          <p className="flex justify-between text-lg font-bold"><span>Total</span><span>{peso(subtotal + fee + serviceFee)}</span></p>
          <button onClick={onCheckout} className={`${primary} mt-4 w-full`}>Review payment and address</button>
        </>
      )}
    </Dialog>
  )
}