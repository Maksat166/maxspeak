// «Практика» бөлімінің прогресі. Тек нақты жауап берілген тапсырма ғана есептеледі.
import { store } from '../core/store.js';
import { today, uid } from '../core/utils.js';
import { PR_LEVELS, PR_SKILLS, PRACTICE } from '../data/practice.js';

// тақырып → байланысты сабақ (қате талдауындағы «Қайталау» сілтемесі үшін)
const TOPIC_LESSON = {
  Alphabet: 'a0-alphabet', Greetings: 'a0-greetings', 'My name is…': 'a0-introduce', Numbers: 'a0-numbers', Colors: 'a0-colors', 'This / That': 'a0-this-that',
  'Have / Has': 'a1-have-has', 'Daily routine': 'a1-present-simple', 'Present Simple': 'a1-present-simple', Family: 'a1-family', Food: 'a1-food', 'There is / There are': 'a1-there-is',
};

const SELF = new Set(['repeat', 'say']); // айтылымды автоматты тексермейміз: оқушы өзі белгілейді
export const isSelfCheck = (t) => SELF.has(t.type);

export function practiceLevel(u = store.user) {
  const l = u.practice?.level;
  if (PR_LEVELS.includes(l)) return l;
  return PR_LEVELS.includes(u.profile?.level) ? u.profile.level : 'A0';
}

export function setPracticeLevel(level) {
  if (!PR_LEVELS.includes(level)) return;
  store.commit((u) => {
    (u.practice ||= { level: null, tasks: {}, stats: {} }).level = level;
  }, { silent: true });
}

/** Деңгей мен дағды бойынша тапсырмалар: басқа деңгей ешқашан араласпайды. */
export const tasksFor = (level, skill) => (PRACTICE[level]?.[skill] || []).filter((t) => t.level === level && t.skill === skill);

export function skillStats(level, skill, u = store.user) {
  const tasks = tasksFor(level, skill);
  const rec = u.practice?.tasks || {};
  const done = tasks.filter((t) => rec[t.id]).length;
  const redo = tasks.filter((t) => rec[t.id] && !rec[t.id].self && !rec[t.id].ok);
  const st = u.practice?.stats?.[`${level}.${skill}`];
  return {
    total: tasks.length,
    done,
    redo,
    pct: st && st.a ? Math.round((st.c / st.a) * 100) : null, // тек автоматты тексерілген жауаптар
    last: st?.last || null,
    self: tasks.length > 0 && tasks.every(isSelfCheck),
  };
}

export function levelStats(level, u = store.user) {
  const sk = Object.keys(PR_SKILLS).map((s) => skillStats(level, s, u));
  const total = sk.reduce((a, x) => a + x.total, 0);
  const done = sk.reduce((a, x) => a + x.done, 0);
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

/** Бір тапсырманың нәтижесін сақтау. r = {ok, yours, correct, label} */
export function recordAnswer(task, r) {
  const self = isSelfCheck(task);
  store.commit((u) => {
    const p = (u.practice ||= { level: null, tasks: {}, stats: {} });
    p.tasks ||= {};
    p.stats ||= {};
    const rec = (p.tasks[task.id] ||= { n: 0 });
    rec.n++;
    rec.ok = r.ok;
    rec.at = today();
    if (self) rec.self = true;
    else {
      const st = (p.stats[`${task.level}.${task.skill}`] ||= { a: 0, c: 0 });
      st.a++;
      if (r.ok) st.c++;
      st.last = today();
      const sk = u.progress.skills[task.skill];
      sk.t++;
      if (r.ok) sk.c++;
      if (!r.ok)
        u.mistakes = [{ id: uid('m'), lessonId: TOPIC_LESSON[task.topic] || '', topic: task.topic, q: r.label, yours: r.yours, correct: r.correct, why: task.why || '', date: today() }, ...u.mistakes].slice(0, 60);
    }
    if (self) (p.stats[`${task.level}.${task.skill}`] ||= { a: 0, c: 0 }).last = today();
  }, { silent: true });
}

/** Сессия соңында белсенділікті (минут, XP) қосу. */
export function logSession(correct, answered) {
  if (!answered) return;
  store.commit((u) => {
    const key = 'p:' + today();
    const m = Math.max(2, answered);
    const ex = u.activity.find((a) => a.key === key);
    if (ex) {
      ex.minutes += m;
      ex.xp += correct * 10;
    } else u.activity.push({ key, date: today(), minutes: m, xp: correct * 10 });
  }, { silent: true });
}
