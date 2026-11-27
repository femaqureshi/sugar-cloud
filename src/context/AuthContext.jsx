import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

const DEMO_USERS = [
  { name: 'Baker Admin', email: 'admin@sugarcloud.com', password: 'admin123', role: 'admin' },
  { name: 'Sweet Customer', email: 'customer@sugarcloud.com', password: 'cust123', role: 'customer' },
]

const getUsers = () => {
  try {
    const stored = JSON.parse(localStorage.getItem('sc_users')) || []
    return [...DEMO_USERS, ...stored]
  } catch {
    return DEMO_USERS
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sc_user'))
    } catch {
      return null
    }
  })

  const persist = (u) => {
    setUser(u)
    if (u) localStorage.setItem('sc_user', JSON.stringify(u))
    else localStorage.removeItem('sc_user')
  }

  const login = (email, password) => {
    const found = getUsers().find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    )
    if (!found) return { ok: false, error: 'Incorrect email or password.' }
    const { password: _pw, ...safe } = found
    persist(safe)
    return { ok: true, user: safe }
  }

  const signup = (name, email, password) => {
    if (getUsers().some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' }
    }
    const newUser = { name: name.trim(), email: email.trim(), password, role: 'customer' }
    const stored = JSON.parse(localStorage.getItem('sc_users') || '[]')
    localStorage.setItem('sc_users', JSON.stringify([...stored, newUser]))
    const { password: _pw, ...safe } = newUser
    persist(safe)
    return { ok: true, user: safe }
  }

  const loginAs = (role) => {
    const demo = DEMO_USERS.find((u) => u.role === role)
    return login(demo.email, demo.password)
  }

  const logout = () => persist(null)

  return (
    <AuthContext.Provider value={{ user, isAdmin: user?.role === 'admin', login, signup, loginAs, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
