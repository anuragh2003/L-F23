import { lazy, Suspense, type ComponentType } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { useResponsiveDesktop } from './useResponsive'
import { useTheme } from './ThemeProvider'
import { useAuth } from './AuthProvider'
import { getLocalReport, latestLocalReport, localMatches } from './mockStore'
import { HomeScreen, ReportFlow, AIWorking, ResultsScreen } from '../screens1'
import { DetailScreen, VerifyScreen, PickupScreen, CasesScreen, AdminScreen, AuthScreen, StateScreen } from '../screens2'
import { Sun, Moon } from 'lucide-react'

const ComponentsPage = lazy(() => import('../pages').then((module) => ({ default: module.ComponentsPage as ComponentType })))
const StyleGuidePage = lazy(() => import('../pages').then((module) => ({ default: module.StyleGuidePage as ComponentType })))
const AccountScreen = lazy(() => import('../pages/AccountScreen'))

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const Icon = theme === 'dark' ? Sun : Moon
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
      aria-pressed={theme === 'dark'}
      className="fixed bottom-20 right-4 z-[60] flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-card lg:bottom-5"
    >
      <Icon size={20} aria-hidden />
    </button>
  )
}

function ScreenRouter() {
  const desktop = useResponsiveDesktop()
  const navigate = useNavigate()
  const { user } = useAuth()
  const go = (destination: string) => {
    const [route, requestedReportId] = destination.split(':', 2)
    const reportId = requestedReportId ?? latestLocalReport('lost')?.id ?? 'TB-4821-QX'
    const firstMatchId = getLocalReport(reportId)
      ? localMatches(reportId)[0]?.report.id ?? 'TB-FND-4821'
      : 'TB-FND-4821'
    const routes: Record<string, string> = {
      home: '/',
      lost: '/report/lost',
      found: '/report/found',
      working: `/case/${reportId}/working`,
      results: `/case/${reportId}/matches`,
      detail: `/case/${reportId}/matches/${firstMatchId}`,
      verify: '/case/TB-4821-QX/verify',
      pickup: '/case/TB-4821-QX/pickup',
      cases: '/cases',
      auth: user ? '/account' : '/login',
      account: '/account',
      success: '/success',
      admin: '/admin',
    }
    navigate(routes[route] ?? '/')
  }

  return (
    <>
      <a href="#main-content" className="fixed left-3 top-3 z-[100] -translate-y-20 rounded-lg bg-brand px-4 py-3 text-white focus:translate-y-0">
        Skip to content
      </a>
        <Routes>
          <Route path="/" element={<HomeScreen d={desktop} go={go} />} />
          <Route path="/report/lost" element={<ReportFlow d={desktop} kind="lost" go={go} />} />
          <Route path="/report/found" element={<ReportFlow d={desktop} kind="found" go={go} />} />
          <Route path="/case/:id/working" element={<AIWorking d={desktop} live go={go} />} />
          <Route path="/case/:id/matches" element={<ResultsScreen d={desktop} go={go} />} />
          <Route path="/case/:id/matches/:matchId" element={<DetailScreen d={desktop} go={go} />} />
          <Route path="/case/:id/verify" element={<VerifyScreen d={desktop} go={go} />} />
          <Route path="/case/:id/pickup" element={<PickupScreen d={desktop} go={go} />} />
          <Route path="/cases" element={<CasesScreen d={desktop} go={go} />} />
          <Route path="/login" element={<AuthScreen d={desktop} go={go} />} />
          <Route path="/account" element={user
            ? <Suspense fallback={<p className="p-8 text-center text-muted">Loading account…</p>}><AccountScreen go={go} /></Suspense>
            : <Navigate to="/login" replace />} />
          <Route path="/admin" element={user?.role === 'admin' ? <AdminScreen d={desktop} /> : <Navigate to="/account" replace />} />
          <Route path="/admin/cases/:id" element={user?.role === 'admin' ? <AdminScreen d={desktop} drawer0 /> : <Navigate to="/account" replace />} />
          <Route path="/success" element={<StateScreen d={desktop} kind="success" go={go} />} />
          {import.meta.env.DEV && (
            <Route path="/dev/design-kit" element={
              <Suspense fallback={<p className="p-8 text-center text-muted">Loading design kit…</p>}>
                <div className="mx-auto max-w-[1560px] p-6">
                  <ComponentsPage />
                  <StyleGuidePage />
                </div>
              </Suspense>
            } />
          )}
          <Route path="*" element={<StateScreen d={desktop} kind="error" go={go} />} />
        </Routes>
      <ThemeToggle />
    </>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <ScreenRouter />
    </BrowserRouter>
  )
}
