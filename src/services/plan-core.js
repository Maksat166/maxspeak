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
 * Queue model: every lesson becomes 4 atomic parts that are poured into each study day's minute budget.
 * standard : lesson 18 · speaking 12 · review 5 · extra practice 10
 * intensive: lesson 16 (grammar shortened) · speaking 12 (never cut) · quick test 3 · extra practice 5 (−50%)
 * @param p {minutes, studyDays:number[], level, target?, focus, mode?}
 */
export function generatePlan(p, { startDate = today(), weeks = 2, includePast = false, completed = [] } = {}) {
  const startIdx = Math.max(0, LEVELS.indexOf(p.level));
  const endIdx = p.target ? Math.max(startIdx, LEVELS.indexOf(p.target)) : LEVELS.length - 1;
  let seq = LESSONS.filter((l) => !completed.includes(l.id));
  const pref = seq.filter((l) => LEVELS.indexOf(l.level) >= startIdx && LEVELS.indexOf(l.level) <= endIdx);
  seq = pref.length ? pref : seq;

  const fast = p.mode === 'intensive';
  const base = ['speaking', 'writing', 'listening', 'reading'];
  const rot = p.focus && p.focus !== 'balanced' ? [p.focus, ...base.filter((s) => s !== p.focus), p.focus] : base;
  const m = p.minutes || 20;
  const first = includePast ? startOfWeek(startDate) : startDate;
  const wk = startOfWeek(first);
  const tasks = [];

  // build the queue lazily, lesson by lesson
  let li = 0;
  let queue = [];
  const refill = () => {
    const l = seq[li];
    if (!l) {
      queue.push({ type: 'review', title: 'Өткен сабақтарды қайталау', lessonId: null, tab: null, rem: 15 });
      li++;
      return;
    }
    const skill = rot[li % rot.length];
    const sp = l.exercises.find((e) => e.type === 'speak')?.text;
    const extraTitle = {
      speaking: `Қосымша Speaking: «${l.title}»`,
      writing: `Қосымша Writing: «${l.title}» бойынша сөйлем жаз`,
      listening: `Қосымша Listening: «${l.title}»`,
      reading: `Қосымша Reading: «${l.title}»`,
    }[skill];
    if (l.kind === 'review' || l.kind === 'exam') {
      queue.push({ type: l.kind === 'exam' ? 'practice' : 'review', title: `${l.kind === 'exam' ? 'Емтихан' : 'Қайталау'}: ${l.title}`, lessonId: l.id, tab: 'practice', rem: Math.min(l.minutes, 30) });
    } else {
      queue.push({ type: 'lesson', title: `Сабақ: ${l.title}`, lessonId: l.id, tab: null, rem: fast ? 16 : 18 });
      queue.push({ type: 'speaking', title: `Speaking: «${sp || l.title}» дауыстап айт`, lessonId: l.id, tab: 'practice', rem: 12 });
      queue.push({ type: 'review', title: fast ? `Жылдам тест (3 мин): ${l.title}` : `Қайталау: ${l.title}`, lessonId: l.id, tab: 'vocab', rem: fast ? 3 : 5 });
      queue.push({ type: skill, title: extraTitle, lessonId: l.id, tab: 'practice', rem: fast ? 5 : 10 });
    }
    li++;
  };

  for (let i = 0; i < weeks * 7 + 7; i++) {
    const date = addDays(wk, i);
    if (date < first) continue;
    if (!(p.studyDays || []).includes(weekdayIdx(date))) continue;
    if (tasks.length && date > addDays(startOfWeek(startDate), weeks * 7 - 1)) break;
    let budget = m;
    while (budget >= 5) {
      if (!queue.length) refill();
      const it = queue[0];
      const take = Math.min(it.rem, budget);
      tasks.push({ id: uid('t'), date, type: it.type, title: it.rem > take || it.taken ? `${it.title} (${it.taken ? 'жалғасы' : '1-бөлім'})` : it.title, lessonId: it.lessonId, tab: it.tab, minutes: take, done: false, auto: true });
      it.rem -= take;
      it.taken = true;
      budget -= take;
      if (it.rem <= 0) queue.shift();
    }
  }
  return tasks;
}

export const taskStatus = (t, now = today()) => (t.done ? 'done' : t.date < now ? 'missed' : 'todo');
