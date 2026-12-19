// App shell for signed-in pages: sidebar (desktop), top bar, bottom nav (mobile).
import { html, esc, initials } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { store } from '../core/store.js';
import { stats, currentLevelLabel } from '../services/progress.js';
import { logoFull, logoMark, bar } from './widgets.js';
import { on, navigate } from '../core/ui.js';
import aiLogo from '../assets/ai-logo.png';

const NAV = [
  { key: 'dashboard', path: '/dashboard', icon: 'home', label: 'Басты бет', short: 'Басты' },
  { key: 'courses', path: '/courses', icon: 'book', label: 'Курстар', short: 'Курстар' },
  { key: 'practice', path: '/practice', icon: 'target', label: 'Практика', short: 'Практика' },
  { key: 'essay', path: '/essay', icon: 'pen', label: 'Эссе дәптері', short: 'Эссе' },
  { key: 'ai', path: '/ai', icon: 'bot', label: 'AI мұғалім', short: 'AI' },
  { key: 'planner', path: '/planner', icon: 'calendar', label: 'Оқу жоспары', short: 'Жоспар' },
  { key: 'progress', path: '/progress', icon: 'chart', label: 'Прогресс', short: 'Прогресс' },
  { key: 'profile', path: '/profile', icon: 'user', label: 'Профиль', short: 'Профиль' },
];

export function shell(active, body, { title = '', wide = false, cls = '' } = {}) {
  const u = store.user;
  const s = stats(u);
  return html`<div class="app">
    <aside class="sidebar">
      <a class="brand" href="#/dashboard" aria-label="MaxSpeak"><img src="${logoFull}" alt="MaxSpeak"></a>
      <nav class="nav" aria-label="Негізгі навигация">
        ${NAV.map((n) => `<a class="nav-item ${active === n.key ? 'active' : ''}" href="#${n.path}" ${active === n.key ? 'aria-current="page"' : ''}>${icon(n.icon, 20)}<span>${n.label}</span></a>`)}
      </nav>
      <div class="side-card">
        <div class="side-row"><span class="badge blue">${currentLevelLabel(u)}</span><span class="muted small">${s.doneCount}/${s.total} сабақ</span></div>
        ${bar(s.overallPct)}
        <p class="small muted">Жалпы прогресс: <b>${s.overallPct}%</b></p>
      </div>
      <button class="nav-item logout" data-act="logout">${icon('logout', 20)}<span>Шығу</span></button>
    </aside>
    <div class="main">
      <header class="topbar">
        <button class="menu-btn" data-act="menu-toggle" aria-label="Мәзір" aria-haspopup="true">${icon('menu', 24)}</button>
        <a class="top-brand" href="#/dashboard" aria-label="MaxSpeak"><img src="${logoMark}" alt=""><b>MaxSpeak</b></a>
        <div class="top-title">${title}</div>
        <div class="top-right">
          <span class="chip flame" title="Қатарынан оқыған күндер">${icon('flame', 16)}${s.streak} күн</span>
          <a class="avatar" href="#/profile" aria-label="Профиль">${esc(initials(u.name))}</a>
        </div>
      </header>
      <main class="content ${wide ? 'wide' : ''} ${cls}" id="content">${body}</main>
    </div>
    <div class="drawer-backdrop" data-act="menu-close"></div>
    <aside class="drawer" aria-label="Мобильді мәзір">
      <div class="drawer-head"><img src="${logoFull}" alt="MaxSpeak"><button class="menu-btn" data-act="menu-close" aria-label="Мәзірді жабу">${icon('x', 22)}</button></div>
      <nav class="drawer-nav" data-act="menu-nav">
        ${NAV.filter((n) => n.key !== 'profile').map((n) => `<a class="nav-item ${active === n.key ? 'active' : ''}" href="#${n.path}" ${active === n.key ? 'aria-current="page"' : ''}>${icon(n.icon, 22)}<span>${n.label}</span></a>`)}
      </nav>
      <div class="drawer-foot" data-act="menu-nav">
        <a class="nav-item ${active === 'profile' ? 'active' : ''}" href="#/profile">${icon('user', 22)}<span>Профиль</span></a>
        <button class="nav-item logout" data-act="logout">${icon('logout', 22)}<span>Шығу</span></button>
      </div>
    </aside>
    ${active === 'ai' ? '' : `<button class="ai-fab" ${fabStyle()} aria-label="AI мұғалім (жылжытуға болады)"><img src="${aiLogo}" alt="" draggable="false"></button>`}
  </div>`;
}

// ───────── мобильді мәзір (≡) ─────────
const appEl = () => document.querySelector('.app');
const setMenu = (open) => appEl()?.classList.toggle('menu-open', open);
on('menu-toggle', () => setMenu(!appEl()?.classList.contains('menu-open')));
on('menu-close', () => setMenu(false));
on('menu-nav', () => setMenu(false)); // сілтеме өз бетімен ауысады, мәзір жабылады
document.addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

// ───────── жылжымалы AI батырмасы ─────────
// Орны: { side: 'l' | 'r', y } — жиекке «жабысады», браузерде сақталады.
const FAB_KEY = 'maxspeak.fab';
const FAB = 60;
let fabPos = null;
try { fabPos = JSON.parse(localStorage.getItem(FAB_KEY)); } catch {}
function clampY(y) {
  return Math.max(72, Math.min(innerHeight - FAB - 16, y));
}
function fabStyle() {
  if (!fabPos || typeof fabPos.y !== 'number') return '';
  return `style="top:${clampY(fabPos.y)}px;bottom:auto;${fabPos.side === 'l' ? 'left:10px;right:auto' : 'right:10px;left:auto'}"`;
}
let drag = null;
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest?.('.ai-fab');
  if (!el) return;
  const r = el.getBoundingClientRect();
  drag = { el, id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, moved: false };
  el.setPointerCapture?.(e.pointerId);
});
document.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
  drag.moved = true;
  const x = Math.max(6, Math.min(innerWidth - FAB - 6, e.clientX - drag.dx));
  const y = clampY(e.clientY - drag.dy);
  Object.assign(drag.el.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto', transition: 'none' });
  drag.el.classList.add('dragging');
});
const endDrag = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const { el, moved } = drag;
  drag = null;
  el.classList.remove('dragging');
  if (!moved) return navigate('/ai'); // жай басу → AI беті
  const r = el.getBoundingClientRect();
  const side = r.left + FAB / 2 < innerWidth / 2 ? 'l' : 'r';
  fabPos = { side, y: clampY(r.top) };
  try { localStorage.setItem(FAB_KEY, JSON.stringify(fabPos)); } catch {}
  el.style.transition = 'left .2s ease, right .2s ease';
  Object.assign(el.style, { top: fabPos.y + 'px', bottom: 'auto', left: side === 'l' ? '10px' : 'auto', right: side === 'l' ? 'auto' : '10px' });
};
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
document.addEventListener('click', (e) => {
  const el = e.target.closest?.('.ai-fab');
  if (el && e.detail === 0) navigate('/ai'); // пернетақтамен (Enter/Space)
});
