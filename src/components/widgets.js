// Reusable view pieces. Each returns an HTML string.
import { html, esc, fmtDate, today, KK_DAYS_SHORT, parseYmd, weekdayIdx } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { on } from '../core/ui.js';
import { SKILLS } from '../data/curriculum.js';
import { TASK_TYPES, taskStatus } from '../services/plan-core.js';
import { toggleTask, removeTask } from '../services/planner.js';

import logoFullUrl from '../assets/logo-full.png';
import logoMarkUrl from '../assets/logo-mark.png';
export const logoFull = logoFullUrl;
export const logoMark = logoMarkUrl;

export const ring = (pct, { size = 120, stroke = 11, label, sub, tone = 'blue' } = {}) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.min(100, Math.max(0, pct)) / 100);
  return html`<div class="ring ${tone}" style="width:${size}px;height:${size}px" role="img" aria-label="${pct}%">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle class="ring-bg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" fill="none"/>
      <circle class="ring-fg" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-width="${stroke}" fill="none" stroke-linecap="round"
        stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    </svg>
    <div class="ring-label"><b>${label ?? pct + '%'}</b>${sub ? `<span>${sub}</span>` : ''}</div>
  </div>`;
};

export const bar = (pct, tone = 'blue') => `<div class="bar ${tone}"><i style="width:${Math.min(100, Math.max(0, pct))}%"></i></div>`;
export const badge = (text, tone = 'blue') => `<span class="badge ${tone}">${text}</span>`;
export const skillTag = (s) => `<span class="skill-tag">${icon(SKILLS[s].icon, 14)}${SKILLS[s].label}</span>`;

export const empty = (ic, title, text, action = '') => html`<div class="empty">
  <div class="empty-ic">${icon(ic, 26)}</div><h4>${title}</h4><p>${text}</p>${action}</div>`;

export function weekChart(week, goal) {
  const max = Math.max(goal || 30, ...week.map((d) => d.minutes), 10);
  const t = today();
  return html`<div class="wchart" role="img" aria-label="Апталық белсенділік">
    ${week.map((d) => `<div class="wc-col ${d.date === t ? 'today' : ''}">
      <span class="wc-val">${d.minutes || ''}</span>
      <div class="wc-track"><i style="height:${d.minutes ? Math.max(6, (d.minutes / max) * 100) : 0}%" class="${d.minutes >= goal ? 'hit' : ''}"></i></div>
      <span class="wc-day">${KK_DAYS_SHORT[weekdayIdx(d.date)]}</span></div>`)}
    <div class="wc-goal" style="bottom:calc(${((goal || 30) / max) * 100}% * .78 + 22px)"><span>Мақсат ${goal} мин</span></div>
  </div>`;
}

export function taskRow(t, { showDate = false, removable = false } = {}) {
  const ty = TASK_TYPES[t.type] || TASK_TYPES.custom;
  const st = taskStatus(t);
  const path = t.lessonId ? `/lesson/${t.lessonId}${t.tab ? '?tab=' + t.tab : ''}` : null;
  return html`<div class="task ${st}">
    <button class="check ${t.done ? 'on' : ''}" data-act="task-toggle" data-id="${t.id}" aria-label="${t.done ? 'Орындалмады деп белгілеу' : 'Орындалды деп белгілеу'}" aria-pressed="${t.done}">${icon('check', 16)}</button>
    <div class="task-main">
      <div class="task-title">${esc(t.title)}</div>
      <div class="task-meta">
        <span class="tt ${ty.tone}">${icon(ty.icon, 13)}${ty.label}</span>
        <span>${icon('clock', 13)}${t.minutes} мин</span>
        ${showDate ? `<span>${fmtDate(t.date)}</span>` : ''}
        ${st === 'done' ? badge('Орындалды', 'green') : st === 'missed' ? badge('Орындалмады', 'red') : badge('Жоспарда', 'gray')}
      </div>
    </div>
    ${path ? `<a class="btn sm ghost" href="#${path}">Ашу</a>` : ''}
    ${removable ? `<button class="icon-btn" data-act="task-remove" data-id="${t.id}" aria-label="Жою">${icon('trash', 17)}</button>` : ''}
  </div>`;
}
on('task-toggle', (el) => toggleTask(el.dataset.id));
on('task-remove', (el) => removeTask(el.dataset.id));

export const pageHead = (title, sub, actions = '') => html`<div class="page-head"><div><h1>${title}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</div>${actions ? `<div class="page-actions">${actions}</div>` : ''}</div>`;
