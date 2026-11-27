import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import PastryCard from '../components/PastryCard'
import CartSidebar from '../components/CartSidebar'
import BoxBuilder from '../components/BoxBuilder'
import CheckoutModal from '../components/CheckoutModal'
import Reveal from '../components/Reveal'
import Toast from '../components/Toast'
import { api } from '../services/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { imageFallback } from '../utils/fallback'

const CATEGORIES = ['All', 'Cakes', 'Cupcakes', 'Cookies', 'Donuts', 'Brownies', 'Pastries']
const BGS = ['bg-strawberry text-espresso', 'bg-[#F6E3D3] text-espresso', 'bg-lime text-limeink', 'bg-white text-espresso']
const STEPS = [
  ['01', 'Build your box', 'Pick 4, 6 or 12 treats: cookies, donuts, brownies and more.'],
  ['02', 'Checkout in 3 steps', 'Your details, a pickup slot, done. No account needed.'],
  ['03', 'It lands in the kitchen', 'The baker sees your order instantly and starts baking.'],
]

export default function Storefront() {
  const [pastries, setPastries] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [toast, setToast] = useState(null)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const timer = useRef(null)

  const { items, total, addItem, clear, setCartOpen } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    api.getPastries().then((data) => {
      setPastries(data)
      setLoading(false)
    })
    return () => clearTimeout(timer.current)
  }, [])

  const showToast = (message, type = 'success') => {
    clearTimeout(timer.current)
    setToast({ message, type })
    timer.current = setTimeout(() => setToast(null), 2500)
  }

  const handleAddToCart = (pastry) => {
    if (!pastry.inStock) return
    addItem(pastry)
    showToast(`${pastry.name} added to cart 🧁`)
  }

  const handleAddBox = (box) => {
    addItem({ ...box, inStock: true })
    showToast('Box added to cart 📦')
  }

  const handleSelectCustomize = (pastry) => navigate('/custom-order', { state: { pastry } })

  const handleOpenCheckout = () => {
    setCartOpen(false)
    setCheckoutOpen(true)
  }

  const submitOrder = async (d) => {
    await api.createOrder({
      type: 'cart',
      email: user?.email || '',
      customerName: d.name.trim(),
      phone: d.phone,
      flavor: '',
      size: '',
      message: d.note.trim(),
      pickupDate: d.date,
      pickupTime: d.time,
      items: items.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
      total,
      status: 'Pending',
    })
    clear()
  }

  const featured = pastries.filter((p) => p.bestSeller && p.inStock).slice(0, 5)
  const filtered = pastries.filter((p) => {
    const matchesCategory = category === 'All' || p.category === category
    return matchesCategory && p.name.toLowerCase().includes(query.trim().toLowerCase())
  })

  return (
    <main className="mx-auto max-w-7xl px-4 py-6">
      {/* Hero */}
      <section className="relative mb-10 overflow-hidden rounded-[2.5rem] bg-espresso p-8 text-cream md:p-16">
        <span className="rounded-full bg-strawberry px-3 py-1 text-xs font-extrabold tracking-wider text-crimson">
          CAKES · COOKIES · DONUTS · BROWNIES
        </span>
        <h1 className="mt-5 max-w-2xl font-display text-5xl font-extrabold leading-[1.05] md:text-7xl">
          Sweet things, <span className="text-strawberry">baked in clouds.</span>
        </h1>
        <p className="mt-4 max-w-md text-cream/80">Small-batch treats made fresh every morning. Build a box, grab a time, and pick it up warm.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#box" className="rounded-full bg-crimson px-6 py-3 font-bold text-white shadow-soft transition hover:scale-105">Build a box</a>
          <a href="#menu" className="rounded-full bg-strawberry px-6 py-3 font-bold text-crimson transition hover:scale-105">See the menu</a>
        </div>
        <div className="float pointer-events-none absolute -bottom-6 -right-2 text-[8rem] leading-none opacity-90 md:right-10 md:text-[14rem]">🍪</div>
        <div className="float pointer-events-none absolute right-24 top-6 hidden text-6xl md:block" style={{ animationDelay: '1s' }}>🍩</div>
      </section>

      {/* One scroll each */}
      {featured.length > 0 && (
        <section className="mb-12 space-y-6">
          <p className="text-center text-xs font-extrabold tracking-[0.3em] text-crimson">FAVOURITES · ONE SCROLL EACH</p>
          {featured.map((p, i) => (
            <Reveal key={p.id} className={`grid items-center gap-6 overflow-hidden rounded-[2.5rem] p-8 md:grid-cols-2 md:p-14 ${BGS[i % BGS.length]}`}>
              <div className={i % 2 ? 'md:order-2' : ''}>
                <span className="font-display text-xl font-bold">
                  {String(i + 1).padStart(2, '0')}<span className="text-sm opacity-60">/{String(featured.length).padStart(2, '0')}</span>
                </span>
                <h2 className="mt-2 font-display text-5xl font-extrabold leading-none md:text-7xl">{p.name}</h2>
                <p className="mt-4 max-w-sm opacity-80">{p.description}</p>
                <button onClick={() => handleAddToCart(p)} className="mt-6 rounded-full bg-espresso px-6 py-3 text-sm font-bold text-white transition hover:scale-105">
                  Add to cart · Rs. {p.price.toLocaleString()}
                </button>
              </div>
              <img src={p.image} alt={p.name} onError={(e) => { e.currentTarget.src = imageFallback(p.category) }}
                className="float mx-auto h-64 w-64 rounded-full object-cover shadow-2xl md:h-96 md:w-96" />
            </Reveal>
          ))}
        </section>
      )}

      {/* How it works */}
      <Reveal className="mb-12 rounded-[2.5rem] bg-espresso p-8 text-cream md:p-14">
        <p className="text-xs font-extrabold tracking-[0.3em] text-strawberry">HOW IT WORKS</p>
        <h2 className="mt-2 max-w-2xl font-display text-4xl font-extrabold leading-tight md:text-5xl">
          From a tap on your phone to a box <span className="text-strawberry">at your door.</span>
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map(([n, t, d], i) => (
            <div key={n} className={`rounded-3xl p-6 ${i === 0 ? 'bg-strawberry text-espresso' : i === 1 ? 'bg-[#F6E3D3] text-espresso' : 'bg-lime text-limeink'}`}>
              <span className="font-display text-lg font-bold opacity-60">{n}</span>
              <h3 className="mt-2 font-display text-2xl font-bold">{t}</h3>
              <p className="mt-1 text-sm opacity-80">{d}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <BoxBuilder pastries={pastries} onAddBox={handleAddBox} />

      {/* Menu + live cart */}
      <section id="menu" className="scroll-mt-24">
        <div className="mb-5 text-center">
          <p className="text-xs font-extrabold tracking-[0.3em] text-crimson">THE MENU</p>
          <h2 className="font-display text-4xl font-extrabold md:text-5xl">Everything we bake</h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div>
            <div className="relative mb-4">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-espresso/40" />
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search cookies, donuts, brownies…"
                className="w-full rounded-full border-2 border-transparent bg-white py-3 pl-12 pr-4 shadow-soft outline-none transition focus:border-strawberry" />
            </div>
            <div className="mb-6 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button key={c} onClick={() => setCategory(c)}
                  className={`rounded-full px-4 py-2 text-sm font-bold transition ${category === c ? 'bg-lime text-limeink shadow' : 'bg-white text-espresso hover:bg-strawberry/30'}`}>{c}</button>
              ))}
            </div>
            {loading ? (
              <p className="py-20 text-center font-bold text-espresso/60">Warming up the ovens…</p>
            ) : filtered.length === 0 ? (
              <div className="rounded-3xl bg-white p-12 text-center shadow-soft"><span className="text-5xl">🔍</span><p className="mt-2 font-bold">No treats found. Try another search!</p></div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((p) => (
                  <PastryCard key={p.id} pastry={p} onAddToCart={handleAddToCart} onSelectCustomize={handleSelectCustomize} />
                ))}
              </div>
            )}
          </div>
          <CartSidebar onCheckout={handleOpenCheckout} />
        </div>
      </section>

      {checkoutOpen && <CheckoutModal onClose={() => setCheckoutOpen(false)} onSubmit={submitOrder} />}
      <Toast toast={toast} />
    </main>
  )
}
