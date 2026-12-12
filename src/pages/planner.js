import { html, esc, today, addDays, startOfWeek, fmtDate, fmtDateLong, KK_DAYS_SHORT, weekdayIdx, parseYmd } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { store } from '../core/store.js';
import { shell } from '../components/layout.js';
import { ring, bar, badge, taskRow, empty, pageHead } from '../components/widgets.js';
import { stats, topMistakes } from '../services/progress.js';
import { TASK_TYPES, taskStatus } from '../services/plan-core.js';
import { addTask, rebuildPlan, rescheduleMissed, addReviewFor } from '../services/planner.js';
import { on, onForm, openModal, closeModal, rerender, toast } from '../core/ui.js';
import { SKILLS } from '../data/curriculum.js';
import { TIMES } from '../services/models.js';

const P = { week: null, sel: null, edit: null };

function dayCell(date, u) {
  const ts = u.plan.tasks.filter((t) => t.date === date);
  const done = ts.filter((t) => t.done).length;
  const t0 = today();
  const cls = ['day', date === P.sel ? 'sel' : '', date === t0 ? 'today' : '', ts.length && done === ts.length ? 'alldone' : '', date < t0 && ts.length && done < ts.length ? 'has-missed' : ''].join(' ');
  return html`<button class="${cls}" data-act="plan-day" data-d="${date}" aria-pressed="${date === P.sel}">
    <div class="day-h"><span>${KK_DAYS_SHORT[weekdayIdx(date)]}</span><b>${parseYmd(date).getDate()}</b></div>
    <div class="day-tasks">${ts.slice(0, 3).map((t) => `<i class="dt ${taskStatus(t)} ${TASK_TYPES[t.type].tone}" title="${esc(t.title)}">${icon(TASK_TYPES[t.type].icon, 12)}<span>${TASK_TYPES[t.type].label}</span></i>`)}${ts.length > 3 ? `<em>+${ts.length - 3}</em>` : ''}</div>
    <div class="day-f">${ts.length ? `${done}/${ts.length}` : '<span class="muted">—</span>'}</div></button>`;
}

export const planner = {
  name: 'planner',
  title: 'Оқу жоспары',
  view() {
    const u = store.user;
    const t0 = today();
    if (!P.week) {
      P.week = startOfWeek(t0);
      P.sel = t0;
    }
    const days = Array.from({ length: 7 }, (_, i) => addDays(P.week, i));
    if (!days.includes(P.sel)) P.sel = days[0];
    const s = stats(u);
    const ts = u.plan.tasks.filter((t) => t.date === P.sel);
    const wk = u.plan.tasks.filter((t) => t.date >= days[0] && t.date <= days[6]);
    const wkDone = wk.filter((t) => t.done).length;
    const wkPct = wk.length ? Math.round((wkDone / wk.length) * 100) : 0;
    const missed = u.plan.tasks.filter((t) => taskStatus(t) === 'missed');
    const top = topMistakes(u, 1)[0];
    const p = u.profile;
    const a = parseYmd(days[0]);
    const b = parseYmd(days[6]);
    const label = `${fmtDate(days[0])} – ${fmtDate(days[6])}`;
    const body = html`
      ${pageHead('Оқу жоспары', 'Апталық күнтізбе, күнделікті тапсырмалар және AI ұсынған жоспар.', `<button class="btn ghost" data-act="plan-edit">${icon('edit', 16)}Жоспарды өзгерту</button><button class="btn primary" data-act="task-add">${icon('plus', 16)}Тапсырма қосу</button>`)}
      <div class="week-nav card">
        <button class="icon-btn" data-act="week-prev" aria-label="Алдыңғы апта">${icon('left', 20)}</button>
        <div class="wn-label"><b>${label}</b><span class="muted small">${days.includes(t0) ? 'Осы апта' : days[0] > t0 ? 'Келесі апталар' : 'Өткен апталар'}</span></div>
        <button class="icon-btn" data-act="week-next" aria-label="Келесі апта">${icon('right', 20)}</button>
        <button class="btn ghost sm" data-act="week-today">Бүгін</button>
      </div>
      <div class="week-grid">${days.map((d) => dayCell(d, u))}</div>
      <div class="plan-grid">
        <section class="card">
          <div class="card-head"><div><h3>${fmtDateLong(P.sel)}</h3><span class="muted small">${ts.length ? `${ts.filter((t) => t.done).length}/${ts.length} тапсырма орындалды · ${ts.reduce((x, t) => x + t.minutes, 0)} мин` : 'Тапсырма жоқ'}</span></div>
            <button class="btn soft sm" data-act="task-add" data-d="${P.sel}">${icon('plus', 15)}Қосу</button></div>
          ${ts.length ? `<div class="task-list">${ts.map((t) => taskRow(t, { removable: true })).join('')}</div>` : empty('calendar', 'Бұл күнге тапсырма жоқ', 'Демалыс күні болуы мүмкін. Қаласаң, өз тапсырмаңды қос.', `<button class="btn soft sm" data-act="task-add" data-d="${P.sel}">Тапсырма қосу</button>`)}
        </section>
        <aside class="plan-side">
          <section class="card ai-card">
            <div class="ai-card-head">${icon('sparkles', 18)}<span>AI ұсынған жоспар</span></div>
            <h3>Күніне ${p.minutes} мин · аптасына ${p.studyDays.length} күн</h3>
            <p>Деңгей ${p.level}, фокус: ${p.focus === 'balanced' ? 'теңдестірілген' : SKILLS[p.focus].label}, оқу уақыты: ${TIMES[p.time].toLowerCase()}.</p>
            <div class="ai-sugs">
              ${missed.length ? `<div class="ai-sug"><span>${icon('alert', 16)}${missed.length} тапсырма орындалмады</span><button class="btn white sm" data-act="plan-resched">Қайта жоспарла</button></div>` : ''}
              ${top ? `<div class="ai-sug"><span>${icon('refresh', 16)}«${esc(top.topic)}» бойынша қайталау қос</span><button class="btn white sm" data-act="plan-review" data-lesson="${top.lessonId}" data-topic="${esc(top.topic)}">Қосу</button></div>` : ''}
              ${!missed.length && !top ? `<div class="ai-sug"><span>${icon('check', 16)}Жоспар дұрыс жүріп жатыр. Осылай жалғастыр!</span></div>` : ''}
            </div>
          </section>
          <section class="card center-card">
            <div class="card-head"><h3>Аптаның орындалуы</h3></div>
            ${ring(wkPct, { size: 130, stroke: 12, label: `${wkPct}%`, sub: `${wkDone}/${wk.length} тапсырма`, tone: wkPct >= 70 ? 'green' : 'blue' })}
            <div class="legend"><span><i class="lgd done"></i>Орындалды</span><span><i class="lgd missed"></i>Орындалмады</span><span><i class="lgd todo"></i>Жоспарда</span></div>
          </section>
        </aside>
      </div>`;
    return shell('planner', body, { title: 'Оқу жоспары' });
  },
};

on('plan-day', (el) => ((P.sel = el.dataset.d), rerender()));
on('week-prev', () => ((P.week = addDays(P.week, -7)), (P.sel = P.week), rerender()));
on('week-next', () => ((P.week = addDays(P.week, 7)), (P.sel = P.week), rerender()));
on('week-today', () => ((P.week = startOfWeek(today())), (P.sel = today()), rerender()));
on('plan-resched', () => {
  const n = rescheduleMissed();
  toast(`${n} тапсырма келесі оқу күндеріне ауыстырылды`);
});
on('plan-review', (el) => {
  addReviewFor(el.dataset.lesson, `Қайталау: ${el.dataset.topic}`);
  toast('Қайталау тапсырмасы ертеңгі күнге қосылды');
});

// ----- add task -----
on('task-add', (el) => {
  const d = el.dataset.d || P.sel || today();
  openModal(html`<h3 class="modal-title">Тапсырма қосу</h3>
    <form data-form="task-add">
      <div class="field"><label for="ta-t">Атауы</label><div class="input-wrap"><input id="ta-t" name="title" placeholder="Мысалы: 10 жаңа сөз жаттау" autocomplete="off"></div></div>
      <div class="two"><div class="field"><label for="ta-d">Күні</label><div class="input-wrap"><input id="ta-d" name="date" type="date" value="${d}"></div></div>
      <div class="field"><label for="ta-m">Минут</label><div class="input-wrap"><input id="ta-m" name="minutes" type="number" min="5" max="120" step="5" value="15"></div></div></div>
      <div class="field"><label for="ta-ty">Түрі</label><div class="input-wrap"><select id="ta-ty" name="type" class="select">${Object.entries(TASK_TYPES).map(([k, v]) => `<option value="${k}" ${k === 'custom' ? 'selected' : ''}>${v.label}</option>`)}</select></div></div>
      <div class="modal-actions"><button type="button" class="btn ghost" data-act="modal-close">Бас тарту</button><button class="btn primary">Қосу</button></div>
    </form>`);
});
onForm('task-add', (f, fd) => {
  const title = String(fd.get('title') || '').trim();
  const date = String(fd.get('date') || '');
  if (!title) return toast('Тапсырма атауын енгіз', 'err');
  if (!date) return toast('Күнін таңда', 'err');
  addTask({ date, title, minutes: fd.get('minutes'), type: fd.get('type') });
  P.sel = date;
  P.week = startOfWeek(date);
  closeModal();
  toast('Тапсырма қосылды');
});

// ----- edit plan -----
function editModal() {
  const e = P.edit;
  openModal(html`<h3 class="modal-title">Жоспарды өзгерту</h3>
    <p class="muted small">Өткен және орындалған тапсырмалар сақталады. Алдағы күндердің жоспары жаңарады.</p>
    <h4 class="lbl">Оқу күндері</h4>
    <div class="daypick">${KK_DAYS_SHORT.map((d, i) => `<button type="button" class="day-btn ${e.studyDays.includes(i) ? 'sel' : ''}" data-act="pe-day" data-v="${i}" aria-pressed="${e.studyDays.includes(i)}">${d}</button>`)}</div>
    <h4 class="lbl">Күніне уақыт</h4>
    <div class="chips">${[10, 20, 30, 45, 60].map((m) => `<button type="button" class="chip-btn ${e.minutes === m ? 'sel' : ''}" data-act="pe-min" data-v="${m}">${m} мин</button>`)}</div>
    <h4 class="lbl">Назар аударатын дағды</h4>
    <div class="chips"><button type="button" class="chip-btn ${e.focus === 'balanced' ? 'sel' : ''}" data-act="pe-focus" data-v="balanced">Теңдестірілген</button>${Object.entries(SKILLS).map(([k, v]) => `<button type="button" class="chip-btn ${e.focus === k ? 'sel' : ''}" data-act="pe-focus" data-v="${k}">${v.label}</button>`)}</div>
    <div class="modal-actions"><button type="button" class="btn ghost" data-act="modal-close">Бас тарту</button><button type="button" class="btn primary" data-act="pe-save" ${e.studyDays.length ? '' : 'disabled'}>${icon('sparkles', 16)}Жаңа жоспар құру</button></div>`, { wide: true });
}
on('plan-edit', () => {
  const p = store.user.profile;
  P.edit = { studyDays: [...p.studyDays], minutes: p.minutes, focus: p.focus || 'balanced' };
  editModal();
});
on('pe-day', (el) => {
  const i = +el.dataset.v;
  const e = P.edit;
  e.studyDays = e.studyDays.includes(i) ? e.studyDays.filter((x) => x !== i) : [...e.studyDays, i].sort();
  editModal();
});
on('pe-min', (el) => ((P.edit.minutes = +el.dataset.v), editModal()));
on('pe-focus', (el) => ((P.edit.focus = el.dataset.v), editModal()));
on('pe-save', () => {
  rebuildPlan(P.edit);
  closeModal();
  toast('Жоспар жаңартылды');
});
