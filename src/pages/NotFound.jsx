import { Link } from 'react-router-dom'
import { Compass, Home } from 'lucide-react'
import { Button } from '../components/ui.jsx'
import { useIms } from '../context/ImsContext.jsx'

export default function NotFound() {
  const { user } = useIms()
  const home = user ? (user.role === 'admin' ? '/admin/dashboard' : '/staff/dashboard') : '/'

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 dark:bg-[#081321]">
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white text-teal-600 shadow-card dark:bg-white/[0.06] dark:text-teal-300">
          <Compass className="h-7 w-7" />
        </span>
        <p className="mt-6 font-mono text-[12px] uppercase tracking-[0.2em] text-slate-500">404</p>
        <h1 className="mt-2 text-2xl font-bold text-navy-950 dark:text-white">This page is not in the stockroom</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          The address may be mistyped, or the page has moved. Everything else is one tap away.
        </p>
        <Link to={home} className="mt-6 inline-block">
          <Button>
            <Home className="h-4 w-4" /> Go home
          </Button>
        </Link>
      </div>
    </div>
  )
}
