import { Link } from 'react-router-dom'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'

const steps = [
  { n: '1', title: 'Discover Your Level', text: 'AI деңгейіңді анықтайды. Ағылшынды мүлде білмесең, A0 деңгейінен бастайсың.' },
  { n: '2', title: 'Get Your Personal Plan', text: 'Мақсатың мен бос уақытыңа қарай жеке оқу жоспары құрылады.' },
  { n: '3', title: 'Learn with AI', text: 'Күн сайын сабақ, жаттығу және AI мұғаліммен практика.' },
]

const skills = [
  { icon: '📖', title: 'Reading', text: 'Қысқа мәтіндерді оқып, мағынасын түсінесің.', soon: false },
  { icon: '✍️', title: 'Writing', text: 'Ағылшынша жазасың, AI қатеңді түсіндіріп түзетеді.', soon: false },
  { icon: '🎧', title: 'Listening', text: 'Ағылшын тіліндегі аудионы түсінуді үйренесің.', soon: true },
  { icon: '🗣️', title: 'Speaking', text: 'AI мұғаліммен сөйлесіп, айтылымды жаттықтырасың.', soon: true },
]

const abilities = [
  'Тақырыптарды қарапайым қазақ тілінде түсіндіреді',
  'Сұрақтарыңа жауап береді',
  'Қателеріңді түзетеді',
  'Жаттығулар береді',
  'Ағылшынша диалог жүргізеді',
  'Деңгейіңе бейімделеді',
]

const week = [
  { day: 'Дс', tasks: ['Words', 'Grammar'] },
  { day: 'Сс', tasks: ['Reading', 'AI Chat'] },
  { day: 'Ср', tasks: ['Words', 'Writing'] },
  { day: 'Бс', tasks: ['Grammar', 'AI Chat'] },
  { day: 'Жм', tasks: ['Reading', 'Quiz'] },
  { day: 'Сб', tasks: ['Review'] },
  { day: 'Жк', tasks: [] as string[] },
]

const bars = [
  { label: 'Vocabulary', value: 70 },
  { label: 'Grammar', value: 55 },
  { label: 'Reading', value: 40 },
  { label: 'Writing', value: 30 },
]

const todayTasks = [
  { title: 'Learn 10 new words', time: '10 мин', done: true },
  { title: 'Grammar: verb "to be"', time: '10 мин', done: true },
  { title: 'Talk with AI Teacher', time: '10 мин', done: false },
]

const faq = [
  {
    q: 'MaxSpeak кімдерге арналған?',
    a: 'Ағылшын тілін нөлден бастағысы келетін оқушыларға, студенттерге және ересектерге арналған. Түсіндірулер қазақ тілінде беріледі.',
  },
  {
    q: 'Ағылшын тілін мүлдем білмесем бола ма?',
    a: 'Иә. Сен A0 деңгейінен бастайсың, бастапқы тест міндетті емес.',
  },
  {
    q: 'AI мұғалім қалай жұмыс істейді?',
    a: 'Ол деңгейіңді ескеріп түсіндіреді, жаттығу береді және қателеріңді түзетеді. AI кейде қателесуі мүмкін, сондықтан негізгі сабақтар алдын ала дайындалған бағдарлама бойынша жүреді.',
  },
  {
    q: 'Оқу жоспарын өзгертуге бола ма?',
    a: 'Иә. Оқу күндері мен күніне бөлетін уақытты баптаулардан өзгерте аласың.',
  },
  {
    q: 'Күніне қанша уақыт оқу керек?',
    a: '15 минуттан бастауға болады. Ең бастысы, үзбей күнде оқу.',
  },
]

export default function Landing() {
  return (
    <div id="top" className="min-h-screen bg-white">
      <Navbar />

      {/* HERO */}
      <section className="bg-linear-to-b from-brand-50 to-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
              🤖 Your Personal AI English School
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
              Learn English from Zero with Your Personal <span className="text-brand-600">AI Teacher.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              Ағылшын тілін нөлден баста. AI мұғалімің саған жеке оқу жоспарын құрады, күн сайын сабақ береді және
              прогресіңді бақылайды.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white shadow-lg shadow-brand-600/20 hover:bg-brand-700"
              >
                Start Learning Free
              </Link>
              <a
                href="#how"
                className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-semibold text-slate-700 hover:border-brand-500 hover:text-brand-600"
              >
                How It Works
              </a>
            </div>
          </div>

          <div>
            <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Good morning!</p>
                  <p className="text-lg font-bold">Your English journey continues</p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700">🔥 5 күн</span>
              </div>

              <div className="mt-5">
                <div className="flex justify-between text-xs font-medium text-slate-500">
                  <span>A0 → A1</span>
                  <span>35%</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-slate-100">
                  <div className="h-2 w-[35%] rounded-full bg-brand-600" />
                </div>
              </div>

              <ul className="mt-5 space-y-3">
                {todayTasks.map((t) => (
                  <li key={t.title} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        t.done ? 'bg-green-500 text-white' : 'border-2 border-slate-200 text-transparent'
                      }`}
                    >
                      ✓
                    </span>
                    <span className="flex-1 text-sm font-medium">{t.title}</span>
                    <span className="text-xs text-slate-400">{t.time}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 rounded-2xl bg-brand-50 p-4 text-sm text-slate-700">
                <b className="text-brand-700">AI Teacher:</b> Hello! Today we learn how to introduce yourself. Are you ready?
              </div>
            </div>
            <p className="mt-2 text-center text-xs text-slate-400">Интерфейс мысалы</p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-extrabold">How It Works</h2>
        <p className="mt-2 text-center text-slate-600">Үш қарапайым қадам</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 font-bold text-white">
                {s.n}
              </div>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOUR SKILLS */}
      <section id="features" className="bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-extrabold">Four Skills</h2>
          <p className="mt-2 text-center text-slate-600">Тілдің төрт негізгі дағдысы</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {skills.map((s) => (
              <div key={s.title} className="relative rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                {s.soon && (
                  <span className="absolute right-4 top-4 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                    Жақында
                  </span>
                )}
                <div className="text-3xl">{s.icon}</div>
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI TEACHER */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold">
              Meet Your Personal <span className="text-brand-600">AI Teacher</span>
            </h2>
            <ul className="mt-6 space-y-3">
              {abilities.map((a) => (
                <li key={a} className="flex items-start gap-3 text-slate-700">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                    ✓
                  </span>
                  {a}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="flex flex-col gap-3 text-sm">
              <div className="self-end rounded-2xl rounded-br-sm bg-brand-600 px-4 py-2.5 text-white">
                What is the difference between have and has?
              </div>
              <div className="max-w-[90%] self-start rounded-2xl rounded-bl-sm bg-brand-50 px-4 py-2.5 text-slate-700">
                Жақсы сұрақ! 🙂 I <b>have</b>, you <b>have</b>, he/she <b>has</b>. Енді өзің көр: She ___ a cat.
              </div>
              <div className="self-end rounded-2xl rounded-br-sm bg-brand-600 px-4 py-2.5 text-white">She has a cat.</div>
              <div className="max-w-[90%] self-start rounded-2xl rounded-bl-sm bg-brand-50 px-4 py-2.5 text-slate-700">
                Perfect! ✅ Келесі: He ___ a book.
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-slate-400">Диалог мысалы</p>
          </div>
        </div>
      </section>

      {/* PERSONAL PLAN */}
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-extrabold">Your Personal Learning Plan</h2>
          <p className="mt-2 text-center text-slate-600">Жоспар сенің мақсатың мен бос уақытыңа қарай құрылады</p>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-7">
            {week.map((d) => (
              <div key={d.day} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                <p className="text-sm font-bold text-brand-600">{d.day}</p>
                <div className="mt-3 space-y-2">
                  {d.tasks.length === 0 && <p className="text-xs text-slate-400">Демалыс</p>}
                  {d.tasks.map((t) => (
                    <div key={t} className="rounded-lg bg-brand-50 px-2 py-1.5 text-xs font-medium text-slate-700">
                      {t}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-xs text-slate-400">Жоспар мысалы</p>
        </div>
      </section>

      {/* PROGRESS */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold">
              Track Your <span className="text-brand-600">Progress</span>
            </h2>
            <p className="mt-4 text-slate-600">
              Әр сабақтан кейін нәтижең сақталады. Қай тақырыпты жақсы білетініңді және неге көбірек көңіл бөлу керегін
              көресің.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xl">
            <div className="space-y-4">
              {bars.map((b) => (
                <div key={b.label}>
                  <div className="flex justify-between text-sm font-medium">
                    <span>{b.label}</span>
                    <span className="text-slate-400">{b.value}%</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-slate-100">
                    <div className="h-2.5 rounded-full bg-brand-600" style={{ width: `${b.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-center text-xs text-slate-400">Көрсеткіштер мысалы</p>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="bg-slate-50 py-16">
        <div className="mx-auto max-w-4xl px-4">
          <h2 className="text-center text-3xl font-extrabold">Pricing</h2>
          <p className="mt-2 text-center text-slate-600">Бағалар жақында жарияланады</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
              <h3 className="text-xl font-bold">Free</h3>
              <p className="mt-1 text-slate-500">Бастау үшін</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li>✓ Негізгі сабақтар (A0)</li>
                <li>✓ AI мұғалім (күндік шекпен)</li>
                <li>✓ Прогресті бақылау</li>
              </ul>
              <Link
                to="/register"
                className="mt-8 block rounded-xl bg-brand-600 py-3 text-center font-semibold text-white hover:bg-brand-700"
              >
                Тегін бастау
              </Link>
            </div>
            <div className="rounded-3xl border-2 border-brand-500 bg-white p-8 shadow-sm">
              <h3 className="text-xl font-bold">Premium</h3>
              <p className="mt-1 text-slate-500">Жақында</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li>✓ AI мұғаліммен кеңейтілген жұмыс</li>
                <li>✓ Көбірек деңгейлер мен сабақтар</li>
                <li>✓ Қосымша мүмкіндіктер</li>
              </ul>
              <button
                disabled
                className="mt-8 block w-full cursor-not-allowed rounded-xl bg-slate-100 py-3 text-center font-semibold text-slate-400"
              >
                Жақында
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-16">
        <h2 className="text-center text-3xl font-extrabold">FAQ</h2>
        <div className="mt-10 space-y-3">
          {faq.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                {f.q}
                <span className="text-xl text-brand-600 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 pb-20">
        <div className="mx-auto max-w-4xl rounded-3xl bg-brand-600 px-6 py-12 text-center text-white">
          <h2 className="text-3xl font-extrabold">Ready to start?</h2>
          <p className="mt-2 text-brand-100">Тіркел де, бүгін алғашқы сабағыңды өт.</p>
          <Link
            to="/register"
            className="mt-6 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-brand-700 hover:bg-brand-50"
          >
            Start Learning Free
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}