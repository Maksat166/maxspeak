import { html, esc, md, normalize, shuffle, say as speak } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { store } from '../core/store.js';
import { shell } from '../components/layout.js';
import { ring, bar, badge, skillTag, empty } from '../components/widgets.js';
import { LESSONS, MODULES, lessonById, lessonIndex, SKILLS } from '../data/curriculum.js';
import { completeLesson, uncompleteLesson, saveQuiz, setFlag } from '../services/progress.js';
import { on, onInput, navigate, rerender, toast } from '../core/ui.js';
import { askLater } from './ai-teacher.js';

const L = { id: null, tab: 'video', playing: false, quiz: null };
const ALL_TABS = [
  ['video', 'Видео', 'play'],
  ['theory', 'Теория', 'bookopen'],
  ['vocab', 'Сөздік', 'list'],
  ['practice', 'Жаттығу', 'target'],
];
let TABS = ALL_TABS;

// ---------- quiz engine ----------
function initCur(ex) {
  const c = { sel: null, text: '', checked: false, ok: false, speak: 'idle', score: 0, picked: [], bank: [] };
  if (ex.type === 'order') c.bank = shuffle(ex.sentence.split(' ').map((w, i) => ({ w, i })));
  return c;
}
function startQuiz(l) {
  L.quiz = { i: 0, items: l.exercises, cur: initCur(l.exercises[0]), results: [], done: false, started: true };
}
const hasAnswer = (ex, c) =>
  ex.type === 'choice' || ex.type === 'listen' ? c.sel !== null : ex.type === 'fill' || ex.type === 'write' ? c.text.trim().length > 0 : ex.type === 'order' ? c.picked.length === c.bank.length : ex.type === 'speak' ? c.speak === 'done' : false;

function evaluate(ex, c) {
  if (ex.type === 'choice' || ex.type === 'listen')
    return { ok: c.sel === ex.answer, yours: ex.options[c.sel], correct: ex.options[ex.answer], label: ex.q || `Тыңдау: «${ex.text}»` };
  if (ex.type === 'fill') {
    const n = normalize(c.text);
    return { ok: ex.accepted.map(normalize).includes(n), yours: c.text, correct: ex.accepted[0], label: `${ex.before}___${ex.after}` };
  }
  if (ex.type === 'order') {
    const yours = c.picked.map((i) => c.bank.find((b) => b.i === i).w).join(' ');
    return { ok: normalize(yours) === normalize(ex.sentence), yours, correct: ex.sentence, label: 'Сөйлем құрау' };
  }
  if (ex.type === 'speak') return { ok: true, yours: 'Айттым', correct: ex.text, label: `Айт: ${ex.text}` };
  const n = normalize(c.text);
  const ok = (ex.accepted && ex.accepted.map(normalize).includes(n)) || (ex.any && ex.any.some((p) => n.includes(p))) || (ex.must && ex.must.every((p) => n.includes(p)));
  return { ok: !!ok, yours: c.text, correct: ex.model, label: ex.prompt };
}

function exercise(q) {
  const ex = q.items[q.i];
  const c = q.cur;
  const lock = c.checked;
  let inner = '';
  if (ex.type === 'choice' || ex.type === 'listen') {
    const head =
      ex.type === 'listen'
        ? `<div class="listen-box"><button class="play-big" data-act="say" data-say="${esc(ex.text)}" aria-label="Тыңдау">${icon('volume', 28)}</button><button class="btn ghost sm" data-act="say-slow" data-say="${esc(ex.text)}">Баяу тыңда</button><p class="muted small">Тыңдап, дұрыс жауапты таңда</p></div>`
        : `${ex.passage ? `<div class="passage">${icon('bookopen', 18)}<p>${esc(ex.passage)}</p></div>` : ''}<h3 class="q-text">${esc(ex.q)}</h3>`;
    inner = html`${head}<div class="q-opts">${ex.options.map((o, i) => {
      const cls = lock ? (i === ex.answer ? 'right' : i === c.sel ? 'wrong' : '') : c.sel === i ? 'sel' : '';
      return `<button class="q-opt ${cls}" data-act="q-pick" data-i="${i}" ${lock ? 'disabled' : ''}><span class="q-key">${'ABCD'[i]}</span>${esc(o)}</button>`;
    })}</div>`;
  } else if (ex.type === 'fill') {
    inner = html`<h3 class="q-text">Бос орынды толтыр</h3><div class="fill-line"><span>${esc(ex.before)}</span><input class="fill-in ${lock ? (c.ok ? 'right' : 'wrong') : ''}" id="fill" data-input="q-text" data-enter="q-check" data-keep="fill" autocomplete="off" autocapitalize="off" ${lock ? 'disabled' : ''} value="${esc(c.text)}" aria-label="Жауап"><span>${esc(ex.after)}</span></div>`;
  } else if (ex.type === 'order') {
    inner = html`<h3 class="q-text">Сөздерден сөйлем құра</h3>
      <div class="order-answer ${lock ? (c.ok ? 'right' : 'wrong') : ''}">${c.picked.length ? c.picked.map((i) => `<button class="word" data-act="q-unpick" data-i="${i}" ${lock ? 'disabled' : ''}>${esc(c.bank.find((b) => b.i === i).w)}</button>`) : '<span class="muted small">Сөздерді осында қос</span>'}</div>
      <div class="order-bank">${c.bank.map((b) => `<button class="word ${c.picked.includes(b.i) ? 'used' : ''}" data-act="q-word" data-i="${b.i}" ${lock || c.picked.includes(b.i) ? 'disabled' : ''}>${esc(b.w)}</button>`)}</div>`;
  } else if (ex.type === 'speak') {
    inner = html`<h3 class="q-text">Фразаны дауыстап айт</h3>
      <div class="speak-card"><p class="speak-en">${esc(ex.text)}</p>${ex.tr ? `<p class="muted">${esc(ex.tr)}</p>` : ''}<button class="btn ghost sm" data-act="say" data-say="${esc(ex.text)}">${icon('volume', 16)}Үлгіні тыңда</button></div>
      <div class="mic-zone">
        <button class="mic ${c.speak}" data-act="q-mic" ${c.speak === 'rec' || lock ? 'disabled' : ''} aria-label="Жазуды бастау">${icon('mic', 30)}</button>
        ${c.speak === 'rec' ? `<div class="wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="muted small">Тыңдап жатырмын…</p>` : c.speak === 'done' ? `<p class="speak-score">${icon('check', 18)}Дауыстап айттың. <b>Жарайсың!</b></p>` : `<p class="muted small">Микрофонды бас, фразаны дауыстап айт</p>`}
        <p class="demo-note">Айтылымды автоматты бағаламаймын: өзің үлгімен салыстыр</p>
      </div>`;
  } else {
    inner = html`<h3 class="q-text">${esc(ex.prompt)}</h3><textarea class="write-in ${lock ? (c.ok ? 'right' : 'wrong') : ''}" id="write" rows="3" data-input="q-text" data-keep="write" placeholder="Ағылшынша жаз…" ${lock ? 'disabled' : ''}>${esc(c.text)}</textarea>`;
  }
  const ev = lock ? evaluate(ex, c) : null;
  const fb = lock
    ? html`<div class="feedback ${c.ok ? 'ok' : 'bad'}">
        <div class="fb-ic">${icon(c.ok ? 'check' : 'x', 20)}</div>
        <div><b>${c.ok ? (ex.type === 'speak' ? 'Жақсы айттың!' : 'Дұрыс!') : 'Қате'}</b>
        ${!c.ok ? `<p>Дұрыс жауап: <b class="en-ans">${esc(ev.correct)}</b></p>` : ''}
        ${ex.why ? `<p class="muted">${esc(ex.why)}</p>` : ''}
        ${ex.type === 'write' && c.ok ? `<p class="muted">Үлгі: ${esc(ex.model)}</p>` : ''}
        ${!c.ok ? `<button class="link" data-act="q-ask-ai">${icon('bot', 15)}AI мұғалімнен түсіндіруді сұра</button>` : ''}</div></div>`
    : '';
  const last = q.i === q.items.length - 1;
  return html`<div class="quiz-card card">
    <div class="quiz-top"><span class="muted small">Тапсырма ${q.i + 1} / ${q.items.length}</span>${skillTag(ex.skill)}</div>
    ${bar(((q.i + (lock ? 1 : 0)) / q.items.length) * 100)}
    <div class="quiz-body">${inner}</div>${fb}
    <div class="quiz-actions">
      ${lock ? `<button class="btn primary lg" data-act="q-next">${last ? 'Нәтижені көру' : 'Келесі'} ${icon('arrow', 18)}</button>`
        : `<button class="btn primary lg" id="q-check" data-act="q-check" ${hasAnswer(ex, c) ? '' : 'disabled'}>Тексеру</button>`}
    </div></div>`;
}

function result(l, q) {
  const c = q.results.filter((r) => r.ok).length;
  const pct = Math.round((c / q.results.length) * 100);
  const wrong = q.results.filter((r) => !r.ok);
  const bySkill = {};
  q.results.forEach((r) => {
    const s = (bySkill[r.ex.skill] ||= { c: 0, t: 0 });
    s.t++;
    if (r.ok) s.c++;
  });
  const done = !!store.user.progress.completed[l.id];
  return html`<div class="card result-card">
    <div class="result-top">${ring(pct, { size: 128, stroke: 12, label: `${c}/${q.results.length}`, sub: 'дұрыс', tone: pct >= 70 ? 'green' : 'amber' })}
      <div><h2>${pct >= 90 ? 'Тамаша нәтиже!' : pct >= 70 ? 'Жақсы нәтиже!' : 'Қайталап көрейік'}</h2><p class="muted">${pct >= 70 ? 'Сабақты аяқтауға болады.' : 'Қателерді қарап, қайта өтуді ұсынамын.'}</p>
        <div class="tags">${Object.entries(bySkill).map(([k, v]) => `<span class="skill-tag">${icon(SKILLS[k].icon, 14)}${SKILLS[k].label} ${v.c}/${v.t}</span>`)}</div></div></div>
    ${wrong.length ? `<h4 class="lbl">Қателер талдауы</h4><div class="wrong-list">${wrong.map((r) => `<div class="wrong-item"><div class="wi-q">${esc(r.label)}</div><div class="wi-row"><span class="bad-chip">${icon('x', 13)}${esc(r.yours || '—')}</span><span class="good-chip">${icon('check', 13)}${esc(r.correct)}</span></div>${r.ex.why ? `<p class="muted small">${esc(r.ex.why)}</p>` : ''}</div>`)}</div>` : `<div class="alert ok">${icon('check', 18)}<span>Барлық жауап дұрыс. Қателер жоқ!</span></div>`}
    <div class="btn-row wrap">
      <button class="btn ghost" data-act="q-retry">${icon('refresh', 16)}Қайта өту</button>
      ${wrong.length ? `<button class="btn soft" data-act="q-ask-ai-all">${icon('bot', 16)}AI-мен талдау</button>` : ''}
      ${done ? `<span class="badge green lg">${icon('check', 14)}Сабақ аяқталған</span>` : `<button class="btn primary" data-act="lesson-complete">${icon('check', 16)}Сабақты аяқтау</button>`}
    </div></div>`;
}

// ---------- tab panels ----------
const block = (b) => {
  if (b.type === 'p') return `<p>${md(b.text)}</p>`;
  if (b.type === 'rule') return `<div class="rule"><h4>${icon('zap', 16)}${b.title}</h4><p>${md(b.text)}</p></div>`;
  if (b.type === 'tip') return `<div class="tip">${icon('bulb', 18)}<p>${md(b.text)}</p></div>`;
  if (b.type === 'table') return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${b.head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  if (b.type === 'letters') return `<div class="letters">${b.items.map((x) => `<button class="letter" data-act="say" data-say="${x}" aria-label="${x}"><b>${x}</b><span>${x.toLowerCase()}</span></button>`).join('')}</div><p class="muted small">Әріпті басып, дыбысталуын тыңда.</p>`;
  if (b.type === 'cmp') return `<div class="cmp"><div class="cmp-no">${icon('x', 16)}<span>${esc(b.wrong)}</span></div><div class="cmp-yes">${icon('check', 16)}<span>${esc(b.right)}</span></div>${b.why ? `<p class="muted small">${md(b.why)}</p>` : ''}</div>`;
  if (b.type === 'dialog') return `<div class="dlg">${b.title ? `<h4>${esc(b.title)}</h4>` : ''}${b.lines.map((x) => `<div class="dlg-line"><button class="icon-btn" data-act="say" data-say="${esc(x.en)}" aria-label="Тыңдау">${icon('volume', 16)}</button><div><b>${esc(x.who)}:</b> ${esc(x.en)}<span class="muted small">${esc(x.kk)}</span></div></div>`).join('')}</div>`;
  return '';
};

function panel(l, u) {
  if (L.tab === 'video')
    return html`<div class="card video-card">
      <div class="player ${L.playing ? 'playing' : ''}">
        <div class="player-bg"><div class="pl-title">${esc(l.video.title)}</div><div class="pl-sub">${l.title} · ${l.level}</div></div>
        <button class="play-btn" data-act="video-toggle" aria-label="${L.playing ? 'Үзіліс' : 'Ойнату'}">${icon(L.playing ? 'pause' : 'play', 34)}</button>
        <div class="player-bar"><div class="pb-fill"></div></div>
        <span class="demo-tag">Демо видео · ${l.video.duration}</span>
      </div>
      <h3>Бұл бейнеде</h3>
      <ol class="chapters">${l.video.chapters.map((c, i) => `<li><button data-act="video-toggle"><span>${String(i).padStart(2, '0')}:${String(i * 1 + 0).padStart(2, '0')}</span>${esc(c)}</button></li>`)}</ol>
      <p class="muted">${esc(l.intro)}</p>
    </div>
    <div class="card"><h3>Мысалдар</h3>${examples(l)}</div>`;
  if (L.tab === 'theory') return html`<div class="card prose"><h3>Теория</h3><p class="intro">${esc(l.intro)}</p>${l.theory.map(block)}</div><div class="card"><h3>Мысалдар</h3>${examples(l)}</div>`;
  if (L.tab === 'vocab')
    return html`<div class="card"><div class="card-head"><h3>Сөздік</h3><span class="muted small">${l.vocab.length} сөз</span></div>
      <div class="vocab-grid">${l.vocab.map(([en, kk, ipa]) => `<button class="vocab" data-act="say" data-say="${esc(en)}"><span class="v-en">${esc(en)}</span><span class="v-ipa">${esc(ipa)}</span><span class="v-kk">${esc(kk)}</span><span class="v-ic">${icon('volume', 16)}</span></button>`)}</div></div>`;
  // practice
  const q = L.quiz;
  if (!q || !q.started)
    return html`<div class="card practice-intro"><div class="pi-ic">${icon('target', 30)}</div><h3>Сабақ жаттығулары</h3>
      <p class="muted">${l.exercises.length} тапсырма: ${[...new Set(l.exercises.map((e) => e.skill))].map((s) => SKILLS[s].label).join(', ')}. Жауаптар бірден тексеріледі, қателер сақталады.</p>
      ${u.progress.quiz[l.id] ? `<p class="small">Соңғы нәтиже: <b>${u.progress.quiz[l.id].last}%</b> · Ең жақсысы: <b>${u.progress.quiz[l.id].best}%</b></p>` : ''}
      <button class="btn primary lg" data-act="q-start">Жаттығуды бастау ${icon('arrow', 18)}</button></div>`;
  return q.done ? result(l, q) : exercise(q);
}
const examples = (l) => `<div class="examples">${l.examples.map(([en, kk]) => `<div class="ex"><button class="icon-btn" data-act="say" data-say="${esc(en)}" aria-label="Тыңдау">${icon('volume', 18)}</button><div><b>${esc(en)}</b><span>${esc(kk)}</span></div></div>`).join('')}</div>`;

export const lesson = {
  name: 'lesson',
  title: 'Сабақ',
  view(params, query) {
    const l = lessonById(params.id);
    if (!l) return shell('courses', empty('search', 'Сабақ табылмады', 'Бұл сабақ жоқ немесе жойылған.', `<a class="btn primary" href="#/courses">Курстарға оралу</a>`));
    TABS = l.video ? ALL_TABS : ALL_TABS.filter((t) => t[0] !== 'video');
    if (L.id !== l.id) {
      Object.assign(L, { id: l.id, tab: TABS.some((t) => t[0] === query.tab) ? query.tab : TABS[0][0], playing: false, quiz: null });
    }
    const u = store.user;
    const done = !!u.progress.completed[l.id];
    const idx = lessonIndex(l.id);
    const prev = LESSONS[idx - 1];
    const next = LESSONS[idx + 1];
    const fl = u.progress.flags[l.id] || {};
    const mod = MODULES.find((m) => m.id === l.module);
    const steps = [
      ...(l.video ? [['Видео көрілді', fl.video]] : []),
      ['Теория оқылды', fl.theory],
      ['Сөздік қаралды', fl.vocab],
      ['Жаттығу орындалды', !!u.progress.quiz[l.id]],
    ];
    const pct = Math.round((steps.filter((s) => s[1]).length / steps.length) * 100);
    const body = html`
      <div class="crumbs"><a href="#/courses">${icon('back', 16)}Курстар</a><span>/</span><span>${l.level}</span><span>/</span><span>${mod?.title}</span></div>
      <div class="lesson-head">
        <div><div class="tags"><span class="badge blue">${l.level}</span>${l.skills.map(skillTag)}<span class="skill-tag">${icon('clock', 14)}${l.minutes} мин</span></div>
          <h1>${l.title}</h1><p class="muted">${l.kk}</p></div>
        <button class="btn ${done ? 'success' : 'primary'}" data-act="lesson-toggle">${icon('check', 18)}${done ? 'Аяқталды' : 'Аяқталды деп белгілеу'}</button>
      </div>
      <div class="lesson-grid">
        <div class="lesson-main">
          <div class="tabs big" role="tablist">${TABS.map(([k, label, ic]) => `<button class="tab ${L.tab === k ? 'active' : ''}" role="tab" aria-selected="${L.tab === k}" data-act="lesson-tab" data-v="${k}">${icon(ic, 17)}${label}</button>`)}</div>
          ${panel(l, u)}
          <div class="lesson-nav">
            ${prev ? `<a class="btn ghost" href="#/lesson/${prev.id}">${icon('back', 16)}${prev.title}</a>` : '<span></span>'}
            ${next ? `<a class="btn ghost" href="#/lesson/${next.id}">${next.title}${icon('arrow', 16)}</a>` : ''}
          </div>
        </div>
        <aside class="lesson-side">
          <div class="card"><div class="card-head"><h4>Сабақ барысы</h4><b>${pct}%</b></div>${bar(pct, done ? 'green' : 'blue')}
            <ul class="checklist">${steps.map((s) => `<li class="${s[1] ? 'on' : ''}"><span>${icon('check', 13)}</span>${s[0]}</li>`)}</ul></div>
          <div class="card ai-mini">${icon('bot', 22)}<h4>Түсінбедің бе?</h4><p class="muted small">AI мұғалімнен осы тақырыпты қазақша түсіндіруді сұра.</p><button class="btn soft sm block" data-act="lesson-ask">AI-ден сұрау</button></div>
        </aside>
      </div>`;
    return shell('courses', body, { title: l.title });
  },
  mount() {
    const flag = { theory: 'theory', vocab: 'vocab' }[L.tab];
    if (flag && setFlag(L.id, flag)) rerender();
  },
};

on('lesson-tab', (el) => {
  L.tab = el.dataset.v;
  rerender();
});
on('video-toggle', () => {
  L.playing = !L.playing;
  if (L.playing) setFlag(L.id, 'video');
  rerender();
});
on('lesson-toggle', () => {
  if (store.user.progress.completed[L.id]) {
    uncompleteLesson(L.id);
    toast('Белгі алынды', 'info');
  } else {
    completeLesson(L.id);
    toast('Сабақ аяқталды! +50 XP');
  }
});
on('lesson-complete', () => {
  completeLesson(L.id);
  toast('Сабақ аяқталды! +50 XP');
});
on('lesson-ask', () => {
  const l = lessonById(L.id);
  askLater(`${l.title} тақырыбын түсіндір`, l.id);
  navigate('/ai');
});
on('say-slow', (el) => speak(el.dataset.say, 0.55));

on('q-start', () => {
  startQuiz(lessonById(L.id));
  rerender();
});
on('q-pick', (el) => {
  L.quiz.cur.sel = +el.dataset.i;
  rerender();
});
onInput('q-text', (el) => {
  L.quiz.cur.text = el.value;
  const b = document.getElementById('q-check');
  if (b) b.disabled = !el.value.trim();
});
on('q-word', (el) => {
  L.quiz.cur.picked.push(+el.dataset.i);
  rerender();
});
on('q-unpick', (el) => {
  L.quiz.cur.picked = L.quiz.cur.picked.filter((i) => i !== +el.dataset.i);
  rerender();
});
on('q-mic', () => {
  const c = L.quiz.cur;
  const ex = L.quiz.items[L.quiz.i];
  c.speak = 'rec';
  rerender();
  setTimeout(() => {
    if (!L.quiz || L.quiz.cur !== c) return;
    c.speak = 'done';
    c.score = 78 + (ex.text.length % 19);
    rerender();
  }, 2000);
});
on('q-check', () => {
  const q = L.quiz;
  const ex = q.items[q.i];
  if (!hasAnswer(ex, q.cur)) return;
  const ev = evaluate(ex, q.cur);
  q.cur.checked = true;
  q.cur.ok = ev.ok;
  q.results.push({ ex, ...ev });
  rerender();
});
on('q-next', () => {
  const q = L.quiz;
  if (q.i >= q.items.length - 1) {
    q.done = true;
    saveQuiz(L.id, q.results);
    return;
  }
  q.i++;
  q.cur = initCur(q.items[q.i]);
  rerender();
});
on('q-retry', () => {
  startQuiz(lessonById(L.id));
  rerender();
});
on('q-ask-ai', () => {
  const q = L.quiz;
  const r = q.results[q.results.length - 1];
  askLater(`Мына тапсырманы түсіндір: «${r.label}». Менің жауабым: ${r.yours}. Дұрысы: ${r.correct}.`, L.id);
  navigate('/ai');
});
on('q-ask-ai-all', () => {
  askLater('Қателерімді талда', L.id);
  navigate('/ai');
});
