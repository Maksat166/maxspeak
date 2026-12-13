// «Практика»: деңгей (A0/A1/A2) таңдап, 4 дағдыны бөлек жаттықтыру.
import { html, esc, normalize, shuffle } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { store } from '../core/store.js';
import { shell } from '../components/layout.js';
import { bar, ring, empty, pageHead } from '../components/widgets.js';
import { PR_LEVELS, PR_LEVEL_INFO, PR_SKILLS, AI_ROLEPLAY } from '../data/practice.js';
import { practiceLevel, setPracticeLevel, tasksFor, skillStats, levelStats, recordAnswer, logSession, isSelfCheck } from '../services/practice.js';
import { on, onInput, rerender, navigate } from '../core/ui.js';
import { askLater } from './ai-teacher.js';

const P = { uid: null, view: 'home', skill: null, items: [], i: 0, cur: null, results: [], redo: false };
const LISTEN = new Set(['listen', 'dialog', 'lfill']);

// ───────── жауапты тексеру ─────────
function initCur(ex) {
  const c = { sel: null, text: '', checked: false, ok: false, picked: [], bank: [] };
  if (ex.type === 'order') c.bank = shuffle(ex.sentence.split(' ').map((w, i) => ({ w, i })));
  return c;
}
const hasAnswer = (ex, c) => {
  if (ex.type === 'choice' || ex.type === 'listen' || ex.type === 'dialog') return c.sel !== null;
  if (ex.type === 'fill' || ex.type === 'lfill' || ex.type === 'write') return c.text.trim().length > 0;
  if (ex.type === 'order') return c.picked.length === c.bank.length;
  return true; // repeat / say: оқушы «Айттым» деп өзі белгілейді
};
function evaluate(ex, c) {
  if (ex.type === 'choice' || ex.type === 'listen' || ex.type === 'dialog')
    return { ok: c.sel === ex.answer, yours: ex.options[c.sel], correct: ex.options[ex.answer], label: ex.q || `Тыңдау: «${ex.text}»` };
  if (ex.type === 'fill' || ex.type === 'lfill') {
    const n = normalize(c.text);
    return { ok: ex.accepted.map(normalize).includes(n), yours: c.text, correct: ex.accepted[0], label: `${ex.before}___${ex.after}` };
  }
  if (ex.type === 'order') {
    const yours = c.picked.map((i) => c.bank.find((b) => b.i === i).w).join(' ');
    return { ok: normalize(yours) === normalize(ex.sentence), yours, correct: ex.sentence, label: 'Сөйлем құрау' };
  }
  if (ex.type === 'write') {
    const n = normalize(c.text);
    const ok = (ex.any && ex.any.some((p) => n.includes(p))) || (ex.must && ex.must.every((p) => n.includes(p)));
    return { ok: !!ok, yours: c.text, correct: ex.model, label: ex.prompt };
  }
  return { ok: true, yours: '', correct: ex.model || ex.text, label: ex.q || `Айт: ${ex.text}` };
}

function start(level, skill, redo = false) {
  let items = tasksFor(level, skill);
  if (redo) items = skillStats(level, skill).redo;
  P.view = items.length ? 'run' : 'home';
  P.skill = skill;
  P.redo = redo;
  P.items = items;
  P.i = 0;
  P.results = [];
  P.cur = items.length ? initCur(items[0]) : null;
}

// ───────── көріністер ─────────
function skillCard(level, key) {
  const s = PR_SKILLS[key];
  const st = skillStats(level, key);
  if (!st.total)
    return html`<div class="pr-card off"><span class="pr-ic">${icon(s.icon, 24)}</span><div><h3>${s.kk} <small>${s.label}</small></h3><p class="muted small">Бұл деңгейге тапсырма әлі қосылмаған.</p></div></div>`;
  const pct = Math.round((st.done / st.total) * 100);
  return html`<div class="pr-card">
    <button class="pr-main" data-act="pr-open" data-skill="${key}" aria-label="${s.kk}: бастау">
      <span class="pr-ic">${icon(s.icon, 26)}</span>
      <span class="pr-body"><b class="pr-name">${s.kk} <small>${s.label}</small></b><span class="muted small">${s.text}</span></span>
    </button>
    <div class="pr-meta">
      <div class="row-between"><span class="small"><b>${st.done}</b>/${st.total} тапсырма</span>
        ${st.pct !== null ? `<span class="badge ${st.pct >= 70 ? 'green' : 'amber'}">${st.pct}% дұрыс</span>` : st.self ? `<span class="badge gray">өзін-өзі белгілеу</span>` : ''}</div>
      ${bar(pct, st.done === st.total ? 'green' : 'blue')}
      ${st.last ? `<span class="muted small">Соңғы жаттығу: ${st.last}</span>` : ''}
    </div>
    <div class="pr-actions">
      <button class="btn primary sm" data-act="pr-open" data-skill="${key}">${st.done ? 'Қайта жаттығу' : 'Бастау'} ${icon('arrow', 16)}</button>
      ${st.redo.length ? `<button class="btn soft sm" data-act="pr-redo" data-skill="${key}">${icon('refresh', 15)}Қателер: ${st.redo.length}</button>` : ''}
    </div></div>`;
}

function home(level) {
  const ls = levelStats(level);
  const rp = AI_ROLEPLAY[level] || [];
  return html`${pageHead('Практика', 'Өзіңнің ағылшын тілі деңгейіңді таңда')}
    <section class="card pr-level">
      <div class="tabs big" role="tablist" aria-label="Деңгей">
        ${PR_LEVELS.map((l) => `<button class="tab ${l === level ? 'active' : ''}" role="tab" aria-selected="${l === level}" data-act="pr-level" data-l="${l}">${l}</button>`)}
      </div>
      <div class="pr-level-info"><span class="badge blue lg">Таңдалған деңгей: ${level}</span><p class="muted">${PR_LEVEL_INFO[level]}</p></div>
      <div class="pr-total"><div class="row-between"><span class="small muted">${level} бойынша орындалды</span><b class="small">${ls.done}/${ls.total}</b></div>${bar(ls.pct)}</div>
    </section>
    <section class="pr-grid">${Object.keys(PR_SKILLS).map((k) => skillCard(level, k))}</section>
    ${rp.length ? html`<section class="card">
      <div class="card-head"><h3>AI-мен рөлдік диалог</h3><span class="muted small">Speaking үшін қосымша · балл есептелмейді</span></div>
      <div class="btn-row wrap">${rp.map((r, i) => `<button class="btn ghost" data-act="pr-ai" data-i="${i}">${icon('bot', 16)}${esc(r.title)}</button>`)}</div></section>` : ''}
    <p class="muted small pr-note">Курстар жаңа тақырыпты үйретеді, Практика оны бекітуге көмектеседі. Прогресс тек нақты орындалған тапсырмалардан есептеледі.</p>`;
}

const listenBox = (text, hint) =>
  `<div class="listen-box"><button class="play-big" data-act="say" data-say="${esc(text)}" aria-label="Тыңдау">${icon('volume', 28)}</button><button class="btn ghost sm" data-act="say-slow" data-say="${esc(text)}">Баяу тыңда</button><p class="muted small">${hint}</p></div>`;

function exercise() {
  const ex = P.items[P.i];
  const c = P.cur;
  const lock = c.checked;
  let inner = '';
  if (ex.type === 'choice' || ex.type === 'listen' || ex.type === 'dialog') {
    const head =
      ex.type === 'listen'
        ? listenBox(ex.text, 'Тыңдап, дұрыс жауапты таңда')
        : ex.type === 'dialog'
          ? `${listenBox(ex.text, 'Диалогты тыңда')}<h3 class="q-text">${esc(ex.q)}</h3>`
          : `${ex.passage ? `<div class="passage">${icon('bookopen', 18)}<p>${esc(ex.passage)}</p></div>` : ''}<h3 class="q-text">${esc(ex.q)}</h3>`;
    inner = html`${head}<div class="q-opts">${ex.options.map((o, i) => {
      const cls = lock ? (i === ex.answer ? 'right' : i === c.sel ? 'wrong' : '') : c.sel === i ? 'sel' : '';
      return `<button class="q-opt ${cls}" data-act="pr-pick" data-i="${i}" ${lock ? 'disabled' : ''}><span class="q-key">${'ABCD'[i]}</span>${esc(o)}</button>`;
    })}</div>`;
  } else if (ex.type === 'fill' || ex.type === 'lfill') {
    inner = html`${ex.type === 'lfill' ? listenBox(ex.text, 'Сөйлемді тыңдап, жетіспейтін сөзді жаз') : ''}<h3 class="q-text">${ex.type === 'lfill' ? 'Естіген сөзіңді жаз' : 'Бос орынды толтыр'}</h3>
      <div class="fill-line"><span>${esc(ex.before)}</span><input class="fill-in ${lock ? (c.ok ? 'right' : 'wrong') : ''}" id="pr-fill" data-input="pr-text" data-enter="pr-check" data-keep="pr-fill" autocomplete="off" autocapitalize="off" ${lock ? 'disabled' : ''} value="${esc(c.text)}" aria-label="Жауап"><span>${esc(ex.after)}</span></div>`;
  } else if (ex.type === 'order') {
    inner = html`<h3 class="q-text">Сөздерден сөйлем құра</h3>
      <div class="order-answer ${lock ? (c.ok ? 'right' : 'wrong') : ''}">${c.picked.length ? c.picked.map((i) => `<button class="word" data-act="pr-unpick" data-i="${i}" ${lock ? 'disabled' : ''}>${esc(c.bank.find((b) => b.i === i).w)}</button>`) : '<span class="muted small">Сөздерді осында қос</span>'}</div>
      <div class="order-bank">${c.bank.map((b) => `<button class="word ${c.picked.includes(b.i) ? 'used' : ''}" data-act="pr-word" data-i="${b.i}" ${lock || c.picked.includes(b.i) ? 'disabled' : ''}>${esc(b.w)}</button>`)}</div>`;
  } else if (ex.type === 'repeat') {
    inner = html`<h3 class="q-text">Фразаны дауыстап қайтала</h3>
      <div class="speak-card"><p class="speak-en">${esc(ex.text)}</p>${ex.tr ? `<p class="muted">${esc(ex.tr)}</p>` : ''}
        <div class="btn-row"><button class="btn ghost sm" data-act="say" data-say="${esc(ex.text)}">${icon('volume', 16)}Үлгіні тыңда</button><button class="btn ghost sm" data-act="say-slow" data-say="${esc(ex.text)}">Баяу</button></div></div>
      <p class="demo-note">Алдымен тыңда, содан кейін дауыстап айт, соңында «Айттым» бас. Айтылымды бағаламаймын: өзің үлгімен салыстыр.</p>`;
  } else if (ex.type === 'say') {
    inner = html`<h3 class="q-text">Сұраққа ауызша жауап бер</h3>
      <div class="speak-card"><p class="speak-en">${esc(ex.q)}</p>${ex.tr ? `<p class="muted">${esc(ex.tr)}</p>` : ''}
        <button class="btn ghost sm" data-act="say" data-say="${esc(ex.q)}">${icon('volume', 16)}Сұрақты тыңда</button></div>
      <p class="demo-note">Жауапты дауыстап айт (толық сөйлеммен), содан кейін «Айттым» бас да, үлгі жауапты көр.</p>`;
  } else {
    inner = html`<h3 class="q-text">${esc(ex.prompt)}</h3><textarea class="write-in ${lock ? (c.ok ? 'right' : 'wrong') : ''}" id="pr-write" rows="3" data-input="pr-text" data-keep="pr-write" placeholder="Ағылшынша жаз…" ${lock ? 'disabled' : ''}>${esc(c.text)}</textarea>`;
  }

  const self = isSelfCheck(ex);
  const ev = lock ? evaluate(ex, c) : null;
  let fb = '';
  if (lock && self) {
    fb = html`<div class="feedback ok"><div class="fb-ic">${icon('check', 20)}</div><div><b>Жарайсың!</b>
      ${ex.type === 'say' ? `<p>Үлгі жауап: <b class="en-ans">${esc(ex.model)}</b></p><button class="link" data-act="say" data-say="${esc(ex.model)}">${icon('volume', 15)}Үлгіні тыңда</button>` : ''}
      <p class="muted">Дауыстап айту — ең жақсы жаттығу. Қайта-қайта қайталасаң, сөйлеу жеңілдейді.</p></div></div>`;
  } else if (lock) {
    fb = html`<div class="feedback ${c.ok ? 'ok' : 'bad'}"><div class="fb-ic">${icon(c.ok ? 'check' : 'x', 20)}</div>
      <div><b>${c.ok ? 'Дұрыс!' : 'Қате'}</b>
        ${!c.ok ? `<p>Дұрыс жауап: <b class="en-ans">${esc(ev.correct)}</b></p>` : ''}
        ${ex.why ? `<p class="muted">${esc(ex.why)}</p>` : ''}
        ${LISTEN.has(ex.type) ? `<p class="muted">${icon('headphones', 14)} Мәтін: «${esc(ex.text)}»</p>` : ''}
        ${ex.type === 'write' && c.ok ? `<p class="muted">Үлгі: ${esc(ex.model)}</p>` : ''}
        ${!c.ok ? `<button class="link" data-act="pr-ask-ai">${icon('bot', 15)}AI мұғалімнен түсіндіруді сұра</button>` : ''}</div></div>`;
  }
  const last = P.i === P.items.length - 1;
  const sk = PR_SKILLS[P.skill];
  return html`<div class="quiz-card card">
    <div class="quiz-top"><span class="muted small">Тапсырма ${P.i + 1} / ${P.items.length}</span><span class="pr-chips"><span class="badge blue">${ex.level}</span><span class="skill-tag">${icon(sk.icon, 14)}${sk.label}</span></span></div>
    ${bar(((P.i + (lock ? 1 : 0)) / P.items.length) * 100)}
    <div class="quiz-body">${inner}</div>${fb}
    <div class="quiz-actions">
      ${lock ? `<button class="btn primary lg" data-act="pr-next">${last ? 'Нәтижені көру' : 'Келесі'} ${icon('arrow', 18)}</button>`
        : `<button class="btn primary lg" id="pr-check" data-act="pr-check" ${hasAnswer(ex, c) ? '' : 'disabled'}>${self ? 'Айттым' : 'Тексеру'}</button>`}
    </div></div>`;
}

function run() {
  const sk = PR_SKILLS[P.skill];
  return html`<div class="pr-top"><button class="btn ghost sm" data-act="pr-home">${icon('back', 16)}Практика</button><span class="muted small">${P.redo ? 'Қателерді қайталау · ' : ''}${sk.kk} · ${P.items[0].level}</span></div>${exercise()}`;
}

function done() {
  const sk = PR_SKILLS[P.skill];
  const graded = P.results.filter((r) => !isSelfCheck(r.ex));
  const c = graded.filter((r) => r.ok).length;
  const wrong = graded.filter((r) => !r.ok);
  const pct = graded.length ? Math.round((c / graded.length) * 100) : 100;
  const level = P.items[0].level;
  return html`<div class="pr-top"><button class="btn ghost sm" data-act="pr-home">${icon('back', 16)}Практика</button></div>
    <div class="card result-card">
      <div class="result-top">${graded.length
        ? ring(pct, { size: 128, stroke: 12, label: `${c}/${graded.length}`, sub: 'дұрыс', tone: pct >= 70 ? 'green' : 'amber' })
        : ring(100, { size: 128, stroke: 12, label: `${P.results.length}`, sub: 'айтылды', tone: 'green' })}
        <div><h2>${!graded.length ? 'Жақсы жаттығу!' : pct >= 90 ? 'Тамаша нәтиже!' : pct >= 70 ? 'Жақсы нәтиже!' : 'Қайталап көрейік'}</h2>
          <p class="muted">${sk.kk} · ${level}${graded.length ? '' : '. Айтылымды автоматты бағаламаймын, нәтиже өзін-өзі белгілеуге негізделген.'}</p></div></div>
      ${wrong.length ? `<h4 class="lbl">Қателер талдауы</h4><div class="wrong-list">${wrong.map((r) => `<div class="wrong-item"><div class="wi-q">${esc(r.label)}</div><div class="wi-row"><span class="bad-chip">${icon('x', 13)}${esc(r.yours || '—')}</span><span class="good-chip">${icon('check', 13)}${esc(r.correct)}</span></div>${r.ex.why ? `<p class="muted small">${esc(r.ex.why)}</p>` : ''}</div>`).join('')}</div>`
        : graded.length ? `<div class="alert ok">${icon('check', 18)}<span>Барлық жауап дұрыс. Қателер жоқ!</span></div>` : ''}
      <div class="btn-row wrap">
        <button class="btn ghost" data-act="pr-retry">${icon('refresh', 16)}Қайта өту</button>
        ${wrong.length ? `<button class="btn primary" data-act="pr-redo" data-skill="${P.skill}">${icon('refresh', 16)}Қателерді қайталау</button><button class="btn soft" data-act="pr-ask-ai-all">${icon('bot', 16)}AI-мен талдау</button>` : ''}
        <button class="btn ghost" data-act="pr-home">Басқа дағды</button>
      </div></div>`;
}

export const practice = {
  name: 'practice',
  title: 'Практика',
  view() {
    const u = store.user;
    if (P.uid !== u.id) Object.assign(P, { uid: u.id, view: 'home', skill: null, items: [], results: [], cur: null });
    const level = practiceLevel(u);
    const body = P.view === 'run' ? run() : P.view === 'done' ? done() : home(level);
    return shell('practice', body, { title: 'Практика' });
  },
};

// ───────── әрекеттер ─────────
on('pr-level', (el) => {
  setPracticeLevel(el.dataset.l);
  P.view = 'home';
  rerender();
});
on('pr-open', (el) => {
  start(practiceLevel(), el.dataset.skill);
  rerender();
  window.scrollTo({ top: 0 });
});
on('pr-redo', (el) => {
  start(practiceLevel(), el.dataset.skill, true);
  rerender();
  window.scrollTo({ top: 0 });
});
on('pr-home', () => {
  P.view = 'home';
  rerender();
});
on('pr-pick', (el) => {
  P.cur.sel = +el.dataset.i;
  rerender();
});
onInput('pr-text', (el) => {
  P.cur.text = el.value;
  const b = document.getElementById('pr-check');
  if (b) b.disabled = !el.value.trim();
});
on('pr-word', (el) => {
  P.cur.picked.push(+el.dataset.i);
  rerender();
});
on('pr-unpick', (el) => {
  P.cur.picked = P.cur.picked.filter((i) => i !== +el.dataset.i);
  rerender();
});
on('pr-check', () => {
  const ex = P.items[P.i];
  if (P.view !== 'run' || P.cur.checked || !hasAnswer(ex, P.cur)) return;
  const ev = evaluate(ex, P.cur);
  P.cur.checked = true;
  P.cur.ok = ev.ok;
  P.results.push({ ex, ...ev });
  recordAnswer(ex, ev); // тек нақты жауап берілгенде ғана сақталады
  rerender();
});
on('pr-next', () => {
  if (P.i >= P.items.length - 1) {
    const graded = P.results.filter((r) => !isSelfCheck(r.ex));
    logSession(graded.filter((r) => r.ok).length, P.results.length);
    P.view = 'done';
  } else {
    P.i++;
    P.cur = initCur(P.items[P.i]);
  }
  rerender();
  window.scrollTo({ top: 0 });
});
on('pr-retry', () => {
  start(practiceLevel(), P.skill);
  rerender();
});
on('pr-ask-ai', () => {
  const r = P.results[P.results.length - 1];
  askLater(`Мына тапсырманы түсіндір: «${r.label}». Менің жауабым: ${r.yours}. Дұрысы: ${r.correct}. Деңгейім ${practiceLevel()}.`);
  navigate('/ai');
});
on('pr-ask-ai-all', () => {
  askLater('Қателерімді талда');
  navigate('/ai');
});
on('pr-ai', (el) => {
  const r = AI_ROLEPLAY[practiceLevel()][+el.dataset.i];
  askLater(r.prompt);
  navigate('/ai');
});
