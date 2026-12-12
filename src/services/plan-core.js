// Pure planning logic (no store access): turns a student's profile into dated tasks.
// Later the AI planner can return the same task shape from an API.
import { LESSONS, LEVELS } from '../data/curriculum.js';
import { addDays, startOfWeek, today, uid, weekdayIdx } from '../core/utils.js';

export const TASK_TYPES = {
  lesson: { label: 'Сабақ', icon: 'book', tone: 'blue' },
  practice: { label: 'Жаттығу', icon: 'target', tone: 'violet' },
  speaking: { label: 'Speaking', icon: 'mic', tone: 'amber' },
  writing: { label: 'Writing', icon: 'pen', tone: 'green' },
  listening: { label: 'Listening', icon: 'headphones', tone: 'blue' },
  reading: { label: 'Reading', icon: 'bookopen', tone: 'violet' },
  review: { label: 'Қайталау', icon: 'refresh', tone: 'amber' },
  custom: { label: 'Өз тапсырмам', icon: 'star', tone: 'gray' },
};

export const studyDaysFromCount = (n) =>
  ({ 1: [2], 2: [1, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] }[n] || [0, 1, 2, 3, 4]);

const r5 = (n) => Math.max(5, Math.round(n / 5) * 5);

/**
 * @param p {minutes, studyDays:number[], level, focus}
 * @returns task[]
 */
export function generatePlan(p, { startDate = today(), weeks = 2, includePast = false, completed = [] } = {}) {
  const startIdx = Math.max(0, LEVELS.indexOf(p.level));
  let seq = LESSONS.filter((l) => !completed.includes(l.id));
  const pref = seq.filter((l) => LEVELS.indexOf(l.level) >= startIdx);
  if (pref.length) seq = [...pref, ...seq.filter((l) => !pref.includes(l))];

  const base = ['speaking', 'writing', 'listening', 'reading'];
  const rot = p.focus && p.focus !== 'balanced' ? [p.focus, ...base.filter((s) => s !== p.focus), p.focus] : base;
  const m = p.minutes || 20;
  const first = includePast ? startOfWeek(startDate) : startDate;
  const wk = startOfWeek(first);
  const tasks = [];
  let di = 0;

  for (let i = 0; i < weeks * 7 + 7; i++) {
    const date = addDays(wk, i);
    if (date < first) continue;
    if (!(p.studyDays || []).includes(weekdayIdx(date))) continue;
    if (tasks.length && date > addDays(startOfWeek(startDate), weeks * 7 - 1)) break;
    const l = seq[di];
    const mk = (type, title, minutes, tab) => tasks.push({ id: uid('t'), date, type, title, lessonId: l?.id || null, tab: tab || null, minutes, done: false, auto: true });
    if (!l) {
      mk('review', 'Өткен сабақтарды қайталау', m);
      di++;
      continue;
    }
    const skill = rot[di % rot.length];
    const sp = l.exercises.find((e) => e.type === 'speak')?.text;
    const skillTitle = {
      speaking: `Speaking: «${sp || l.title}» дауыстап айт`,
      writing: `Writing: «${l.title}» тақырыбы бойынша сөйлем жаз`,
      listening: `Listening: «${l.title}» бойынша тыңдау тапсырмасы`,
      reading: `Reading: «${l.title}» бойынша мәтін оқы`,
    }[skill];
    if (m <= 15) {
      mk('lesson', `Сабақ: ${l.title}`, Math.min(m, l.minutes));
    } else if (m <= 30) {
      const a = r5(m * 0.6);
      mk('lesson', `Сабақ: ${l.title}`, a);
      mk('practice', `Жаттығу: ${l.title}`, r5(m - a), 'practice');
    } else if (m <= 45) {
      mk('lesson', `Сабақ: ${l.title}`, r5(m * 0.5));
      mk('practice', `Жаттығу: ${l.title}`, r5(m * 0.25), 'practice');
      mk(skill, skillTitle, r5(m * 0.25), 'practice');
    } else {
      mk('lesson', `Сабақ: ${l.title}`, r5(m * 0.4));
      mk('practice', `Жаттығу: ${l.title}`, r5(m * 0.2), 'practice');
      mk(skill, skillTitle, r5(m * 0.2), 'practice');
      mk('review', `Сөздікті қайталау: ${l.title}`, r5(m * 0.2), 'vocab');
    }
    di++;
  }
  return tasks;
}

export const taskStatus = (t, now = today()) => (t.done ? 'done' : t.date < now ? 'missed' : 'todo');
