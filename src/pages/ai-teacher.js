import { html, esc, md, uid, initials, today } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { store } from '../core/store.js';
import { shell } from '../components/layout.js';
import { bar, badge, empty } from '../components/widgets.js';
import { LESSONS, lessonById } from '../data/curriculum.js';
import { nextLesson, topMistakes, currentLevelLabel, stats } from '../services/progress.js';
import { askTeacher, aiStatus, greetingMessage, SUGGESTIONS } from '../services/ai.js';
import { on, onForm, actions, onChange, rerender, toast, confirmModal, openModal, closeModal } from '../core/ui.js';

const A = { busy: false, pending: null, lessonId: null, greet: null, greetUid: null };

/** Lets other pages open the chat with a prepared question. */
export function askLater(text, lessonId) {
  A.pending = text;
  if (lessonId) A.lessonId = lessonId;
}

const words = (s) => String(s).split(/\s+/);
function diff(wrong, right) {
  const w = words(wrong);
  const r = words(right);
  const n = Math.max(w.length, r.length);
  let a = '';
  let b = '';
  for (let i = 0; i < n; i++) {
    const same = (w[i] || '').toLowerCase() === (r[i] || '').toLowerCase();
    if (w[i]) a += same ? `${esc(w[i])} ` : `<mark class="del">${esc(w[i])}</mark> `;
    if (r[i]) b += same ? `${esc(r[i])} ` : `<mark class="ins">${esc(r[i])}</mark> `;
  }
  return [a, b];
}

function blockView(b, m, bi) {
  if (b.type === 'mistake') {
    const [a, c] = diff(b.wrong, b.right);
    return html`<div class="mistake-card">
      ${b.label ? `<div class="mc-label">${esc(b.label)}</div>` : ''}
      <div class="mc-row bad">${icon('x', 16)}<span>${a}</span></div>
      <div class="mc-row good">${icon('check', 16)}<span>${c}</span><button class="icon-btn" data-act="say" data-say="${esc(b.right)}" aria-label="Тыңдау">${icon('volume', 16)}</button></div>
      <div class="mc-why">${icon('bulb', 16)}<span>${esc(b.rule)}</span></div></div>`;
  }
  if (b.type === 'exercise') {
    const picked = m.picks?.[bi];
    return html`<div class="chat-ex"><div class="ce-head">${icon('target', 16)}Қосымша жаттығу</div><p class="ce-q">${esc(b.q)}</p>
      <div class="ce-opts">${b.options.map((o, i) => {
        const cls = picked == null ? '' : i === b.answer ? 'right' : i === picked ? 'wrong' : '';
        return `<button class="ce-opt ${cls}" data-act="chat-pick" data-m="${m.id}" data-b="${bi}" data-i="${i}" ${picked != null ? 'disabled' : ''}>${esc(o)}</button>`;
      })}</div>
      ${picked != null ? `<p class="ce-fb ${picked === b.answer ? 'ok' : 'bad'}">${picked === b.answer ? 'Дұрыс! ' : `Қате. Дұрыс жауап: ${esc(b.options[b.answer])}. `}${esc(b.why || '')}</p>` : ''}</div>`;
  }
  if (b.type === 'vocab')
    return `<div class="chat-vocab">${b.items.map((v) => `<button class="cv" data-act="say" data-say="${esc(v.en)}"><b>${esc(v.en)}</b><span>${esc(v.kk)}</span></button>`).join('')}</div>`;
  if (b.type === 'lesson') {
    const l = lessonById(b.lessonId);
    return l ? `<a class="chat-lesson" href="#/lesson/${l.id}">${icon('book', 18)}<span><b>${esc(b.label || l.title)}</b><small>${l.kk} · ${l.minutes} мин</small></span>${icon('right', 18)}</a>` : '';
  }
  return '';
}

function msgView(m) {
  const u = store.user;
  if (m.role === 'user') return `<div class="msg me"><div class="bubble me">${md(m.text)}</div><span class="m-av">${esc(initials(u.name))}</span></div>`;
  return html`<div class="msg ai"><span class="m-av bot">${icon('bot', 18)}</span><div class="bubble ai"><div>${md(m.text)}</div>${(m.blocks || []).map((b, i) => blockView(b, m, i))}</div></div>`;
}

export const aiTeacher = {
  name: 'ai',
  title: 'AI мұғалім',
  view() {
    const u = store.user;
    if (A.greetUid !== u.id) {
      A.greetUid = u.id;
      A.greet = greetingMessage(u, nextLesson(u));
    }
    const msgs = u.chat.length ? u.chat : [A.greet];
    const lesson = lessonById(A.lessonId) || nextLesson(u) || LESSONS[0];
    A.lessonId = lesson.id;
    const s = stats(u);
    const mis = topMistakes(u, 2);
    const body = html`
      <div class="ai-grid">
        <section class="card chat">
          <header class="chat-head">
            <span class="m-av bot lg">${icon('bot', 22)}</span>
            <div><b>Max AI</b><span class="online"><i></i>Онлайн · ${aiStatus.live ? 'Max AI' : 'Max AI · демо'}</span></div>
            <button type="button" class="chat-topic" data-act="topic-open" aria-label="Сабақ тақырыбы: ${esc(lesson.title)}" title="Сабақ тақырыбын таңдау">${icon('book', 16)}<span>${esc(lesson.title)}</span></button>
            <button class="icon-btn" data-act="chat-clear" aria-label="Чатты тазалау" title="Чатты тазалау">${icon('trash', 18)}</button>
          </header>
          <div class="chat-scroll" id="chat-scroll">
            ${msgs.map(msgView)}
            ${A.busy ? `<div class="msg ai"><span class="m-av bot">${icon('bot', 18)}</span><div class="bubble ai typing"><i></i><i></i><i></i></div></div>` : ''}
          </div>
          <div class="chat-suggest">${SUGGESTIONS.map((t) => `<button class="chip-btn" data-act="chat-suggest" data-t="${esc(t)}" ${A.busy ? 'disabled' : ''}>${esc(t)}</button>`)}</div>
          <form class="chat-input" data-form="chat">
            <button type="button" class="icon-btn" data-act="chat-mic" aria-label="Дауыспен енгізу">${icon('mic', 20)}</button>
            <textarea id="ai-input" name="msg" rows="1" data-keep="ai-input" data-enter="chat-submit" placeholder="Сұрақ қой немесе сөйлем жаз…" aria-label="Хабарлама"></textarea>
            <button class="btn primary send" ${A.busy ? 'disabled' : ''} aria-label="Жіберу">${icon('send', 18)}</button>
          </form>
        </section>
        <aside class="ai-side">
          <div class="card">
            <h4 class="lbl first">Сабақ тақырыбы</h4>
            <select class="select" data-change="ai-topic" aria-label="Сабақ тақырыбы">${LESSONS.map((l) => `<option value="${l.id}" ${l.id === lesson.id ? 'selected' : ''}>${l.level} · ${l.title}</option>`)}</select>
            <p class="muted small">${esc(lesson.kk)}</p>
            <button class="btn soft sm block" data-act="chat-explain">${icon('bulb', 16)}Түсіндір</button>
          </div>
          <div class="card">
            <div class="row-between"><h4 class="lbl first">Студент деңгейі</h4>${badge(currentLevelLabel(u), 'blue')}</div>
            ${bar(s.overallPct)}<p class="muted small">${s.doneCount}/${s.total} сабақ · ${s.overallPct}% прогресс</p>
          </div>
          <div class="card">
            <h4 class="lbl first">Қосымша жаттығулар</h4>
            <div class="side-list">
              <button data-act="chat-suggest" data-t="${esc(lesson.title)} бойынша жаттығу бер" ${A.busy ? 'disabled' : ''}>${icon('target', 16)}<span>${esc(lesson.title)}: тест</span></button>
              <button data-act="chat-suggest" data-t="Маған жаттығу бер" ${A.busy ? 'disabled' : ''}>${icon('refresh', 16)}<span>Қателер бойынша жаттығу</span></button>
              <button data-act="chat-suggest" data-t="I has a brother." ${A.busy ? 'disabled' : ''}>${icon('pen', 16)}<span>Қатені табу мысалы</span></button>
            </div>
          </div>
          <div class="card">
            <h4 class="lbl first">Қателер талдауы</h4>
            ${mis.length ? mis.map((t) => `<div class="mini-mis"><div class="row-between"><b>${esc(t.topic)}</b><span class="badge red">${t.count}</span></div><div class="mini-fix"><s>${esc(t.items[0].yours)}</s><span>→</span><b>${esc(t.items[0].correct)}</b></div></div>`).join('') + `<button class="btn ghost sm block" data-act="chat-suggest" data-t="Қателерімді талда">AI-мен талдау</button>`
              : '<p class="muted small">Әзірге қате жоқ. Сабақ жаттығуларын орындасаң, қателер осында көрінеді.</p>'}
          </div>
        </aside>
      </div>`;
    return shell('ai', body, { title: 'AI мұғалім', wide: true, cls: 'ai-page' });
  },
  mount() {
    const sc = document.getElementById('chat-scroll');
    if (sc) sc.scrollTop = sc.scrollHeight;
    if (A.pending && !A.busy) {
      const t = A.pending;
      A.pending = null;
      send(t);
    }
  },
};

async function send(text) {
  text = text.trim();
  if (!text || A.busy) return;
  const u = store.user;
  const uidAtStart = u.id;
  store.commit((x) => {
    if (!x.chat.length) x.chat.push(A.greet);
    x.chat.push({ id: uid('c'), role: 'user', text, t: new Date().toISOString() });
  }, { silent: true });
  A.busy = true;
  rerender();
  const ctx = { user: store.user, lessonId: A.lessonId, todayTasks: store.user.plan.tasks.filter((t) => t.date === today()) };
  let res;
  try {
    res = await askTeacher(text, ctx);
  } catch {
    res = { text: 'Кешіріңіз, қате болды. Қайталап көр.', blocks: [] };
  }
  A.busy = false;
  if (!store.user || store.user.id !== uidAtStart) return;
  store.commit((x) => {
    x.chat.push({ id: uid('c'), role: 'ai', text: res.text, blocks: res.blocks || [], t: new Date().toISOString() });
    x.chat = x.chat.slice(-60);
  });
}

on('chat-submit', () => {
  const el = document.getElementById('ai-input');
  const t = el.value;
  el.value = '';
  send(t);
});
on('chat-suggest', (el) => send(el.dataset.t));
on('chat-explain', () => send(`${lessonById(A.lessonId).title} тақырыбын түсіндір`));
on('chat-mic', () => toast('Дауыспен енгізу кейін қосылады (демо)', 'info'));
on('chat-pick', (el) => {
  store.commit((u) => {
    const m = u.chat.find((x) => x.id === el.dataset.m);
    if (m) (m.picks ||= {})[el.dataset.b] = +el.dataset.i;
  });
});
on('chat-clear', () =>
  confirmModal({ title: 'Чатты тазалау', text: 'Барлық хабарламалар өшіріледі. Прогресің сақталады.', okLabel: 'Тазалау', danger: true, onOk: () => store.commit((u) => (u.chat = [])) })
);
onChange('ai-topic', (el) => {
  A.lessonId = el.value;
  rerender();
});
onForm('chat', () => document.querySelector('[data-enter="chat-submit"]') && actions['chat-submit']());

// Mobile: lesson topic picker (the side panel is hidden on phones)
on('topic-open', () => {
  const cur = lessonById(A.lessonId) || LESSONS[0];
  const groups = ['A0', 'A1', 'A2']
    .map((lv) => {
      const items = LESSONS.filter((l) => l.level === lv);
      return items.length ? `<div class="tp-group">${lv}</div>${items.map((l) => `<button class="tp-item ${l.id === cur.id ? 'on' : ''}" data-act="topic-pick" data-id="${l.id}"><span><b>${esc(l.title)}</b><small>${esc(l.kk)}</small></span>${l.id === cur.id ? icon('check', 18) : ''}</button>`).join('')}` : '';
    })
    .join('');
  openModal(html`<h3 class="modal-title">Сабақ тақырыбы</h3>
    <p class="muted small">AI осы тақырып бойынша түсіндіреді және жаттығу береді.</p>
    <button class="btn primary block" data-act="topic-explain">${icon('bulb', 16)}«${esc(cur.title)}» түсіндір</button>
    <div class="tp-list">${groups}</div>`);
});
on('topic-pick', (el) => {
  A.lessonId = el.dataset.id;
  closeModal();
  rerender();
  toast('Тақырып: ' + lessonById(A.lessonId).title, 'info');
});
on('topic-explain', () => {
  closeModal();
  send(`${lessonById(A.lessonId).title} тақырыбын түсіндір`);
});
