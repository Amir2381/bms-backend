import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { NotFoundPage } from '@/components/NotFoundPage'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { PublicRoute } from '@/components/PublicRoute'
import { AdminRoute } from '@/components/AdminRoute'
import { Login } from '@/features/auth/Login'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Dashboard } from '@/features/dashboard/Dashboard'
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage'
import { AIAssistantPage } from '@/features/ai-assistant/AIAssistantPage'
import { AlertsPage } from '@/features/alerts/AlertsPage'
import { AuditLogsPage } from '@/features/audit-logs/AuditLogsPage'
import { BranchesList } from '@/features/branches/BranchesList'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { UsersList } from '@/features/users/UsersList'
import { ProductsList } from '@/features/products/ProductsList'
import { SalesList } from '@/features/sales/SalesList'
import { CustomersList } from '@/features/customers/CustomersList'
import { CategoriesList } from '@/features/categories/CategoriesList'
import { DataImportPage } from '@/features/data-import/DataImportPage'
import { useAuthStore } from '@/store/authStore'
import { Toaster } from '@/components/ui/sonner'

const PointerEventsGuard = () => {
  const location = useLocation()

  useEffect(() => {
    const clearStrayPointerEvents = () => {
      const hasOpenModal = Boolean(
        document.querySelector(
          '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]'
        )
      )
      if (!hasOpenModal && document.body.style.pointerEvents === 'none') {
        document.body.style.pointerEvents = ''
      }
    }

    clearStrayPointerEvents()
    const frameId = window.requestAnimationFrame(clearStrayPointerEvents)
    return () => window.cancelAnimationFrame(frameId)
  }, [location.pathname])

  return null
}

function App() {
  const checkAuth = useAuthStore((state) => state.checkAuth)
  const isInitialized = useAuthStore((state) => state.isInitialized)

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  if (!isInitialized) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50" dir="rtl">
        <p className="text-lg font-medium text-muted-foreground animate-pulse">در حال بارگذاری سیستم...</p>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <PointerEventsGuard />
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/ai-assistant" element={<AIAssistantPage />} />
              <Route path="/products" element={<ProductsList />} />
              <Route path="/sales" element={<SalesList />} />
              <Route path="/customers" element={<CustomersList />} />
              <Route element={<AdminRoute />}>
                <Route path="/categories" element={<CategoriesList />} />
                <Route path="/branches" element={<BranchesList />} />
                <Route path="/users" element={<UsersList />} />
                <Route path="/import" element={<DataImportPage />} />
                <Route path="/alerts" element={<AlertsPage />} />
                <Route path="/audit-logs" element={<AuditLogsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <Toaster
          position="top-center"
          richColors
          dir="rtl"
          closeButton
          duration={3500}
          visibleToasts={4}
        />
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App