// Planner actions on the current user's plan.
import { store } from '../core/store.js';
import { addDays, today, uid } from '../core/utils.js';
import { generatePlan } from './plan-core.js';
import { logActivity } from './progress.js';

export const tasksOn = (u, date) => u.plan.tasks.filter((t) => t.date === date);

export function toggleTask(id) {
  store.commit((u) => {
    const t = u.plan.tasks.find((x) => x.id === id);
    if (!t) return;
    t.done = !t.done;
    logActivity(u, 't:' + id, t.done ? t.minutes : 0, t.done ? 10 : 0);
  });
}
export function addTask({ date, title, minutes, type = 'custom' }) {
  store.commit((u) => {
    u.plan.tasks.push({ id: uid('t'), date, type, title, lessonId: null, tab: null, minutes: Number(minutes) || 10, done: false, auto: false });
  });
}
export function removeTask(id) {
  store.commit((u) => {
    u.plan.tasks = u.plan.tasks.filter((t) => t.id !== id);
    logActivity(u, 't:' + id, 0, 0);
  });
}

/** Regenerate the future part of the plan, keeping history, done tasks and custom tasks. */
export function rebuildPlan(params, { confirm = true } = {}) {
  store.commit((u) => {
    u.profile = { ...u.profile, ...params };
    const t = today();
    const completed = Object.keys(u.progress.completed);
    const fresh = generatePlan(u.profile, { startDate: t, completed });
    u.plan.tasks = [...u.plan.tasks.filter((x) => x.date < t || x.done || !x.auto), ...fresh];
    if (confirm) u.plan.confirmed = true;
  });
}

export function addReviewFor(lessonId, title) {
  store.commit((u) => {
    let d = addDays(today(), 1);
    u.plan.tasks.push({ id: uid('t'), date: d, type: 'review', title, lessonId, tab: 'practice', minutes: 10, done: false, auto: false });
  });
}

/** Move missed (past, not done) auto tasks to the upcoming study days. */
export function rescheduleMissed() {
  let n = 0;
  store.commit((u) => {
    const t = today();
    const missed = u.plan.tasks.filter((x) => !x.done && x.date < t);
    const days = u.profile.studyDays?.length ? u.profile.studyDays : [0, 1, 2, 3, 4];
    let d = t;
    missed.forEach((task, i) => {
      for (let k = 0; k < 14; k++) {
        const wd = (new Date(d + 'T00:00:00').getDay() + 6) % 7;
        if (days.includes(wd) && d >= t) break;
        d = addDays(d, 1);
      }
      task.date = d;
      n++;
      if (i % 2 === 1) d = addDays(d, 1);
    });
  });
  return n;
}
