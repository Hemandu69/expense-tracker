import { lazy, Suspense } from 'react'
import type { Location } from 'react-router-dom'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { PageErrorBoundary } from '@/components/layout/PageErrorBoundary'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { Skeleton } from '@/components/ui/Skeleton'

const ExpenseDrawer = lazy(() => import('@/pages/expenses/ExpenseDrawer').then((m) => ({ default: m.ExpenseDrawer })))
const RevenueDrawer = lazy(() => import('@/pages/revenue/RevenueDrawer').then((m) => ({ default: m.RevenueDrawer })))
const RecurringDrawer = lazy(() => import('@/pages/recurring/RecurringDrawer').then((m) => ({ default: m.RecurringDrawer })))
const BudgetModal = lazy(() => import('@/pages/budgets/BudgetModal').then((m) => ({ default: m.BudgetModal })))
const SupplierModal = lazy(() => import('@/pages/suppliers/SupplierModal').then((m) => ({ default: m.SupplierModal })))
const InventoryItemModal = lazy(() => import('@/pages/inventory/InventoryItemModal').then((m) => ({ default: m.InventoryItemModal })))
const UserModal = lazy(() => import('@/pages/users/UserModal').then((m) => ({ default: m.UserModal })))

const AccountPage = lazy(() => import('@/pages/AccountPage').then((m) => ({ default: m.AccountPage })))
const AnalyticsPage = lazy(() => import('@/pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })))
const BackupPage = lazy(() => import('@/pages/BackupPage').then((m) => ({ default: m.BackupPage })))
const BudgetsPage = lazy(() => import('@/pages/BudgetsPage').then((m) => ({ default: m.BudgetsPage })))
const DashboardPage = lazy(() => import('@/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const ExportPage = lazy(() => import('@/pages/ExportPage').then((m) => ({ default: m.ExportPage })))
const ExpensesPage = lazy(() => import('@/pages/ExpensesPage').then((m) => ({ default: m.ExpensesPage })))
const InventoryPage = lazy(() => import('@/pages/InventoryPage').then((m) => ({ default: m.InventoryPage })))
const LoginPage = lazy(() => import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })))
const RecurringPage = lazy(() => import('@/pages/RecurringPage').then((m) => ({ default: m.RecurringPage })))
const RegisterPage = lazy(() => import('@/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })))
const ReportsPage = lazy(() => import('@/pages/ReportsPage').then((m) => ({ default: m.ReportsPage })))
const RevenuePage = lazy(() => import('@/pages/RevenuePage').then((m) => ({ default: m.RevenuePage })))
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const SuppliersPage = lazy(() => import('@/pages/SuppliersPage').then((m) => ({ default: m.SuppliersPage })))
const UsersPage = lazy(() => import('@/pages/UsersPage').then((m) => ({ default: m.UsersPage })))

interface LocationState {
  backgroundLocation?: Location
}

export function AppRoutes() {
  const location = useLocation()
  const state = location.state as LocationState | null
  const backgroundLocation = state?.backgroundLocation

  return (
    <>
      <Suspense fallback={<RouteFallback />}>
        <Routes location={backgroundLocation ?? location}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Page><DashboardPage /></Page>} />
              <Route path="expenses" element={<Page><ExpensesPage /></Page>} />
              <Route path="revenue" element={<Page><RevenuePage /></Page>} />
              <Route path="recurring" element={<Page><RecurringPage /></Page>} />
              <Route path="budgets" element={<Page><BudgetsPage /></Page>} />
              <Route path="suppliers" element={<Page><SuppliersPage /></Page>} />
              <Route path="inventory" element={<Page><InventoryPage /></Page>} />
              <Route path="reports" element={<Page><ReportsPage /></Page>} />
              <Route path="analytics" element={<Page><AnalyticsPage /></Page>} />
              <Route path="export" element={<Page><ExportPage /></Page>} />
              <Route path="users" element={<Page><UsersPage /></Page>} />
              <Route path="account" element={<Page><AccountPage /></Page>} />
              <Route path="settings" element={<Page><SettingsPage /></Page>} />
              <Route path="backup" element={<Page><BackupPage /></Page>} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>

      {backgroundLocation && (
        <Suspense fallback={null}>
          <Routes>
            <Route path="expenses/new" element={<ExpenseDrawer mode="create" />} />
            <Route path="expenses/:id" element={<ExpenseDrawer mode="view" />} />
            <Route path="revenue/new" element={<RevenueDrawer mode="create" />} />
            <Route path="revenue/:id" element={<RevenueDrawer mode="view" />} />
            <Route path="recurring/new" element={<RecurringDrawer mode="create" />} />
            <Route path="recurring/:id" element={<RecurringDrawer mode="view" />} />
            <Route path="budgets/new" element={<BudgetModal mode="create" />} />
            <Route path="budgets/:id" element={<BudgetModal mode="edit" />} />
            <Route path="suppliers/new" element={<SupplierModal mode="create" />} />
            <Route path="suppliers/:id" element={<SupplierModal mode="edit" />} />
            <Route path="inventory/new" element={<InventoryItemModal mode="create" />} />
            <Route path="inventory/:id" element={<InventoryItemModal mode="edit" />} />
            <Route path="users/new" element={<UserModal mode="create" />} />
            <Route path="users/:id" element={<UserModal mode="edit" />} />
          </Routes>
        </Suspense>
      )}
    </>
  )
}

function Page({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  return <PageErrorBoundary resetKey={location.pathname}>{children}</PageErrorBoundary>
}

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg p-6">
      <Skeleton className="h-10 w-10 rounded-full" />
    </div>
  )
}
