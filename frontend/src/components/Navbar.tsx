import { useState } from 'react'
import { Link } from 'react-router-dom'
import Logo from './Logo'

const links = [
  { href: '#top', label: 'Басты бет' },
  { href: '#how', label: 'Қалай жұмыс істейді?' },
  { href: '#features', label: 'Мүмкіндіктер' },
  { href: '#pricing', label: 'Бағалар' },
  { href: '#faq', label: 'FAQ' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <a href="#top" aria-label="MaxSpeak">
          <Logo />
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-slate-600 hover:text-brand-600">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link to="/login" className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
            Кіру
          </Link>
          <Link
            to="/register"
            className="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            Тіркелу
          </Link>
        </div>

        <button
          className="rounded-lg p-2 text-2xl leading-none text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Мәзір"
        >
          {open ? '✕' : '☰'}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 pb-4 md:hidden">
          <nav className="flex flex-col py-2">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex gap-3">
            <Link to="/login" className="flex-1 rounded-xl border border-slate-200 py-2.5 text-center text-sm font-semibold">
              Кіру
            </Link>
            <Link
              to="/register"
              className="flex-1 rounded-xl bg-brand-600 py-2.5 text-center text-sm font-semibold text-white"
            >
              Тіркелу
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}