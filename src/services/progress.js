// Progress, activity and statistics. All writes go through store.commit().
import { store } from '../core/store.js';
import { LESSONS, LEVELS, lessonById } from '../data/curriculum.js';
import { addDays, startOfWeek, sum, today, uid } from '../core/utils.js';
import { taskStatus } from './plan-core.js';

export const isDone = (id, u = store.user) => !!u.progress.completed[id];

export function logActivity(u, key, minutes, xp, date = today()) {
  u.activity = u.activity.filter((a) => a.key !== key);
  if (minutes > 0) u.activity.push({ key, date, minutes, xp });
}

export function completeLesson(id) {
  const l = lessonById(id);
  store.commit((u) => {
    u.progress.completed[id] = today();
    logActivity(u, 'l:' + id, l.minutes, 50);
    const t = u.plan.tasks.filter((x) => x.lessonId === id && x.type === 'lesson' && !x.done).sort((a, b) => a.date.localeCompare(b.date))[0];
    if (t) t.done = true;
  });
}
export function uncompleteLesson(id) {
  store.commit((u) => {
    delete u.progress.completed[id];
    logActivity(u, 'l:' + id, 0, 0);
  });
}
export function setFlag(id, flag) {
  const u = store.user;
  if (u.progress.flags[id]?.[flag]) return false;
  store.commit((x) => {
    x.progress.flags[id] = { ...(x.progress.flags[id] || {}), [flag]: true };
  }, { silent: true });
  return true;
}

/** results: [{ex, ok, yours, correct}] */
export function saveQuiz(lessonId, results) {
  const l = lessonById(lessonId);
  const c = results.filter((r) => r.ok).length;
  const pct = Math.round((c / results.length) * 100);
  store.commit((u) => {
    const prev = u.progress.quiz[lessonId];
    u.progress.quiz[lessonId] = { best: Math.max(prev?.best || 0, pct), last: pct, attempts: (prev?.attempts || 0) + 1, at: today(), total: results.length };
    results.forEach((r) => {
      const s = u.progress.skills[r.ex.skill];
      s.t++;
      if (r.ok) s.c++;
      else
        u.mistakes.unshift({ id: uid('m'), lessonId, topic: r.ex.topic || l.title, q: r.label, yours: r.yours, correct: r.correct, why: r.ex.why || '', date: today() });
    });
    u.mistakes = u.mistakes.slice(0, 60);
    logActivity(u, 'q:' + lessonId, 6, c * 10);
    u.progress.flags[lessonId] = { ...(u.progress.flags[lessonId] || {}) };
  });
}

export function topMistakes(u = store.user, n = 3) {
  const g = {};
  u.mistakes.forEach((m) => {
    (g[m.topic] ||= { topic: m.topic, count: 0, lessonId: m.lessonId, items: [] }).count++;
    g[m.topic].items.push(m);
  });
  return Object.values(g).sort((a, b) => b.count - a.count).slice(0, n);
}

export function nextLesson(u = store.user) {
  const startIdx = Math.max(0, LEVELS.indexOf(u.profile.level));
  const todo = LESSONS.filter((l) => !u.progress.completed[l.id]);
  return todo.find((l) => LEVELS.indexOf(l.level) >= startIdx) || todo[0] || null;
}

export function stats(u = store.user) {
  const t = today();
  const total = LESSONS.length;
  const doneCount = LESSONS.filter((l) => u.progress.completed[l.id]).length;
  const byLevel = Object.fromEntries(
    LEVELS.map((lv) => {
      const ls = LESSONS.filter((l) => l.level === lv);
      const d = ls.filter((l) => u.progress.completed[l.id]).length;
      return [lv, { done: d, total: ls.length, pct: Math.round((d / ls.length) * 100) }];
    })
  );
  const minsOn = (d) => sum(u.activity.filter((a) => a.date === d), (a) => a.minutes);
  const ws = startOfWeek(t);
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(ws, i);
    return { date, minutes: minsOn(date), future: date > t };
  });
  let streak = 0;
  let d = minsOn(t) > 0 ? t : addDays(t, -1);
  while (minsOn(d) > 0) {
    streak++;
    d = addDays(d, -1);
  }
  const skills = Object.fromEntries(Object.entries(u.progress.skills).map(([k, v]) => [k, v.t ? Math.round((v.c / v.t) * 100) : 0]));
  const quizzes = Object.values(u.progress.quiz);
  const avgScore = quizzes.length ? Math.round(sum(quizzes, (q) => q.last) / quizzes.length) : 0;
  const weekTasks = u.plan.tasks.filter((x) => x.date >= ws && x.date <= addDays(ws, 6));
  const weekDoneTasks = weekTasks.filter((x) => x.done).length;
  const todayTasks = u.plan.tasks.filter((x) => x.date === t);
  return {
    total,
    doneCount,
    overallPct: Math.round((doneCount / total) * 100),
    byLevel,
    week,
    weekMinutes: sum(week, (x) => x.minutes),
    todayMinutes: minsOn(t),
    streak,
    skills,
    hasSkills: Object.values(u.progress.skills).some((s) => s.t > 0),
    avgScore,
    quizCount: quizzes.length,
    xp: sum(u.activity, (a) => a.xp),
    totalMinutes: sum(u.activity, (a) => a.minutes),
    weekTasks: weekTasks.length,
    weekDoneTasks,
    planPct: weekTasks.length ? Math.round((weekDoneTasks / weekTasks.length) * 100) : 0,
    todayTasks,
    todayDone: todayTasks.filter((x) => x.done).length,
    missed: u.plan.tasks.filter((x) => taskStatus(x, t) === 'missed').length,
  };
}

export function currentLevelLabel(u = store.user) {
  const s = stats(u);
  return s.byLevel.A0.pct < 100 ? 'A0' : s.byLevel.A1.pct < 100 ? 'A1' : 'A2';
}
