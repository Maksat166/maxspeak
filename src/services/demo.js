// Demo account with realistic data relative to "today" so every page looks alive.
import { newUser } from './models.js';
import { generatePlan } from './plan-core.js';
import { addDays, today, startOfWeek } from '../core/utils.js';

export const DEMO = { email: 'demo@maxspeak.kz', password: 'demo1234' };

export function buildDemo() {
  const u = newUser({ name: 'Айдана Серікқызы', ...DEMO });
  u.id = 'u_demo';
  const t = today();
  u.profile = { level: 'A0', goal: 'travel', minutes: 30, studyDays: [0, 1, 2, 3, 4], time: 'evening', focus: 'balanced', onboarded: true };

  const done = ['a0-alphabet', 'a0-greetings', 'a0-introduce', 'a0-numbers', 'a0-colors'];
  done.forEach((id, i) => (u.progress.completed[id] = addDays(t, -(done.length - i + 1))));
  const q = { 'a0-alphabet': [5, 5], 'a0-greetings': [4, 5], 'a0-introduce': [4, 5], 'a0-numbers': [3, 5], 'a0-colors': [4, 5] };
  Object.entries(q).forEach(([id, [c, total]], i) => {
    u.progress.quiz[id] = { best: Math.round((c / total) * 100), last: Math.round((c / total) * 100), attempts: 1 + (i % 2), at: u.progress.completed[id], total };
    u.progress.flags[id] = { video: true, theory: true, vocab: true };
  });
  u.progress.skills = { reading: { c: 7, t: 9 }, listening: { c: 9, t: 12 }, speaking: { c: 8, t: 8 }, writing: { c: 11, t: 15 } };

  u.mistakes = [
    { id: 'm1', lessonId: 'a0-numbers', topic: 'Сандар', q: 'Естілген сан: fifteen', yours: 'fifty', correct: 'fifteen', why: 'fifteen (15) пен fifty (50) екпіні әртүрлі.', date: addDays(t, -3) },
    { id: 'm2', lessonId: 'a0-numbers', topic: 'Сандар', q: 'Ағылшынша жаз: 8 және 20', yours: 'eigth, twenty', correct: 'eight, twenty', why: '8 = eight.', date: addDays(t, -3) },
    { id: 'm3', lessonId: 'a0-colors', topic: 'a / an', q: '___ apple', yours: 'a', correct: 'an', why: 'apple дауысты дыбыстан басталады, сондықтан an apple.', date: addDays(t, -2) },
    { id: 'm4', lessonId: 'a0-greetings', topic: 'Сәлемдесу', q: 'Таңертең сәлемдесу', yours: 'Good night', correct: 'Good morning', why: 'Таңертең «Good morning» дейміз.', date: addDays(t, -5) },
    { id: 'm5', lessonId: 'a0-colors', topic: 'a / an', q: 'It is ___ orange bag', yours: 'a', correct: 'an', why: 'orange дауысты дыбыстан басталады.', date: addDays(t, -2) },
  ];

  [25, 30, 0, 20, 35, 30, 15].forEach((m, i) => {
    if (m) u.activity.push({ key: 'seed' + i, date: addDays(t, i - 6), minutes: m, xp: m * 2 });
  });

  const tasks = generatePlan(u.profile, { startDate: t, includePast: true, completed: done });
  let k = 0;
  tasks.forEach((x) => {
    if (x.date < t) {
      x.done = k++ % 5 !== 3; // one missed task for realism
      if (x.done && x.type === 'lesson' && x.lessonId) u.progress.completed[x.lessonId] = x.date;
    }
  });
  u.plan = { tasks, confirmed: true };
  return u;
}
