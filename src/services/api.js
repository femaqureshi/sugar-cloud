<<<<<<< HEAD
import seed from '../../db.json'

const BASE = 'http://localhost:5000'

/* ---------- localStorage fallback (used when json-server is not running) ---------- */
const read = (key) => {
  try {
    const raw = localStorage.getItem(`sc_${key}`)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore corrupt data */ }
  const initial = seed[key] || []
  localStorage.setItem(`sc_${key}`, JSON.stringify(initial))
  return initial
}
const write = (key, value) => localStorage.setItem(`sc_${key}`, JSON.stringify(value))
const same = (a, b) => String(a) === String(b)

function local(resource, method, body, id) {
  const list = read(resource)
  switch (method) {
    case 'GET':
      return id ? list.find((i) => same(i.id, id)) : list
    case 'POST': {
      const item = { ...body, id: Date.now() }
      write(resource, [...list, item])
      return item
    }
    case 'PUT': {
      let updated
      write(resource, list.map((i) => (same(i.id, id) ? (updated = { ...body, id: i.id }) : i)))
      return updated
    }
    case 'DELETE':
      write(resource, list.filter((i) => !same(i.id, id)))
      return {}
    default:
      throw new Error(`Unsupported method ${method}`)
  }
}

/* ---------- generic async fetch wrapper ---------- */
async function request(resource, { method = 'GET', body, id } = {}) {
  const url = `${BASE}/${resource}${id ? `/${id}` : ''}`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 2500)
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (err) {
    console.warn(`[api] ${method} ${url} failed (${err.message}). Using localStorage fallback.`)
    return local(resource, method, body, id)
  } finally {
    clearTimeout(timer)
  }
}

/* ---------- public API ---------- */
export const api = {
  // Pastries
  getPastries: () => request('pastries'),
  createPastry: (data) => request('pastries', { method: 'POST', body: data }),
  updatePastry: (id, data) => request('pastries', { method: 'PUT', id, body: data }),
  deletePastry: (id) => request('pastries', { method: 'DELETE', id }),
  // Orders
  getOrders: () => request('orders'),
  createOrder: (data) => request('orders', { method: 'POST', body: data }),
  updateOrder: (id, data) => request('orders', { method: 'PUT', id, body: data }),
  deleteOrder: (id) => request('orders', { method: 'DELETE', id }),
}
=======
import { supabase } from '../lib/supabase'

async function list(table) {
  const { data, error } = await supabase.from(table).select('*').order('id', { ascending: true })
  if (error) {
    console.error(`[api] load ${table} failed:`, error.message)
    return []
  }
  return data
}

async function create(table, body) {
  const { id: _id, ...row } = body
  const { data, error } = await supabase.from(table).insert(row).select().single()
  if (error) throw error
  return data
}

async function update(table, id, body) {
  const { id: _id, ...row } = body
  const { data, error } = await supabase.from(table).update(row).eq('id', id).select().single()
  if (error) throw error
  return data
}

async function remove(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw error
  return {}
}

export const api = {
  getPastries: () => list('pastries'),
  createPastry: (data) => create('pastries', data),
  updatePastry: (id, data) => update('pastries', id, data),
  deletePastry: (id) => remove('pastries', id),
  getOrders: () => list('orders'),
  createOrder: (data) => create('orders', data),
  updateOrder: (id, data) => update('orders', id, data),
  deleteOrder: (id) => remove('orders', id),
}
>>>>>>> 4ee133f (Connect app with Supabase)
