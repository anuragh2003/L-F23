import { lazy, Suspense, type ComponentType } from 'react'
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { useResponsiveDesktop } from './useResponsive'
import { useTheme } from './ThemeProvider'
import { HomeScreen, ReportFlow, AIWorking, ResultsScreen } from '../screens1'
import { DetailScreen, VerifyScreen, PickupScreen, CasesScreen, AdminScreen, AuthScreen, StateScreen } from '../screens2'
import { Sun, Moon } from 'lucide-react'

const ComponentsPage = lazy(() => import('../pages').then((module) => ({ default: module.ComponentsPage as ComponentType })))
const StyleGuidePage = lazy(() => import('../pages').then((module) => ({ default: module.StyleGuidePage as ComponentType })))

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
  const go = (route: string) => {
    const routes: Record<string, string> = {
      home: '/',
      lost: '/report/lost',
      found: '/report/found',
      working: '/case/TB-4821-QX/working',
      results: '/case/TB-4821-QX/matches',
      detail: '/case/TB-4821-QX/matches/TB-FND-4821',
      verify: '/case/TB-4821-QX/verify',
      pickup: '/case/TB-4821-QX/pickup',
      cases: '/cases',
      auth: '/login',
      success: '/success',
    }
    navigate(routes[route] ?? '/')
  }

  return (
    <>
      <a href="#main-content" className="fixed left-3 top-3 z-[100] -translate-y-20 rounded-lg bg-brand px-4 py-3 text-white focus:translate-y-0">
        Skip to content
      </a>
      <div id="main-content" role="main">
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
          <Route path="/admin" element={<AdminScreen d={desktop} />} />
          <Route path="/admin/cases/:id" element={<AdminScreen d={desktop} drawer0 />} />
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
      </div>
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
