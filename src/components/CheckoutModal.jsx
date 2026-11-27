import { useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

const SLOTS = ['10am – 12pm', '12pm – 2pm', '2pm – 4pm', '4pm – 6pm']
const today = () => new Date().toISOString().split('T')[0]

export default function CheckoutModal({ onClose, onSubmit }) {
  const { items, total } = useCart()
  const { user } = useAuth()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ name: user?.name || '', phone: '', note: '', date: '', time: '' })
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    if (errors[name]) setErrors((p) => ({ ...p, [name]: undefined }))
  }

  const check = () => {
    const e = {}
    if (step === 1) {
      if (form.name.trim().length < 3) e.name = 'Enter your name (min 3 characters).'
      if (!/^\d{11}$/.test(form.phone)) e.phone = 'Phone must be exactly 11 digits.'
    }
    if (step === 2) {
      if (!form.date) e.date = 'Pick a pickup date.'
      else if (form.date < today()) e.date = 'Pickup date cannot be in the past.'
      if (!form.time) e.time = 'Choose a time slot.'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => check() && setStep((s) => s + 1)

  const send = async () => {
    setSending(true)
    await onSubmit(form)
    setSending(false)
    setStep(4)
  }

  const input = (n) =>
    `w-full rounded-2xl border-2 bg-cream px-4 py-3 outline-none transition focus:border-strawberry ${errors[n] ? 'border-crimson' : 'border-transparent'}`
  const Err = ({ n }) => (errors[n] ? <p className="mt-1 text-sm font-bold text-crimson">{errors[n]}</p> : null)
  const titles = ['Who is it for?', 'When can you pick up?', 'Check your order']

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-espresso/60 p-4 sm:items-center" onClick={onClose}>
      <div className="pop-in max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {step === 4 ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-16 w-16 text-lime" />
            <h3 className="mt-3 font-display text-3xl font-bold text-crimson">Sent to the kitchen!</h3>
            <p className="mt-2 text-sm text-espresso/70">The baker has your order. We&apos;ll confirm over phone or WhatsApp.</p>
            <button onClick={onClose} className="mt-6 rounded-full bg-crimson px-6 py-3 font-bold text-white">Done</button>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex gap-1.5">
                {[1, 2, 3].map((n) => <span key={n} className={`h-2 w-8 rounded-full ${n <= step ? 'bg-crimson' : 'bg-strawberry/40'}`} />)}
              </div>
              <button onClick={onClose} className="rounded-full p-1.5 hover:bg-strawberry/30"><X className="h-5 w-5" /></button>
            </div>
            <h3 className="mb-4 font-display text-2xl font-bold">{titles[step - 1]}</h3>

            {step === 1 && (
              <div className="space-y-4">
                <div><input name="name" value={form.name} onChange={handleChange} placeholder="First name" className={input('name')} /><Err n="name" /></div>
                <div><input name="phone" inputMode="numeric" maxLength={11} value={form.phone} onChange={handleChange} placeholder="Phone (03001234567)" className={input('phone')} /><Err n="phone" /></div>
                <textarea name="note" rows={2} value={form.note} onChange={handleChange} placeholder="A note for the kitchen (optional)" className={input('note')} />
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div><input type="date" name="date" min={today()} value={form.date} onChange={handleChange} className={input('date')} /><Err n="date" /></div>
                <div className="grid grid-cols-2 gap-2">
                  {SLOTS.map((s) => (
                    <button key={s} type="button" onClick={() => { setForm((p) => ({ ...p, time: s })); setErrors((p) => ({ ...p, time: undefined })) }}
                      className={`rounded-2xl py-3 text-sm font-bold transition ${form.time === s ? 'bg-crimson text-white' : 'bg-cream hover:bg-strawberry/40'}`}>{s}</button>
                  ))}
                </div>
                <Err n="time" />
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3 text-sm">
                <ul className="space-y-1 rounded-2xl bg-cream p-4">
                  {items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.qty} × {i.name}</span><b className="shrink-0">Rs. {(i.price * i.qty).toLocaleString()}</b></li>)}
                  <li className="flex justify-between border-t border-strawberry/50 pt-2 text-base font-extrabold"><span>Total</span><span className="text-crimson">Rs. {total.toLocaleString()}</span></li>
                </ul>
                <p>👤 {form.name} · {form.phone}</p>
                <p>📅 {form.date} · {form.time}</p>
                <p className="rounded-2xl bg-strawberry/30 p-3 text-xs">Payment happens once the kitchen confirms. Nothing is charged on this site.</p>
              </div>
            )}

            <div className="mt-6 flex gap-2">
              {step > 1 && <button onClick={() => setStep((s) => s - 1)} className="rounded-full bg-strawberry/40 px-5 py-3 font-bold text-crimson">Back</button>}
              {step < 3 ? (
                <button onClick={next} className="flex-1 rounded-full bg-crimson py-3 font-bold text-white transition hover:scale-[1.02]">Continue</button>
              ) : (
                <button onClick={send} disabled={sending} className="flex-1 rounded-full bg-crimson py-3 font-bold text-white transition hover:scale-[1.02] disabled:opacity-60">
                  {sending ? 'Sending…' : 'Send to the kitchen'}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
