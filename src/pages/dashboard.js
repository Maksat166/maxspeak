import { html, esc, greeting, fmtDateLong, today, sum } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { store } from '../core/store.js';
import { shell } from '../components/layout.js';
import { ring, bar, badge, skillTag, weekChart, taskRow, empty, pageHead } from '../components/widgets.js';
import { stats, nextLesson, currentLevelLabel } from '../services/progress.js';
import { recommend } from '../services/ai.js';
import { addReviewFor } from '../services/planner.js';
import { on, navigate, toast } from '../core/ui.js';
import { GOALS } from '../services/models.js';

export const dashboard = {
  name: 'dashboard',
  title: 'Басты бет',
  view() {
    const u = store.user;
    const s = stats(u);
    const next = nextLesson(u);
    const rec = recommend(u);
    const goal = u.profile.minutes;
    const goalPct = Math.min(100, Math.round((s.todayMinutes / goal) * 100));
    const lvl = currentLevelLabel(u);

    const body = html`
      <section class="hello card">
        <div class="hello-text">
          <p class="muted">${fmtDateLong(today())}</p>
          <h1>${greeting()}, ${esc(u.name.split(' ')[0])}!</h1>
          <p class="muted">${s.doneCount === 0 ? 'Бірінші сабағыңды бастауға дайынсың ба?' : s.todayTasks.length && s.todayDone < s.todayTasks.length ? `Бүгін ${s.todayTasks.length - s.todayDone} тапсырма күтіп тұр.` : 'Бүгінгі тапсырмалар орындалды. Тамаша!'}</p>
          <div class="hello-tags"><span class="badge blue lg">Деңгей: ${lvl}${lvl === 'A0' ? ' → A1' : ''}</span><span class="badge gray lg">${icon(GOALS[u.profile.goal].icon, 14)}${GOALS[u.profile.goal].label}</span><span class="chip flame">${icon('flame', 16)}${s.streak} күн қатарынан</span></div>
        </div>
        <div class="hello-ring">${ring(s.overallPct, { size: 132, stroke: 12, sub: 'жалпы прогресс' })}</div>
      </section>

      <div class="grid-dash">
        <div class="col-main">
          <section class="card next-card">
            <div class="card-head"><h3>Келесі сабақ</h3>${next ? badge(next.level, 'blue') : ''}</div>
            ${next
              ? html`<div class="next-body">
                  <div class="next-ic">${icon('play', 28)}</div>
                  <div class="next-info"><h2>${next.title}</h2><p class="muted">${next.kk}</p>
                    <div class="tags">${next.skills.map(skillTag)}<span class="skill-tag">${icon('clock', 14)}${next.minutes} мин</span></div></div>
                  <a class="btn primary" href="#/lesson/${next.id}">Сабақты бастау ${icon('arrow', 18)}</a>
                </div>`
              : empty('trophy', 'Барлық сабақ аяқталды', 'Қателерді қайталап, AI-мен сөйлесуді жалғастыр.')}
          </section>

          <section class="card">
            <div class="card-head"><h3>Бүгінгі тапсырмалар</h3><a class="link" href="#/planner">Жоспарға өту ${icon('right', 16)}</a></div>
            ${s.todayTasks.length
              ? `<div class="task-list">${s.todayTasks.map((t) => taskRow(t)).join('')}</div>`
              : empty('calendar', 'Бүгінге тапсырма жоқ', 'Демалыс күні немесе жоспар әлі толтырылмаған. Қаласаң, тапсырма қос.', `<a class="btn soft sm" href="#/planner">Тапсырма қосу</a>`)}
          </section>

          <section class="card">
            <div class="card-head"><h3>Апталық статистика</h3><span class="muted small">Осы апта</span></div>
            <div class="stat-row">
              <div class="stat"><b>${s.weekMinutes}</b><span>минут оқыдың</span></div>
              <div class="stat"><b>${s.weekDoneTasks}/${s.weekTasks}</b><span>тапсырма орындалды</span></div>
              <div class="stat"><b>${s.week.filter((d) => d.minutes > 0).length}</b><span>белсенді күн</span></div>
            </div>
            ${weekChart(s.week, goal)}
          </section>
        </div>

        <div class="col-side">
          <section class="card center-card">
            <div class="card-head"><h3>Күнделікті мақсат</h3></div>
            ${ring(goalPct, { size: 150, stroke: 13, label: `${s.todayMinutes}/${goal}`, sub: 'минут', tone: goalPct >= 100 ? 'green' : 'blue' })}
            <p class="muted small">${goalPct >= 100 ? 'Бүгінгі мақсатқа жеттің!' : `Мақсатқа дейін ${goal - s.todayMinutes} минут қалды`}</p>
          </section>

          <section class="card ai-card">
            <div class="ai-card-head">${icon('sparkles', 18)}<span>AI мұғалімнен ұсыныс</span></div>
            <h3>${rec.title}</h3><p>${rec.text}</p>
            <div class="btn-row">
              <a class="btn white sm" href="#${rec.cta.path}">${rec.cta.label}</a>
              ${rec.topic ? `<button class="btn outline-w sm" data-act="rec-add" data-lesson="${rec.lessonId}" data-topic="${esc(rec.topic)}">Жоспарға қос</button>` : `<a class="btn outline-w sm" href="#/ai">AI-мен сөйлесу</a>`}
            </div>
          </section>

          <section class="card">
            <div class="card-head"><h3>Деңгейлер бойынша</h3><a class="link" href="#/progress">Толығырақ</a></div>
            ${['A0', 'A1', 'A2'].map((lv) => `<div class="lv-row"><div class="row-between"><b>${lv}</b><span class="muted small">${s.byLevel[lv].done}/${s.byLevel[lv].total} сабақ</span></div>${bar(s.byLevel[lv].pct)}</div>`)}
          </section>
        </div>
      </div>`;
    return shell('dashboard', body, { title: 'Басты бет' });
  },
};

on('rec-add', (el) => {
  addReviewFor(el.dataset.lesson, `Қайталау: ${el.dataset.topic}`);
  toast('Қайталау тапсырмасы ертеңгі жоспарға қосылды');
});
