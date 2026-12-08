import { LogOut, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../app/AuthProvider'
import { useResponsiveDesktop } from '../app/useResponsive'
import { Badge, Btn, Card, Logo, type Go } from '../ui'
import { Page, Shell } from '../screens1'

export default function AccountScreen({ go }: { go: Go }) {
  const { user, signOut } = useAuth()
  const desktop = useResponsiveDesktop()

  if (!user) return null

  return (
    <Shell d={desktop} tab="auth" go={go}>
      <Page d={desktop} w={720}>
        <Logo />
        <h1 className="mt-8 font-head text-3xl font-bold">Your account</h1>
        <Card className="mt-6 space-y-5 p-6 text-ink">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-soft text-brand"><UserRound aria-hidden /></span>
            <div><h2 className="font-semibold">{user.name}</h2><p className="text-sm text-muted">{user.email}</p></div>
          </div>
          <div className="flex items-center justify-between border-t border-line pt-4">
            <span className="text-sm text-muted">Account role</span>
            <Badge tone={user.role === 'admin' ? 'info' : 'success'} icon={<ShieldCheck size={14} />}>
              {user.role === 'admin' ? 'Administrator' : user.role === 'finder' ? 'Finder' : 'Owner'}
            </Badge>
          </div>
          <div className="flex flex-wrap gap-3">
            <Btn variant="secondary" onClick={() => go('cases')}>My cases</Btn>
            {user.role === 'admin' && <Btn onClick={() => go('admin')}>Open admin dashboard</Btn>}
            <Btn variant="ghost" icon={<LogOut size={18} />} onClick={() => { signOut(); go('home') }}>Log out</Btn>
          </div>
        </Card>
      </Page>
    </Shell>
  )
}
