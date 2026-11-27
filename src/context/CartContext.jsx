import { createContext, useContext, useState } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [cartOpen, setCartOpen] = useState(false)

  const addItem = (pastry) =>
    setItems((prev) => {
      const exists = prev.find((i) => i.id === pastry.id)
      if (exists) return prev.map((i) => (i.id === pastry.id ? { ...i, qty: i.qty + 1 } : i))
      return [...prev, { id: pastry.id, name: pastry.name, price: pastry.price, image: pastry.image, qty: 1 }]
    })

  const increase = (id) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)))
  const decrease = (id) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0))
  const removeItem = (id) => setItems((prev) => prev.filter((i) => i.id !== id))
  const clear = () => setItems([])

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const count = items.reduce((sum, i) => sum + i.qty, 0)

  return (
    <CartContext.Provider
      value={{ items, total, count, addItem, increase, decrease, removeItem, clear, cartOpen, setCartOpen }}
    >
      {children}
    </CartContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext)
