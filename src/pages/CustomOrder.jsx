import { useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { CakeSlice, CheckCircle2 } from 'lucide-react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

const FLAVORS = ['Vanilla', 'Chocolate', 'Strawberry', 'Red Velvet', 'Butterscotch', 'Lemon']
const SIZES = ['1 lb', '2 lb', '3 lb', '5 lb']

const todayISO = () => new Date().toISOString().split('T')[0]

const emptyForm = (flavor = '') => ({ customerName: '', phone: '', flavor, size: '', message: '', pickupDate: '' })

function validate(f) {
  const e = {}
  if (!f.customerName.trim()) e.customerName = 'Please enter your name.'
  else if (f.customerName.trim().length < 3) e.customerName = 'Name must be at least 3 characters.'
  if (!/^\d{11}$/.test(f.phone)) e.phone = 'Phone must be exactly 11 digits (e.g. 03001234567).'
  if (!f.flavor) e.flavor = 'Choose a cake flavor.'
  if (!f.size) e.size = 'Choose a cake size.'
  if (f.message.length > 40) e.message = 'Message can be at most 40 characters.'
  if (!f.pickupDate) e.pickupDate = 'Pick a pickup date.'
  else if (f.pickupDate <= todayISO()) e.pickupDate = 'Pickup date must be in the future.'
  return e
}

export default function CustomOrder() {
  const { state } = useLocation()
  const { user } = useAuth()
  const preFlavor = FLAVORS.find((fl) => state?.pastry?.name?.includes(fl)) || ''
  const [form, setForm] = useState(emptyForm(preFlavor))
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setSubmitting(true)
    await api.createOrder({
      type: 'custom',
      email: user?.email || '',
      ...form,
      customerName: form.customerName.trim(),
      items: [],
      total: 0,
      status: 'Pending',
    })
    setSubmitting(false)
    setSuccess(true)
    setForm(emptyForm())
  }

  const inputClass = (name) =>
    `w-full rounded-2xl border-2 bg-cream px-4 py-3 outline-none transition focus:border-strawberry ${
      errors[name] ? 'border-crimson' : 'border-transparent'
    }`
  const Err = ({ name }) => (errors[name] ? <p className="mt-1 text-sm font-bold text-crimson">{errors[name]}</p> : null)

  if (success) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16">
        <div className="pop-in rounded-3xl bg-white p-10 text-center shadow-soft">
          <CheckCircle2 className="mx-auto h-16 w-16 text-lime" />
          <h2 className="mt-4 font-display text-3xl font-bold text-crimson">Order received!</h2>
          <p className="mt-2 text-espresso/70">Our baker will start working on your dream cake. We&apos;ll call you to confirm.</p>
          <div className="mt-6 flex justify-center gap-3">
            <button onClick={() => setSuccess(false)} className="rounded-full bg-crimson px-5 py-2.5 font-bold text-white">
              Order another
            </button>
            <Link to="/" className="rounded-full bg-strawberry/40 px-5 py-2.5 font-bold text-crimson">Back to shop</Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 text-center">
        <CakeSlice className="mx-auto h-10 w-10 text-crimson" />
        <h1 className="mt-2 font-display text-4xl font-extrabold text-crimson">Custom Cake Builder</h1>
        <p className="text-espresso/70">Tell us your dream cake and we&apos;ll bake it.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-3xl bg-white p-6 shadow-soft md:p-8">
        <div>
          <label className="mb-1 block text-sm font-bold">Your Name</label>
          <input name="customerName" value={form.customerName} onChange={handleChange} placeholder="Ayesha Khan" className={inputClass('customerName')} />
          <Err name="customerName" />
        </div>

        <div>
          <label className="mb-1 block text-sm font-bold">Phone (11 digits)</label>
          <input name="phone" inputMode="numeric" maxLength={11} value={form.phone} onChange={handleChange} placeholder="03001234567" className={inputClass('phone')} />
          <Err name="phone" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-bold">Cake Flavor</label>
            <select name="flavor" value={form.flavor} onChange={handleChange} className={inputClass('flavor')}>
              <option value="">Select flavor</option>
              {FLAVORS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
            <Err name="flavor" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold">Size</label>
            <select name="size" value={form.size} onChange={handleChange} className={inputClass('size')}>
              <option value="">Select size</option>
              {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <Err name="size" />
          </div>
        </div>

        <div>
          <label className="mb-1 flex justify-between text-sm font-bold">
            <span>Frosting Message (optional)</span>
            <span className="font-normal text-espresso/50">{form.message.length}/40</span>
          </label>
          <input name="message" value={form.message} onChange={handleChange} placeholder="Happy Birthday!" className={inputClass('message')} />
          <Err name="message" />
        </div>

        <div>
          <label className="mb-1 block text-sm font-bold">Pickup Date</label>
          <input type="date" name="pickupDate" min={todayISO()} value={form.pickupDate} onChange={handleChange} className={inputClass('pickupDate')} />
          <Err name="pickupDate" />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-crimson py-3.5 font-bold text-white shadow-soft transition hover:scale-[1.02] disabled:opacity-60"
        >
          {submitting ? 'Sending…' : 'Place Custom Order'}
        </button>
      </form>
    </main>
  )
}
