import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import ConfirmModal from '../components/ConfirmModal'

const STEPS = ['Pending', 'Baking', 'Ready', 'Delivered']

export default function MyOrders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [toCancel, setToCancel] = useState(null)

  useEffect(() => {
    api.getOrders().then((all) => {
      setOrders(all.filter((o) => o.email === user.email).reverse())
      setLoading(false)
    })
  }, [user.email])

  const cancel = async () => {
    await api.deleteOrder(toCancel.id)
    setOrders((prev) => prev.filter((o) => o.id !== toCancel.id))
    setToCancel(null)
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="font-display text-4xl font-extrabold text-crimson">My Orders</h1>
      <p className="text-espresso/70">Follow your treats from oven to doorstep.</p>

      {loading ? (
        <p className="py-16 text-center font-bold text-espresso/60">Loading…</p>
      ) : orders.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white p-12 text-center shadow-soft">
          <span className="text-5xl">🧁</span>
          <p className="mt-2 font-bold">No orders yet</p>
          <Link to="/" className="mt-4 inline-block rounded-full bg-crimson px-5 py-2.5 font-bold text-white">Start shopping</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((o) => {
            const step = STEPS.indexOf(o.status)
            return (
              <div key={o.id} className="pop-in rounded-3xl bg-white p-6 shadow-soft">
                <div className="flex justify-between gap-2">
                  <div>
                    <p className="font-bold">Order #{o.id}</p>
                    <p className="text-sm text-espresso/70">
                      {o.type === 'custom'
                        ? `Custom ${o.flavor} cake · ${o.size} · pickup ${o.pickupDate}`
                        : o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                    </p>
                  </div>
                  {o.type === 'cart' && <p className="font-extrabold text-crimson">Rs. {o.total.toLocaleString()}</p>}
                </div>

                <div className="mt-5 flex items-center">
                  {STEPS.map((s, i) => (
                    <div key={s} className="flex flex-1 items-center last:flex-none">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${i <= step ? 'bg-lime text-limeink' : 'bg-cream text-espresso/40'}`}>
                          {i <= step ? <Check className="h-4 w-4" /> : i + 1}
                        </span>
                        <span className="text-[11px] font-bold">{s}</span>
                      </div>
                      {i < STEPS.length - 1 && <span className={`mx-1 mb-5 h-1 flex-1 rounded ${i < step ? 'bg-lime' : 'bg-cream'}`} />}
                    </div>
                  ))}
                </div>

                {o.status === 'Pending' && (
                  <button onClick={() => setToCancel(o)} className="mt-4 text-sm font-bold text-crimson hover:underline">Cancel order</button>
                )}
              </div>
            )
          })}
        </div>
      )}

      <ConfirmModal open={!!toCancel} title="Cancel this order?" message="The baker hasn't started yet, so it's free to cancel." confirmLabel="Cancel order" onConfirm={cancel} onCancel={() => setToCancel(null)} />
    </main>
  )
}
