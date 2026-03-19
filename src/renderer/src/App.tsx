import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { Sidebar } from './components/layout/Sidebar'
import { Dashboard } from './pages/Dashboard'
import { Products } from './pages/Products'
import { History } from './pages/History'
import { Reports } from './pages/Reports'
import { useScale } from './hooks/useScale'
import { useProductStore } from './stores/productStore'
import { useMeasurementStore } from './stores/measurementStore'
import { useAuthStore } from './stores/authStore'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAdmin } = useAuthStore()
  if (!isAdmin) return <Navigate to="/" replace />
  return <>{children}</>
}

function AppContent() {
  useScale()
  const { isAdmin } = useAuthStore()
  const { setProducts } = useProductStore()
  const { setMeasurements } = useMeasurementStore()

  useEffect(() => {
    window.api.products.list().then(setProducts)
    window.api.measurements.list().then(setMeasurements)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-[#0d0d0d]">
      {/* Sidebar sadece admin modunda görünür */}
      {isAdmin && <Sidebar />}

      <div className="flex flex-1 flex-col overflow-hidden">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <Products />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <Reports />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  )
}
