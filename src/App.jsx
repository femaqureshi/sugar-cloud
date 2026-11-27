import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Storefront from './pages/Storefront'
import CustomOrder from './pages/CustomOrder'
import AdminDashboard from './pages/AdminDashboard'
import Login from './pages/Login'
import MyOrders from './pages/MyOrders'

export default function App() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <Routes>
        <Route path="/" element={<Storefront />} />
        <Route path="/custom-order" element={<CustomOrder />} />
        <Route path="/my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="py-8 text-center text-sm text-espresso/50">Made with 🍓 by the Sugar Cloud team</footer>
    </div>
  )
}
