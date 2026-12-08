import { useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Logo, cx } from './ui'
import { ComponentsPage, PrototypePage, ScreensPage, StyleGuidePage } from './pages'

const tabs = [['proto', 'Prototype'], ['screens', 'Screens'], ['components', 'Components'], ['style', 'Style guide']] as const
export default function App() {
  const [tab, setTab] = useState<(typeof tabs)[number][0]>(() => (location.hash.slice(1) as any) || 'proto')
  const [dark, setDark] = useState(false)
  const pick = (t: typeof tab) => { setTab(t); location.hash = t; scrollTo({ top: 0 }) }
  return (
    <div className="min-h-screen font-sans">
      <header className="sticky top-0 z-50 border-b border-[#CBD5E1] bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1560px] flex-wrap items-center gap-4 px-6 py-3">
          <Logo /><span className="hidden text-sm text-[#475569] lg:block">Design kit · Lost it? We’ll find the trail.</span>
          <nav aria-label="Kit sections" className="ml-auto flex gap-1">{tabs.map(([k, l]) => <button key={k} onClick={() => pick(k)} aria-current={tab === k ? 'page' : undefined} className={cx('min-h-[44px] cursor-pointer rounded-xl px-4 text-sm font-semibold', tab === k ? 'bg-[#3730A3] text-white' : 'text-[#475569] hover:bg-[#EEF2FF]')}>{l}</button>)}</nav>
          <button onClick={() => setDark(!dark)} aria-pressed={dark} className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#CBD5E1] px-4 text-sm font-semibold text-[#0F172A]">{dark ? <Sun size={18} /> : <Moon size={18} />}{dark ? 'Light' : 'Dark'} tokens</button>
        </div>
      </header>
      <div className="light min-h-[calc(100vh-70px)]">
        <main className="mx-auto max-w-[1560px] px-6 py-10">
          {tab === 'proto' && <PrototypePage />}
          {tab === 'screens' && <ScreensPage />}
          {tab === 'components' && <div className={cx(dark ? 'dark rounded-3xl bg-bg p-6 text-ink' : '')}><ComponentsPage /></div>}
          {tab === 'style' && <div className={cx(dark ? 'dark rounded-3xl bg-bg p-6 text-ink' : '')}><StyleGuidePage /></div>}
        </main>
      </div>
    </div>
  )
}
