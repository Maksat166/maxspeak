// App shell for signed-in pages: sidebar (desktop), top bar, bottom nav (mobile).
import { html, esc, initials } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { store } from '../core/store.js';
import { stats, currentLevelLabel } from '../services/progress.js';
import { logoFull, logoMark, bar } from './widgets.js';

const NAV = [
  { key: 'dashboard', path: '/dashboard', icon: 'home', label: 'Басты бет', short: 'Басты' },
  { key: 'courses', path: '/courses', icon: 'book', label: 'Курстар', short: 'Курстар' },
  { key: 'practice', path: '/practice', icon: 'target', label: 'Практика', short: 'Практика' },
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
        <a class="top-brand" href="#/dashboard" aria-label="MaxSpeak"><img src="${logoMark}" alt=""><b>MaxSpeak</b></a>
        <div class="top-title">${title}</div>
        <div class="top-right">
          <span class="chip flame" title="Қатарынан оқыған күндер">${icon('flame', 16)}${s.streak} күн</span>
          <a class="avatar" href="#/profile" aria-label="Профиль">${esc(initials(u.name))}</a>
        </div>
      </header>
      <main class="content ${wide ? 'wide' : ''} ${cls}" id="content">${body}</main>
    </div>
    <nav class="bottom-nav" aria-label="Мобильді навигация">
      ${NAV.filter((n) => n.key !== 'profile').map((n) => `<a class="bn-item ${active === n.key ? 'active' : ''}" href="#${n.path}">${icon(n.icon, 22)}<span>${n.short}</span></a>`)}
    </nav>
  </div>`;
}
