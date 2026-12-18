import { html, esc } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { store } from '../core/store.js';
import { shell } from '../components/layout.js';
import { bar, badge, skillTag, pageHead } from '../components/widgets.js';
import { LESSONS, MODULES, LEVELS, LEVEL_INFO, lessonsOfModule } from '../data/curriculum.js';
import { stats, nextLesson } from '../services/progress.js';
import { on, onInput, rerender } from '../core/ui.js';

const ui = { level: 'all', collapsed: {}, q: '' };

function lessonRow(l, idx, u, nextId) {
  const done = u.progress.completed[l.id];
  const qz = u.progress.quiz[l.id];
  const isNext = l.id === nextId;
  return html`<a class="lesson-row ${done ? 'done' : ''} ${isNext ? 'next' : ''}" href="#/lesson/${l.id}" data-search="${(l.title + ' ' + l.kk).toLowerCase()}">
    <span class="lr-num">${done ? icon('check', 18) : idx}</span>
    <span class="lr-main"><b>${l.title}</b><small>${l.kk}</small>
      <span class="tags">${l.skills.map(skillTag)}</span></span>
    <span class="lr-meta"><span class="muted small">${icon('clock', 14)}${l.minutes} мин</span>${qz ? `<span class="muted small">Тест: ${qz.last}%</span>` : ''}</span>
    <span class="lr-status">${done ? badge('Аяқталды', 'green') : isNext ? badge('Келесі', 'blue') : badge('Бастау', 'gray')}</span>
    <span class="lr-go">${icon('right', 18)}</span></a>`;
}

function goalCard(u, s) {
  const pr = u.profile || {};
  const tot = LESSONS.length;
  const done = LESSONS.filter((l) => u.progress.completed[l.id]).length;
  const mode = pr.mode === 'intensive' ? 'Қарқынды режим' : 'Стандарт режим';
  return html`<div class="card goal-strip"><div><b>Жол картасы: ${esc(pr.level || 'A0')} → ${esc(pr.target || 'A2')}</b>
    <p class="muted small">${pr.months ? pr.months + ' ай' : 'Мерзімсіз'} · күніне ${pr.minutes || 20} мин · ${mode}. Өту: ${done}/${tot} сабақ. «A2» — MaxSpeak-тің ішкі бағалауы (ресми CEFR сертификаты емес); нақты A2 үшін сабақпен бірге күнделікті Practice және AI сөйлесу қажет.</p></div>
    <a class="btn soft sm" href="#/onboarding">Мақсатты өзгерту</a></div>`;
}

export const courses = {
  name: 'courses',
  title: 'Курстар',
  view() {
    const u = store.user;
    const s = stats(u);
    const next = nextLesson(u);
    let n = 0;
    const levels = LEVELS.filter((lv) => ui.level === 'all' || ui.level === lv);
    const body = html`
      ${pageHead('Курстар мен деңгейлер', 'A0 → A1 → A2: нөлден бастапқы-орта деңгейге дейінгі толық жол.')}
      ${goalCard(u, s)}
      <div class="toolbar">
        <div class="tabs" role="tablist">
          ${['all', ...LEVELS].map((lv) => `<button class="tab ${ui.level === lv ? 'active' : ''}" role="tab" data-act="course-level" data-v="${lv}">${lv === 'all' ? 'Барлығы' : lv}</button>`)}
        </div>
        <label class="search">${icon('search', 18)}<input type="search" placeholder="Сабақты іздеу…" data-input="course-search" data-keep="cq" value="${esc(ui.q)}" aria-label="Сабақты іздеу"></label>
      </div>
      ${levels.map((lv) => {
        const info = s.byLevel[lv];
        return html`<section class="level-block">
          <div class="level-head card">
            <div><span class="badge blue lg">${lv}</span><h2>${LEVEL_INFO[lv].title}</h2><p class="muted">${LEVEL_INFO[lv].text}</p></div>
            <div class="level-prog"><b>${info.pct}%</b><span class="muted small">${info.done}/${info.total} сабақ</span>${bar(info.pct)}</div>
          </div>
          ${MODULES.filter((m) => m.level === lv).map((m) => {
            const ls = lessonsOfModule(m.id);
            const d = ls.filter((l) => u.progress.completed[l.id]).length;
            const open = !ui.collapsed[m.id];
            return html`<div class="module card ${open ? 'open' : ''}">
              <button class="module-head" data-act="module-toggle" data-id="${m.id}" aria-expanded="${open}">
                <span class="mh-ic">${icon('layers', 20)}</span><span class="mh-t"><b>${m.title}</b><small>${d}/${ls.length} сабақ аяқталды</small></span>${icon('down', 20, 'chev')}</button>
              <div class="module-body">${ls.map((l) => lessonRow(l, ++n, u, next?.id))}</div></div>`;
          })}
        </section>`;
      })}
      <div class="empty hidden" id="no-results">${icon('search', 26)}<h4>Сабақ табылмады</h4><p>Басқа сөзбен іздеп көр.</p></div>`;
    return shell('courses', body, { title: 'Курстар' });
  },
  mount() {
    filter();
  },
};

function filter() {
  const q = ui.q.trim().toLowerCase();
  let shown = 0;
  document.querySelectorAll('.lesson-row').forEach((r) => {
    const ok = !q || r.dataset.search.includes(q);
    r.classList.toggle('hidden', !ok);
    if (ok) shown++;
  });
  document.querySelectorAll('.module').forEach((m) => m.classList.toggle('hidden', q && !m.querySelector('.lesson-row:not(.hidden)')));
  document.getElementById('no-results')?.classList.toggle('hidden', !(q && shown === 0));
}

on('course-level', (el) => {
  ui.level = el.dataset.v;
  rerender();
});
on('module-toggle', (el) => {
  ui.collapsed[el.dataset.id] = !ui.collapsed[el.dataset.id];
  rerender();
});
onInput('course-search', (el) => {
  ui.q = el.value;
  filter();
});
