import { html, esc, fmtDate } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { store } from '../core/store.js';
import { shell } from '../components/layout.js';
import { ring, bar, badge, weekChart, empty, pageHead } from '../components/widgets.js';
import { stats, topMistakes } from '../services/progress.js';
import { recommend } from '../services/ai.js';
import { LESSONS, SKILLS, lessonById } from '../data/curriculum.js';

function radar(sk) {
  const cx = 170, cy = 120, R = 76;
  const keys = ['reading', 'listening', 'speaking', 'writing'];
  const ang = [-90, 0, 90, 180].map((a) => (a * Math.PI) / 180);
  const pt = (i, f) => [cx + Math.cos(ang[i]) * R * f, cy + Math.sin(ang[i]) * R * f];
  const grid = [0.25, 0.5, 0.75, 1].map((f) => `<polygon points="${keys.map((_, i) => pt(i, f).join(',')).join(' ')}" class="rg"/>`).join('');
  const axes = keys.map((_, i) => `<line x1="${cx}" y1="${cy}" x2="${pt(i, 1)[0]}" y2="${pt(i, 1)[1]}" class="rg"/>`).join('');
  const poly = keys.map((k, i) => pt(i, Math.max(0.04, sk[k] / 100)).join(',')).join(' ');
  const labels = keys.map((k, i) => {
    const [x, y] = pt(i, 1.32);
    return `<text x="${x}" y="${y}" text-anchor="${i === 1 ? 'start' : i === 3 ? 'end' : 'middle'}" dominant-baseline="middle" class="rl">${SKILLS[k].label}</text>`;
  }).join('');
  return `<svg class="radar" viewBox="0 0 340 240" role="img" aria-label="Дағдылар диаграммасы">${grid}${axes}<polygon points="${poly}" class="rp"/>${keys.map((k, i) => `<circle cx="${pt(i, Math.max(0.04, sk[k] / 100))[0]}" cy="${pt(i, Math.max(0.04, sk[k] / 100))[1]}" r="4" class="rd"/>`).join('')}${labels}</svg>`;
}

export const progress = {
  name: 'progress',
  title: 'Прогресс',
  view() {
    const u = store.user;
    const s = stats(u);
    const rec = recommend(u);
    const mis = topMistakes(u, 4);
    const quizzes = Object.entries(u.progress.quiz).map(([id, q]) => ({ id, ...q })).sort((a, b) => b.at.localeCompare(a.at));
    const body = html`
      ${pageHead('Менің прогресім', 'Өткен сабақтар, тест нәтижелері, қателер және оқу жоспарының орындалуы.')}
      <div class="tiles">
        <div class="tile card"><div class="tile-ic blue">${icon('book', 22)}</div><b>${s.doneCount}<small>/${s.total}</small></b><span>аяқталған сабақ</span></div>
        <div class="tile card"><div class="tile-ic green">${icon('target', 22)}</div><b>${s.quizCount ? s.avgScore + '%' : '—'}</b><span>орташа тест нәтижесі</span></div>
        <div class="tile card"><div class="tile-ic amber">${icon('flame', 22)}</div><b>${s.streak}<small> күн</small></b><span>қатарынан оқу</span></div>
        <div class="tile card"><div class="tile-ic violet">${icon('zap', 22)}</div><b>${s.xp}</b><span>XP · ${s.totalMinutes} мин</span></div>
      </div>
      <div class="prog-grid">
        <section class="card">
          <div class="card-head"><h3>Жалпы прогресс</h3></div>
          <div class="overall">${ring(s.overallPct, { size: 140, stroke: 13, sub: 'барлық сабақ' })}
            <div class="lv-list">${['A0', 'A1', 'A2'].map((lv) => `<div class="lv-row"><div class="row-between"><b>${lv} деңгейі</b><span class="muted small">${s.byLevel[lv].done}/${s.byLevel[lv].total}</span></div>${bar(s.byLevel[lv].pct)}</div>`)}</div></div>
        </section>
        <section class="card">
          <div class="card-head"><h3>Төрт тілдік дағды</h3></div>
          ${s.hasSkills ? `<div class="skills-wrap">${radar(s.skills)}<div class="skill-bars">${Object.entries(SKILLS).map(([k, v]) => `<div><div class="row-between"><span class="sb-l">${icon(v.icon, 15)}${v.label}</span><b>${s.skills[k]}%</b></div>${bar(s.skills[k], s.skills[k] >= 75 ? 'green' : s.skills[k] >= 50 ? 'blue' : 'amber')}</div>`).join('')}</div></div>`
            : empty('target', 'Әзірге деректер жоқ', 'Сабақ жаттығуларын орындасаң, дағдылар бойынша нәтиже осында көрінеді.', `<a class="btn primary sm" href="#/courses">Сабақ бастау</a>`)}
        </section>
        <section class="card">
          <div class="card-head"><h3>Апталық белсенділік</h3><span class="muted small">${s.weekMinutes} мин</span></div>
          ${weekChart(s.week, u.profile.minutes)}
        </section>
        <section class="card center-card">
          <div class="card-head"><h3>Оқу жоспарының орындалуы</h3></div>
          ${ring(s.planPct, { size: 140, stroke: 13, sub: `${s.weekDoneTasks}/${s.weekTasks} тапсырма`, tone: s.planPct >= 70 ? 'green' : 'blue' })}
          <p class="muted small">Осы аптадағы тапсырмалар бойынша${s.missed ? `. Орындалмаған: ${s.missed}` : ''}</p>
          <a class="btn soft sm" href="#/planner">Жоспарға өту</a>
        </section>
        <section class="card wide-2">
          <div class="card-head"><h3>Тест нәтижелері</h3></div>
          ${quizzes.length ? `<div class="tbl-wrap"><table class="tbl results"><thead><tr><th>Сабақ</th><th>Соңғы</th><th>Ең жақсы</th><th>Талпыныс</th><th>Күні</th><th></th></tr></thead><tbody>
            ${quizzes.map((q) => { const l = lessonById(q.id); return `<tr><td><b>${esc(l.title)}</b><br><small class="muted">${esc(l.kk)}</small></td><td>${badge(q.last + '%', q.last >= 80 ? 'green' : q.last >= 60 ? 'amber' : 'red')}</td><td>${q.best}%</td><td>${q.attempts}</td><td>${fmtDate(q.at)}</td><td><a class="btn ghost sm" href="#/lesson/${q.id}?tab=practice">Қайта өту</a></td></tr>`; }).join('')}</tbody></table></div>`
            : empty('list', 'Тест нәтижелері жоқ', 'Алғашқы сабақ жаттығуын аяқта, нәтиже осында сақталады.')}
        </section>
        <section class="card">
          <div class="card-head"><h3>Жиі кездесетін қателер</h3></div>
          ${mis.length ? `<div class="mis-list">${mis.map((t) => `<div class="mis"><div class="row-between"><b>${esc(t.topic)}</b>${badge(t.count + ' рет', 'red')}</div><div class="mini-fix"><s>${esc(t.items[0].yours)}</s><span>→</span><b>${esc(t.items[0].correct)}</b></div><a class="link" href="#${t.lessonId ? `/lesson/${t.lessonId}?tab=practice` : '/practice'}">Қайталау ${icon('right', 15)}</a></div>`).join('')}</div>`
            : empty('smile', 'Қате жоқ', 'Қателер жаттығу кезінде осында жиналады.')}
        </section>
        <section class="card ai-card">
          <div class="ai-card-head">${icon('sparkles', 18)}<span>AI мұғалімнің келесі қадамы</span></div>
          <h3>${rec.title}</h3><p>${rec.text}</p>
          <div class="btn-row"><a class="btn white sm" href="#${rec.cta.path}">${rec.cta.label}</a><a class="btn outline-w sm" href="#/ai">AI-мен сөйлесу</a></div>
        </section>
      </div>`;
    return shell('progress', body, { title: 'Прогресс' });
  },
};
