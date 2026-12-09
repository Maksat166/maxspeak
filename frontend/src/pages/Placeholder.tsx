import { Link } from 'react-router-dom'
import Logo from '../components/Logo'

export default function Placeholder({ title, note }: { title: string; note: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-brand-50 px-4 text-center">
      <Logo />
      <h1 className="text-3xl font-extrabold text-ink">{title}</h1>
      <p className="text-slate-600">{note}</p>
      <Link to="/" className="rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white hover:bg-brand-700">
        ← Басты бетке
      </Link>
    </div>
  )
}