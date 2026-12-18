import { html, esc, KK_DAYS_SHORT, fmtDate, weekdayIdx, shuffle } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { on, navigate, rerender, toast } from '../core/ui.js';
import { store } from '../core/store.js';
import { GOALS, TIMES } from '../services/models.js';
import { generatePlan, studyDaysFromCount, TASK_TYPES } from '../services/plan-core.js';
import { logoFull } from '../components/widgets.js';
import { estimate, SESSIONS, MIN_STD, MIN_FAST } from '../services/goalplan.js';

const ob = { target: 'A2', months: 0, step: 0, level: 'A0', goal: 'travel', minutes: 20, days: [0, 1, 2, 3, 4], time: 'evening', focus: 'balanced', placement: null, plan: [], timer: null };

// mini placement test (shown only when the student chooses "determine my level")
const PLACEMENT = [
  { q: 'Hello! My name ___ Aida.', o: ['am', 'is', 'are'], a: 1 },
  { q: 'Таңертең сәлемдесу: «___ morning!»', o: ['Good', 'Well', 'Nice'], a: 0 },
  { q: 'She ___ a brother.', o: ['have', 'has', 'haves'], a: 1 },
  { q: 'There ___ three books on the table.', o: ['is', 'are', 'be'], a: 1 },
  { q: 'He ___ to work every day.', o: ['go', 'goes', 'going'], a: 1 },
];

const STEPS = ['Деңгей', 'Мақсат', 'Уақыт', 'AI жоспар', 'Бекіту'];

function init() {
  const p = store.user.profile;
  Object.assign(ob, { target: p.target || 'A2', months: p.months || 0, step: 0, level: p.level || 'A0', goal: p.goal || 'travel', minutes: p.minutes || 20, days: [...(p.studyDays || [0, 1, 2, 3, 4])], time: p.time || 'evening', focus: p.focus || 'balanced', placement: null, plan: [] });
  clearTimeout(ob.timer);
}
let inited = false;

const optCard = (act, val, cur, ic, title, text) => html`<button class="opt ${cur === val ? 'sel' : ''}" data-act="${act}" data-v="${val}" aria-pressed="${cur === val}">
  <span class="opt-ic">${icon(ic, 22)}</span><span class="opt-t"><b>${title}</b><small>${text}</small></span><span class="opt-check">${icon('check', 16)}</span></button>`;

const goalOf = () => ({ from: ob.level, to: ob.target < ob.level ? ob.level : ob.target, months: ob.months, minutes: ob.minutes, days: ob.days.length || 1 });
function verdictCard() {
  const g = goalOf();
  const e = estimate(g);
  const tone = e.verdict === 'ok' ? 'green' : e.verdict === 'tight' ? 'amber' : 'red';
  const fixes = [];
  if (e.verdict === 'no') {
    if (e.minNeeded <= 120) fixes.push(`<button class="btn soft sm" data-act="ob-fix-min" data-v="${Math.max(15, e.minNeeded)}">Күніне ${Math.max(15, e.minNeeded)} мин</button>`);
    fixes.push(`<button class="btn soft sm" data-act="ob-fix-months" data-v="${Math.ceil(e.monthsFast)}">Мерзімді ${Math.ceil(e.monthsFast)} айға ұзарту</button>`);
  }
  const real = g.to === 'A2' && g.from === 'A0';
  return `<div class="goal-card ${tone}"><b>${g.from} → ${g.to}: ${e.sessions} сабақ</b>
    <p>${esc(e.text)}</p>
    <p class="small">Стандарт: ≈ ${e.stdHours} сағ (${MIN_STD} мин/сабақ) · Қарқынды: ≈ ${e.fastHours} сағ (${MIN_FAST} мин/сабақ).${e.mode === 'intensive' ? ' <b>Қарқынды режим:</b> Speaking 100% сақталады, қосымша практика −50%, қайталау 3 минуттық тест.' : ''}</p>
    ${real ? '<p class="small muted">Адал ескерту: A0-ден A2-ге жету — әдетте жүздеген сағаттық жұмыс. Сабақтан тыс күнделікті Practice, AI сөйлесу және тыңдау қосылса ғана нәтиже реалды. Мерзім кепілдік емес, ал «A2» — MaxSpeak-тің ішкі бағалауы (ресми сертификат емес).</p>' : ''}
    ${fixes.length ? `<div class="btn-row">${fixes.join('')}</div>` : ''}</div>`;
}

function stepBody() {
  if (ob.placement) {
    const pl = ob.placement;
    if (pl.done) {
      return html`<div class="ob-body center"><div class="result-ic">${icon('award', 30)}</div>
        <h2>Нәтиже: ${pl.score}/${PLACEMENT.length}</h2><p class="muted">Саған <b>${ob.level}</b> деңгейінен бастауды ұсынамыз.</p>
        <div class="ob-actions"><button class="btn primary lg" data-act="ob-placement-ok">Жалғастыру ${icon('arrow', 18)}</button></div></div>`;
    }
    const q = PLACEMENT[pl.i];
    return html`<div class="ob-body"><div class="muted small">Деңгей тесті · ${pl.i + 1}/${PLACEMENT.length}</div>
      <div class="bar"><i style="width:${(pl.i / PLACEMENT.length) * 100}%"></i></div>
      <h2 class="q">${esc(q.q)}</h2>
      <div class="opts-col">${q.o.map((o, i) => `<button class="opt sm" data-act="ob-pl-pick" data-i="${i}"><span class="opt-t"><b>${esc(o)}</b></span></button>`)}</div>
      <div class="ob-actions"><button class="btn ghost" data-act="ob-placement-cancel">Бас тарту</button></div></div>`;
  }
  if (ob.step === 0)
    return html`<div class="ob-body"><h2>Ағылшын тіліндегі деңгейің қандай?</h2><p class="muted">Таңдауды кейін профильден өзгерте аласың.</p>
      <div class="opts-col">
        ${optCard('ob-level', 'A0', ob.level, 'sparkles', 'A0 — Нөлден бастаймын', 'Алфавит, сәлемдесу және алғашқы сөздер')}
        ${optCard('ob-level', 'A1', ob.level, 'layers', 'A1 — Аздап білемін', 'Қарапайым сөйлемдер мен негізгі грамматика')}
        ${optCard('ob-level', 'A2', ob.level, 'award', 'A2 — Жақсы білемін', 'Өткен шақ, болашақ, салыстыру: A2 қайталау және толықтыру')}
      </div>
      <button class="btn soft block" data-act="ob-placement-start">${icon('target', 18)}Деңгейімді 5 сұрақпен анықтау</button></div>`;
  if (ob.step === 1)
    return html`<div class="ob-body"><h2>Ағылшын тілін не үшін үйренесің?</h2><p class="muted">AI жоспарды мақсатыңа сай құрады.</p>
      <div class="opts-grid">${Object.entries(GOALS).map(([k, g]) => optCard('ob-goal', k, ob.goal, g.icon, g.label, g.text))}</div></div>`;
  if (ob.step === 2)
    return html`<div class="ob-body"><h2>Күніне қанша уақыт бөле аласың?</h2><p class="muted">Шынайы уақытты таңда — тұрақтылық маңызды.</p>
      <h4 class="lbl">Мақсатты деңгей</h4><div class="chips">${['A1', 'A2'].filter((t) => t >= ob.level).map((t) => `<button class="chip-btn ${ob.target === t ? 'sel' : ''}" data-act="ob-target" data-v="${t}">${t} деңгейіне жету</button>`)}</div>
      <h4 class="lbl">Қанша уақытта жеткің келеді?</h4><div class="chips">${[[0, 'Мерзімсіз'], [1, '1 ай'], [2, '2 ай'], [3, '3 ай'], [4, '4 ай'], [6, '6 ай'], [9, '9 ай']].map(([n, t]) => `<button class="chip-btn ${ob.months === n ? 'sel' : ''}" data-act="ob-months" data-v="${n}">${t}</button>`)}</div>
      <h4 class="lbl">Күніне</h4><div class="chips">${[15, 30, 45, 60, 90, 120].map((m) => `<button class="chip-btn ${ob.minutes === m ? 'sel' : ''}" data-act="ob-min" data-v="${m}">${m} мин</button>`)}</div>
      <h4 class="lbl">Аптасына</h4><div class="chips">${[3, 5, 7].map((n) => `<button class="chip-btn ${ob.days.length === n ? 'sel' : ''}" data-act="ob-days" data-v="${n}">${n} күн</button>`)}</div>
      <div class="daypick">${KK_DAYS_SHORT.map((d, i) => `<button class="day-btn ${ob.days.includes(i) ? 'sel' : ''}" data-act="ob-day" data-v="${i}" aria-pressed="${ob.days.includes(i)}">${d}</button>`)}</div>
      <h4 class="lbl">Қай уақытта оқығаның ыңғайлы?</h4><div class="chips">${Object.entries(TIMES).map(([k, v]) => `<button class="chip-btn ${ob.time === k ? 'sel' : ''}" data-act="ob-time" data-v="${k}">${v}</button>`)}</div>
      ${verdictCard()}</div>`;
  if (ob.step === 3)
    return html`<div class="ob-body center"><div class="ai-orb">${icon('bot', 34)}</div><h2>AI жоспарыңды құрып жатыр…</h2>
      <ul class="gen-list"><li class="g1">${icon('check', 16)}Деңгейің: <b>${ob.level}</b></li><li class="g2">${icon('check', 16)}Мақсатың: <b>${GOALS[ob.goal].label}</b></li><li class="g3">${icon('check', 16)}Күніне <b>${ob.minutes} мин</b>, аптасына <b>${ob.days.length} күн</b></li><li class="g4">${icon('check', 16)}Сабақтар мен тапсырмалар таңдалуда</li></ul></div>`;
  // step 4: review plan
  const days = {};
  ob.plan.forEach((t) => (days[t.date] ||= []).push(t));
  const first = Object.entries(days).slice(0, 5);
  return html`<div class="ob-body"><h2>Саған арнап құрылған жоспар</h2>
    <p class="muted">${ob.level} деңгейі · ${GOALS[ob.goal].label} · ${goalOf().to} мақсаты · ${ob.months ? ob.months + ' ай' : 'мерзімсіз'} · күніне ${ob.minutes} мин · аптасына ${ob.days.length} күн. Қарап шық, қаласаң өзгерт.</p>
    <div class="plan-prev">${first.map(([d, ts]) => `<div class="pp-day"><div class="pp-date"><b>${KK_DAYS_SHORT[weekdayIdx(d)]}</b><span>${fmtDate(d)}</span></div>
      <div class="pp-tasks">${ts.map((t) => `<div class="pp-t ${TASK_TYPES[t.type].tone}">${icon(TASK_TYPES[t.type].icon, 14)}<span>${esc(t.title)}</span><em>${t.minutes} мин</em></div>`)}</div></div>`)}</div>
    <div class="ai-note">${icon('bot', 18)}<p><b>AI:</b> Бұл жоспар — бастапқы нұсқа. Прогресіңе қарай оны өзгертіп отырамын. Келісесің бе?</p></div></div>`;
}

export const onboarding = {
  name: 'onboarding',
  title: 'Бастапқы баптау',
  view() {
    const u = store.user;
    if (!inited || ob.uid !== u.id) {
      init();
      ob.uid = u.id;
      inited = true;
    }
    const busy = ob.step === 3 && !ob.placement;
    return html`<div class="ob">
      <header class="ob-head"><a class="brand" href="#/" aria-label="MaxSpeak"><img src="${logoFull}" alt="MaxSpeak"></a><span class="muted small">${esc(u.name)}</span></header>
      <div class="ob-card">
        <ol class="ob-steps" aria-label="Қадамдар">${STEPS.map((s, i) => `<li class="${i === ob.step ? 'cur' : i < ob.step ? 'done' : ''}"><span>${i < ob.step ? icon('check', 14) : i + 1}</span><em>${s}</em></li>`)}</ol>
        ${stepBody()}
        ${!ob.placement && !busy ? `<div class="ob-nav">
          ${ob.step > 0 ? `<button class="btn ghost" data-act="ob-back">${icon('back', 18)}Артқа</button>` : '<span></span>'}
          ${ob.step < 4 ? `<button class="btn primary" data-act="ob-next" ${ob.step === 2 && !ob.days.length ? 'disabled' : ''}>Келесі ${icon('arrow', 18)}</button>`
            : `<div class="btn-row"><button class="btn ghost" data-act="ob-edit">${icon('edit', 16)}Өзгерту</button><button class="btn primary" data-act="ob-confirm">${icon('check', 18)}Бекіту және бастау</button></div>`}
        </div>` : ''}
      </div></div>`;
  },
  mount() {
    if (ob.step === 3 && !ob.placement && !ob.timer) {
      ob.timer = setTimeout(() => {
        ob.timer = null;
        if (location.hash.startsWith('#/onboarding') && ob.step === 3) {
          ob.plan = generatePlan({ minutes: ob.minutes, studyDays: ob.days, level: ob.level, focus: ob.focus, target: goalOf().to, mode: estimate(goalOf()).mode });
          ob.step = 4;
          rerender();
        }
      }, 2600);
    }
  },
};

on('ob-level', (el) => ((ob.level = el.dataset.v), rerender()));
on('ob-goal', (el) => ((ob.goal = el.dataset.v), rerender()));
on('ob-min', (el) => ((ob.minutes = +el.dataset.v), rerender()));
on('ob-days', (el) => ((ob.days = studyDaysFromCount(+el.dataset.v)), rerender()));
on('ob-day', (el) => {
  const i = +el.dataset.v;
  ob.days = ob.days.includes(i) ? ob.days.filter((x) => x !== i) : [...ob.days, i].sort();
  rerender();
});
on('ob-target', (el) => ((ob.target = el.dataset.v), rerender()));
on('ob-months', (el) => ((ob.months = +el.dataset.v), rerender()));
on('ob-fix-min', (el) => ((ob.minutes = Math.min(120, +el.dataset.v)), rerender()));
on('ob-fix-months', (el) => ((ob.months = +el.dataset.v), rerender()));
on('ob-time', (el) => ((ob.time = el.dataset.v), rerender()));
on('ob-next', () => {
  ob.step = Math.min(4, ob.step + 1);
  rerender();
});
on('ob-back', () => {
  clearTimeout(ob.timer);
  ob.timer = null;
  ob.step = Math.max(0, ob.step - 1 === 3 ? 2 : ob.step - 1);
  rerender();
});
on('ob-edit', () => {
  ob.step = 2;
  rerender();
});
on('ob-placement-start', () => {
  ob.placement = { i: 0, score: 0, done: false };
  rerender();
});
on('ob-placement-cancel', () => {
  ob.placement = null;
  rerender();
});
on('ob-pl-pick', (el) => {
  const pl = ob.placement;
  if (+el.dataset.i === PLACEMENT[pl.i].a) pl.score++;
  pl.i++;
  if (pl.i >= PLACEMENT.length) {
    pl.done = true;
    pl.i = PLACEMENT.length - 1;
    ob.level = pl.score >= 4 ? 'A1' : 'A0';
  }
  rerender();
});
on('ob-placement-ok', () => {
  ob.placement = null;
  rerender();
});
on('ob-confirm', () => {
  const plan = ob.plan;
  store.commit((u) => {
    const g = goalOf();
    u.profile = { ...u.profile, level: ob.level, goal: ob.goal, minutes: ob.minutes, studyDays: ob.days, time: ob.time, focus: ob.focus, target: g.to, months: ob.months, mode: estimate(g).mode, goalSince: u.profile.goalSince || new Date().toISOString().slice(0, 10), onboarded: true };
    const t = new Date().toISOString().slice(0, 10);
    const keep = (u.plan?.tasks || []).filter((x) => x.date < t || x.done || !x.auto);
    u.plan = { tasks: [...keep, ...plan], confirmed: true };
  }, { silent: true });
  inited = false;
  toast('Жоспар бекітілді. Сәттілік!');
  navigate('/dashboard');
});
