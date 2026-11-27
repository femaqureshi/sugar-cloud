import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Cloud, ShieldCheck, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login, signup, loginAs } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})

  const goNext = (user) => navigate(location.state?.from || (user.role === 'admin' ? '/admin' : '/'), { replace: true })

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
    if (errors[name] || errors.form) setErrors((p) => ({ ...p, [name]: undefined, form: undefined }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const found = {}
    if (mode === 'signup' && form.name.trim().length < 3) found.name = 'Name must be at least 3 characters.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) found.email = 'Enter a valid email address.'
    if (form.password.length < 6) found.password = 'Password must be at least 6 characters.'
    if (Object.keys(found).length) return setErrors(found)

    const result = mode === 'login' ? login(form.email, form.password) : signup(form.name, form.email, form.password)
    if (!result.ok) return setErrors({ form: result.error })
    goNext(result.user)
  }

  const handleDemo = (role) => goNext(loginAs(role).user)

  const inputClass = (name) =>
    `w-full rounded-2xl border-2 bg-cream px-4 py-3 outline-none transition focus:border-strawberry ${
      errors[name] ? 'border-crimson' : 'border-transparent'
    }`

  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl bg-white p-8 shadow-soft">
        <div className="mb-6 text-center">
          <Cloud className="mx-auto h-10 w-10 fill-strawberry text-crimson" />
          <h1 className="font-display text-3xl font-extrabold text-crimson">
            {mode === 'login' ? 'Welcome back' : 'Join Sugar Cloud'}
          </h1>
        </div>

        <div className="mb-5 flex rounded-full bg-cream p-1">
          {['login', 'signup'].map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setErrors({}) }}
              className={`flex-1 rounded-full py-2 text-sm font-bold transition ${mode === m ? 'bg-crimson text-white' : 'text-espresso'}`}
            >
              {m === 'login' ? 'Login' : 'Sign up'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'signup' && (
            <div>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" className={inputClass('name')} />
              {errors.name && <p className="mt-1 text-sm font-bold text-crimson">{errors.name}</p>}
            </div>
          )}
          <div>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" className={inputClass('email')} />
            {errors.email && <p className="mt-1 text-sm font-bold text-crimson">{errors.email}</p>}
          </div>
          <div>
            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password" className={inputClass('password')} />
            {errors.password && <p className="mt-1 text-sm font-bold text-crimson">{errors.password}</p>}
          </div>
          {errors.form && <p className="rounded-2xl bg-strawberry/30 p-3 text-sm font-bold text-crimson">{errors.form}</p>}
          <button type="submit" className="w-full rounded-full bg-crimson py-3 font-bold text-white shadow-soft transition hover:scale-[1.02]">
            {mode === 'login' ? 'Login' : 'Create account'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs font-bold text-espresso/40">
          <span className="h-px flex-1 bg-strawberry/50" /> QUICK DEMO LOGIN <span className="h-px flex-1 bg-strawberry/50" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => handleDemo('customer')} className="flex items-center justify-center gap-2 rounded-full bg-lime py-2.5 text-sm font-bold text-limeink transition hover:scale-105">
            <User className="h-4 w-4" /> Customer
          </button>
          <button onClick={() => handleDemo('admin')} className="flex items-center justify-center gap-2 rounded-full bg-strawberry py-2.5 text-sm font-bold text-crimson transition hover:scale-105">
            <ShieldCheck className="h-4 w-4" /> Baker Admin
          </button>
        </div>
      </div>
    </main>
  )
}
