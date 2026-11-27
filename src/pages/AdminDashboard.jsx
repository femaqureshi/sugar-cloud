import { useEffect, useRef, useState } from 'react'
import { Pencil, Trash2, Plus, X, Package, ClipboardList, CheckCircle2 } from 'lucide-react'
import { api } from '../services/api'
import ConfirmModal from '../components/ConfirmModal'
import Toast from '../components/Toast'

const CATEGORIES = ['Cakes', 'Cupcakes', 'Cookies', 'Donuts', 'Brownies', 'Pastries']
const STATUSES = ['Pending', 'Baking', 'Ready', 'Delivered']
const COLUMNS = [
  { status: 'Pending', title: 'New', sub: 'Just landed', btn: 'Start baking', next: 'Baking' },
  { status: 'Baking', title: 'Baking', sub: 'In the oven', btn: 'Mark ready', next: 'Ready' },
  { status: 'Ready', title: 'Ready', sub: 'Boxed and sealed', btn: 'Hand over', next: 'Delivered' },
  { status: 'Delivered', title: 'Done', sub: 'Picked up', btn: '', next: null },
]
const emptyForm = { name: '', category: 'Cakes', price: '', image: '', inStock: true, bestSeller: false }

function validate(f) {
  const e = {}
  if (!f.name.trim()) e.name = 'Name is required.'
  if (!CATEGORIES.includes(f.category)) e.category = 'Pick a category.'
  if (f.price === '' || Number(f.price) <= 0) e.price = 'Price must be greater than 0.'
  if (!/^https?:\/\/.+/i.test(f.image.trim())) e.image = 'Enter a valid image URL (starts with http).'
  return e
}

const statusColor = {
  Pending: 'bg-strawberry text-crimson',
  Baking: 'bg-amber-200 text-amber-900',
  Ready: 'bg-lime text-limeink',
  Delivered: 'bg-gray-200 text-gray-600',
}

export default function AdminDashboard() {
  const [pastries, setPastries] = useState([])
  const [orders, setOrders] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [errors, setErrors] = useState({})
  const [confirm, setConfirm] = useState(null) // { type: 'pastry' | 'order', item }
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  useEffect(() => {
    Promise.all([api.getPastries(), api.getOrders()]).then(([p, o]) => {
      setPastries(p)
      setOrders(o)
    })
    return () => clearTimeout(timer.current)
  }, [])

  const showToast = (message, type = 'success') => {
    clearTimeout(timer.current)
    setToast({ message, type })
    timer.current = setTimeout(() => setToast(null), 2500)
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setErrors({})
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return
    const payload = { ...form, name: form.name.trim(), image: form.image.trim(), price: Number(form.price) }

    if (editingId) {
      const existing = pastries.find((p) => p.id === editingId)
      const updated = await api.updatePastry(editingId, { ...existing, ...payload })
      setPastries((prev) => prev.map((p) => (p.id === editingId ? updated : p)))
      showToast('Pastry updated ✏️')
    } else {
      const created = await api.createPastry({ ...payload, description: 'Freshly baked at Sugar Cloud.' })
      setPastries((prev) => [...prev, created])
      showToast('New pastry added 🧁')
    }
    resetForm()
  }

  const handleEdit = (p) => {
    setEditingId(p.id)
    setForm({ name: p.name, category: p.category, price: p.price, image: p.image, inStock: p.inStock, bestSeller: !!p.bestSeller })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleStock = async (p) => {
    const updated = await api.updatePastry(p.id, { ...p, inStock: !p.inStock })
    setPastries((prev) => prev.map((x) => (x.id === p.id ? updated : x)))
    showToast(`${p.name} marked ${updated.inStock ? 'in stock' : 'sold out'}`)
  }

  const changeStatus = async (order, status) => {
    const updated = await api.updateOrder(order.id, { ...order, status })
    setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)))
    showToast(`Order #${order.id} → ${status}`)
  }

  const handleConfirmDelete = async () => {
    const { type, item } = confirm
    if (type === 'pastry') {
      await api.deletePastry(item.id)
      setPastries((prev) => prev.filter((p) => p.id !== item.id))
      if (editingId === item.id) resetForm()
      showToast('Pastry removed')
    } else {
      await api.deleteOrder(item.id)
      setOrders((prev) => prev.filter((o) => o.id !== item.id))
      showToast('Order cancelled')
    }
    setConfirm(null)
  }

  const inputClass = (name) =>
    `w-full rounded-2xl border-2 bg-cream px-4 py-2.5 outline-none transition focus:border-strawberry ${
      errors[name] ? 'border-crimson' : 'border-transparent'
    }`
  const Err = ({ name }) => (errors[name] ? <p className="mt-1 text-xs font-bold text-crimson">{errors[name]}</p> : null)

  const pending = orders.filter((o) => o.status !== 'Delivered').length
  const revenue = orders.reduce((s, o) => s + (o.total || 0), 0)

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-4xl font-extrabold text-crimson">Baker Dashboard</h1>

      <div className="mt-5 grid gap-4 sm:grid-cols-4">
        {[
          { label: 'Menu items', value: pastries.length, icon: Package },
          { label: 'Sold out', value: pastries.filter((p) => !p.inStock).length, icon: X },
          { label: 'Active orders', value: pending, icon: ClipboardList },
          { label: 'Revenue (Rs.)', value: revenue.toLocaleString(), icon: CheckCircle2 },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-soft">
            <div className="rounded-2xl bg-strawberry p-3 text-crimson"><Icon className="h-6 w-6" /></div>
            <div>
              <p className="text-3xl font-extrabold">{value}</p>
              <p className="text-sm text-espresso/60">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* ---- Add / Edit form ---- */}
        <form onSubmit={handleSubmit} noValidate className="h-fit space-y-4 rounded-3xl bg-white p-6 shadow-soft">
          <h2 className="font-display text-xl font-bold text-crimson">{editingId ? 'Edit pastry' : 'Add new pastry'}</h2>
          <div>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Name" className={inputClass('name')} />
            <Err name="name" />
          </div>
          <div>
            <select name="category" value={form.category} onChange={handleChange} className={inputClass('category')}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <Err name="category" />
          </div>
          <div>
            <input name="price" type="number" min="0" value={form.price} onChange={handleChange} placeholder="Price (Rs.)" className={inputClass('price')} />
            <Err name="price" />
          </div>
          <div>
            <input name="image" value={form.image} onChange={handleChange} placeholder="Image URL" className={inputClass('image')} />
            <Err name="image" />
          </div>
          <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-cream px-4 py-3 text-sm font-bold">
            In stock
            <input type="checkbox" name="inStock" checked={form.inStock} onChange={handleChange} className="h-5 w-5 accent-[#BAD62C]" />
          </label>
          <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-cream px-4 py-3 text-sm font-bold">
            Best seller
            <input type="checkbox" name="bestSeller" checked={form.bestSeller} onChange={handleChange} className="h-5 w-5 accent-[#CB0E31]" />
          </label>
          <div className="flex gap-2">
            <button type="submit" className="flex flex-1 items-center justify-center gap-1 rounded-full bg-crimson py-2.5 font-bold text-white transition hover:scale-[1.02]">
              {editingId ? <CheckCircle2 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editingId ? 'Save changes' : 'Add pastry'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="rounded-full bg-strawberry/40 px-4 font-bold text-crimson">Cancel</button>
            )}
          </div>
        </form>

        {/* ---- Inventory ---- */}
        <section className="overflow-hidden rounded-3xl bg-white p-6 shadow-soft">
          <h2 className="mb-4 font-display text-xl font-bold text-crimson">Inventory</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="text-xs uppercase text-espresso/50">
                  <th className="pb-2">Item</th><th className="pb-2">Category</th><th className="pb-2">Price</th>
                  <th className="pb-2">Stock</th><th className="pb-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pastries.map((p) => (
                  <tr key={p.id} className="border-t border-strawberry/30">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image} alt="" className="h-10 w-10 rounded-xl bg-strawberry object-cover" />
                        <span className="font-bold">{p.name}</span>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td className="font-bold text-crimson">Rs. {p.price.toLocaleString()}</td>
                    <td>
                      <button
                        onClick={() => toggleStock(p)}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition hover:scale-105 ${p.inStock ? 'bg-lime text-limeink' : 'bg-gray-300 text-gray-600'}`}
                      >
                        {p.inStock ? 'In Stock' : 'Sold Out'}
                      </button>
                    </td>
                    <td className="text-right">
                      <button onClick={() => handleEdit(p)} className="rounded-full p-2 transition hover:bg-strawberry/40" title="Edit"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => setConfirm({ type: 'pastry', item: p })} className="rounded-full p-2 text-crimson transition hover:bg-strawberry/40" title="Delete"><Trash2 className="h-4 w-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* ---- Kitchen board ---- */}
      <section className="mt-8">
        <h2 className="mb-4 font-display text-2xl font-bold text-crimson">Kitchen Board</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => {
            const list = orders.filter((o) => o.status === col.status)
            return (
              <div key={col.status} className="rounded-3xl bg-white p-4 shadow-soft">
                <div className="mb-3 flex items-center justify-between">
                  <div><p className="font-bold">{col.title}</p><p className="text-xs text-espresso/50">{col.sub}</p></div>
                  <span className="rounded-full bg-lime px-2.5 py-0.5 text-xs font-bold text-limeink">{list.length}</span>
                </div>
                <div className="space-y-3">
                  {list.length === 0 && <p className="py-4 text-center text-xs text-espresso/40">Nothing here</p>}
                  {list.map((o) => (
                    <div key={o.id} className="pop-in rounded-2xl bg-cream p-3 text-sm">
                      <div className="flex justify-between"><p className="font-bold">{o.customerName}</p><span className="text-xs text-espresso/50">#{o.id}</span></div>
                      {o.phone && <p className="text-xs text-espresso/60">{o.phone}</p>}
                      {o.type === 'custom' ? (
                        <p className="mt-1">🎂 {o.flavor} · {o.size}{o.message && <i> “{o.message}”</i>}</p>
                      ) : (
                        <>
                          <ul className="mt-1">{o.items.map((i) => <li key={i.id}>{i.qty} × {i.name}</li>)}</ul>
                          {o.message && <p className="mt-1 text-xs italic">“{o.message}”</p>}
                          <p className="mt-1 font-bold">Rs. {o.total.toLocaleString()}</p>
                        </>
                      )}
                      {o.pickupDate && <p className="mt-1 text-xs font-bold text-crimson">Pickup {o.pickupDate}{o.pickupTime && `, ${o.pickupTime}`}</p>}
                      <div className="mt-2 flex gap-2">
                        {col.next && <button onClick={() => changeStatus(o, col.next)} className="flex-1 rounded-full bg-espresso px-3 py-1.5 text-xs font-bold text-white transition hover:scale-105">{col.btn} →</button>}
                        <button onClick={() => setConfirm({ type: 'order', item: o })} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-crimson hover:bg-strawberry/40">Cancel</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <ConfirmModal
        open={!!confirm}
        title={confirm?.type === 'pastry' ? 'Remove this pastry?' : 'Cancel this order?'}
        message={confirm?.type === 'pastry' ? `"${confirm?.item.name}" will be removed from the menu.` : `Order #${confirm?.item.id} from ${confirm?.item.customerName} will be deleted.`}
        confirmLabel={confirm?.type === 'pastry' ? 'Remove' : 'Cancel order'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm(null)}
      />
      <Toast toast={toast} />
    </main>
  )
}
