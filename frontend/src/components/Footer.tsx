import { Link } from 'react-router-dom'
import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-sm text-slate-500">Your Personal AI English School.</p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <div className="flex flex-col gap-2">
              <span className="font-semibold text-ink">MaxSpeak</span>
              <a href="#" className="text-slate-500 hover:text-brand-600">About</a>
              <a href="#" className="text-slate-500 hover:text-brand-600">Contact</a>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-semibold text-ink">Құжаттар</span>
              <Link to="/privacy" className="text-slate-500 hover:text-brand-600">Privacy Policy</Link>
              <Link to="/terms" className="text-slate-500 hover:text-brand-600">Terms of Service</Link>
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-semibold text-ink">Әлеуметтік желі</span>
              <a href="#" className="text-slate-500 hover:text-brand-600">Instagram</a>
              <a href="#" className="text-slate-500 hover:text-brand-600">Telegram</a>
            </div>
          </div>
        </div>

        <p className="mt-10 text-xs text-slate-400">© {new Date().getFullYear()} MaxSpeak.kz</p>
      </div>
    </footer>
  )
}