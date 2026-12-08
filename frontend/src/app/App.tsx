import { ThemeProvider } from './ThemeProvider'
import { AuthProvider } from './AuthProvider'
import { AppRouter } from './router'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ThemeProvider>
  )
}
