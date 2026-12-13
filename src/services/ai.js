// DEMO AI teacher. Rule based, returns the same message shape a real AI API would.
// To connect a real model: keep askTeacher(message, ctx) → Promise<{text, blocks}> and call the API inside.
import { LESSONS, lessonById, VOCAB_INDEX } from '../data/curriculum.js';
import { delay, uid } from '../core/utils.js';
import { nextLesson, topMistakes } from './progress.js';
import { api } from './api.js';
import { practiceLevel } from './practice.js';

// ---- English error detection (rules) ----
const third = { go: 'goes', do: 'does', watch: 'watches', study: 'studies', have: 'has' };
const s3 = (v) => third[v.toLowerCase()] || v + 's';
const RULES = [
  { re: /\bI\s+has\b/i, fix: () => 'I have', topic: 'Have / Has', lesson: 'a1-have-has', rule: 'I → have. Has тек he / she / it-пен қолданылады.' },
  { re: /\b(he|she|it)\s+have\b/i, fix: (m) => `${m[1]} has`, topic: 'Have / Has', lesson: 'a1-have-has', rule: 'he / she / it → has.' },
  { re: /\b(he|she|it)\s+don'?t\b/i, fix: (m) => `${m[1]} doesn't`, topic: 'Present Simple', lesson: 'a1-present-simple', rule: 'he / she / it → doesn’t (don’t емес).' },
  { re: /\b(he|she|it)\s+(go|do|watch|play|work|like|live|want|need|study|read|drink|eat|speak|get|come|make|take)\b/i, fix: (m) => `${m[1]} ${s3(m[2])}`, topic: 'Present Simple', lesson: 'a1-present-simple', rule: 'he / she / it болса, етістікке -s / -es жалғанады.' },
  { re: /\bI\s+(is|are)\b/i, fix: () => 'I am', topic: 'To be', lesson: 'a1-to-be', rule: 'I → am.' },
  { re: /\b(he|she|it)\s+(am|are)\b/i, fix: (m) => `${m[1]} is`, topic: 'To be', lesson: 'a1-to-be', rule: 'he / she / it → is.' },
  { re: /\b(you|we|they)\s+(is|am)\b/i, fix: (m) => `${m[1]} are`, topic: 'To be', lesson: 'a1-to-be', rule: 'you / we / they → are.' },
  { re: /\bI\s+am\s+agree\b/i, fix: () => 'I agree', topic: 'To be', lesson: 'a1-to-be', rule: 'agree өзі етістік, am қажет емес.' },
  { re: /\bthere\s+(have|has)\b/i, fix: () => 'There is', topic: 'There is / are', lesson: 'a1-there-is', rule: '«Бар екенін» there is / there are айтады.' },
  { re: /\ba\s+(apple|egg|orange|umbrella|animal|hour)\b/i, fix: (m) => `an ${m[1]}`, topic: 'a / an', lesson: 'a0-colors', rule: 'Дауысты дыбыстан бұрын an қолданылады.' },
];

function analyze(text) {
  for (const r of RULES) {
    const m = text.match(r.re);
    if (m) return { wrong: text, right: text.replace(r.re, r.fix(m)), rule: r.rule, topic: r.topic, lesson: r.lesson };
  }
  return null;
}

const isEnglish = (t) => {
  const letters = t.replace(/[^A-Za-zА-Яа-яӘәҒғҚқҢңӨөҰұҮүҺһІі]/g, '');
  const lat = letters.replace(/[^A-Za-z]/g, '').length;
  return letters.length > 0 && lat / letters.length > 0.85 && t.trim().split(/\s+/).length >= 2;
};

// ---- topic intents → lesson ----
const TOPICS = [
  [/have|has|ие бол/i, 'a1-have-has'],
  [/present simple|doesn|әдеттегі/i, 'a1-present-simple'],
  [/there (is|are)|бар екен/i, 'a1-there-is'],
  [/алфавит|alphabet|әріп/i, 'a0-alphabet'],
  [/сан|number|numbers/i, 'a0-numbers'],
  [/түс|colou?r|\ban\b|артикль/i, 'a0-colors'],
  [/отбасы|family|routine|күн тәртібі/i, 'a1-family'],
  [/тағам|food|кафе|order|тапсырыс/i, 'a1-food'],
  [/сәлем|greeting|hello|\bhi\b|қоштас/i, 'a0-greetings'],
  [/таныс|my name|өзім туралы/i, 'a0-introduce'],
  [/this|that|these|those|бұл|анау/i, 'a0-this-that'],
  [/to be|\bam\b|\bis\b|\bare\b|болу етістігі/i, 'a1-to-be'],
];

const quickExercise = (lessonId, skip = 0) => {
  const l = lessonById(lessonId);
  const pool = l.exercises.filter((e) => e.type === 'choice' && !e.passage);
  const e = pool[skip % pool.length] || pool[0];
  return { type: 'exercise', q: e.q, options: e.options, answer: e.answer, why: e.why, lessonId };
};

function explain(lessonId) {
  const l = lessonById(lessonId);
  const rule = l.theory.find((b) => b.type === 'rule');
  const ex = l.examples.slice(0, 2).map(([en, kk]) => `==${en}== — ${kk}`).join('\n');
  return {
    text: `**${l.title}** — ${l.kk}\n\n${l.intro}\n\n${rule ? `**${rule.title}:** ${rule.text}\n\n` : ''}**Мысалдар:**\n${ex}\n\nТөмендегі жаттығуды орындап көр:`,
    blocks: [{ type: 'vocab', items: l.vocab.slice(0, 4).map(([en, kk]) => ({ en, kk })) }, quickExercise(lessonId), { type: 'lesson', lessonId }],
  };
}

export const SUGGESTIONS = ['Have / Has түсіндір', 'Маған жаттығу бер', 'Қателерімді талда', 'Бүгінгі жоспарым қандай?'];

async function demoReply(message, ctx) {
  await delay(900 + Math.random() * 600);
  const t = message.trim();
  const low = t.toLowerCase();

  // 1) grammar mistakes in the student's English
  if (isEnglish(t)) {
    const a = analyze(t);
    if (a) {
      return {
        text: `Жақсы әрекет! Сөйлемде бір қате таптым. Мына жерді қарап көр:`,
        blocks: [{ type: 'mistake', wrong: a.wrong, right: a.right, rule: a.rule, topic: a.topic }, quickExercise(a.lesson, 1), { type: 'lesson', lessonId: a.lesson, label: `«${lessonById(a.lesson).title}» сабағын қайталау` }],
        mistakeTopic: a.topic,
      };
    }
  }

  // 2) commands
  if (/жоспар|plan|бүгін/.test(low)) {
    const tasks = ctx.todayTasks;
    return {
      text: tasks.length
        ? `Бүгінгі жоспарың (${tasks.length} тапсырма):\n${tasks.map((x) => `${x.done ? '✓' : '•'} ${x.title} — ${x.minutes} мин`).join('\n')}\n\nКүнделікті мақсатқа жету үшін алдымен сабақтан баста.`
        : 'Бүгінге тапсырма жоспарланбаған. «Оқу жоспары» бетінен жаңа тапсырма қоса аласың.',
      blocks: [],
    };
  }
  if (/қате|mistake|талда/.test(low)) {
    const top = topMistakes(ctx.user, 3);
    if (!top.length) return { text: 'Әзірге қателерің жоқ. Бірнеше жаттығу орындаңыз, мен қателерді талдап беремін.', blocks: [] };
    const m = top[0].items[0];
    return {
      text: `Ең жиі кездесетін қате тақырыбың — **${top[0].topic}** (${top[0].count} рет). Мысалы:`,
      blocks: [{ type: 'mistake', wrong: String(m.yours), right: String(m.correct), rule: m.why || 'Ережені қайталап көр.', topic: m.topic, label: m.q }, ...(top[0].lessonId ? [{ type: 'lesson', lessonId: top[0].lessonId, label: 'Қайталау сабағына өту' }] : [])],
      mistakeTopic: top[0].topic,
    };
  }
  if (/келесі|next|не оқу/.test(low)) {
    const n = nextLesson(ctx.user);
    return n ? { text: `Келесі сабағың — **${n.title}** (${n.kk}). Шамамен ${n.minutes} минут алады.`, blocks: [{ type: 'lesson', lessonId: n.id }] } : { text: 'Барлық сабақ аяқталды. Қайталау жасауды ұсынамын!', blocks: [] };
  }
  if (/жаттығу|exercise|practice|тест/.test(low)) {
    const top = topMistakes(ctx.user, 1)[0];
    const id = TOPICS.find(([re]) => re.test(low))?.[1] || top?.lessonId || ctx.lessonId;
    const k = (ctx.user.chat.length / 2) | 0;
    return { text: `Мына жаттығуды орындап көр${top ? ` (қателерің көп тақырып бойынша: **${top.topic}**)` : ''}:`, blocks: [quickExercise(id, k), { type: 'lesson', lessonId: id }] };
  }

  // 3) topic explanation
  const topic = TOPICS.find(([re]) => re.test(low));
  if (topic && /түсіндір|explain|не ол|what|қалай|ереже|тақырып|көрсет|\?/.test(low) || (topic && low.split(/\s+/).length <= 3)) return explain(topic[1]);

  // 4) dictionary
  const hit = VOCAB_INDEX.find((v) => v.kk.length > 2 && low.includes(v.kk.split(' ')[0].slice(0, Math.max(3, v.kk.length - 2))) && !/^[0-9]/.test(v.kk));
  const hitEn = VOCAB_INDEX.find((v) => new RegExp(`\\b${v.en}\\b`, 'i').test(low) && low.split(/\s+/).length <= 4);
  if (hitEn) return { text: `==${hitEn.en}== — **${hitEn.kk}**. Дыбыстап көру үшін сөзді бас.`, blocks: [{ type: 'lesson', lessonId: hitEn.lesson, label: 'Сабаққа өту' }] };
  if (hit && /қалай|ағылшын|аудар/.test(low)) return { text: `**${hit.kk}** — ағылшынша ==${hit.en}==.`, blocks: [] };

  if (topic) return explain(topic[1]);

  // 5) English sentence without errors
  if (isEnglish(t)) {
    const follow = ['What is your name?', 'Where are you from?', 'Do you have a brother or a sister?', 'What do you do every day?'];
    return { text: `Керемет! Сөйлемің дұрыс жазылған ✓\n\nЕнді практиканы жалғастырайық. Мына сұраққа ағылшынша жауап бер:\n==${follow[t.length % follow.length]}==`, blocks: [] };
  }

  if (/сәлем|hello|hi\b/.test(low)) return { text: `Сәлем, ${ctx.user.name.split(' ')[0]}! Бүгін не үйренгің келеді? Тақырып таңда немесе ағылшынша сөйлем жаз — мен қателерді түзетемін.`, blocks: [] };

  return {
    text: 'Бұл — демо нұсқа, сондықтан мен белгілі тақырыптар бойынша жауап беремін. Мынадай сұрақтар қоя аласың:\n• «Have / Has түсіндір»\n• «Present Simple не?»\n• «Алма ағылшынша қалай?»\n• ағылшынша сөйлем жаз, мен тексеремін',
    blocks: [],
  };
}

export function greetingMessage(user, lesson) {
  return {
    id: uid('c'),
    role: 'ai',
    t: new Date().toISOString(),
    text: `Сәлем, ${user.name.split(' ')[0]}! Мен — сенің AI мұғалімің.\n\nТақырыпты қазақша түсіндіремін, ағылшынша практика жасатамын және қателеріңді талдаймын.${lesson ? `\n\nКелесі сабағың — **${lesson.title}**. Қалай бастаймыз?` : ''}`,
    blocks: [],
  };
}

/** Short recommendation for the dashboard / progress. */
export function recommend(u) {
  const top = topMistakes(u, 1)[0];
  const n = nextLesson(u);
  if (top && top.count >= 2) {
    const text = `Соңғы жаттығуларда осы тақырып бойынша ${top.count} қате жібердің. 10 минуттық қайталау нәтижені жақсартады.`;
    const title = `«${top.topic}» тақырыбын қайталауды ұсынамын`;
    if (!top.lessonId) return { title, text, cta: { label: 'Практикаға өту', path: '/practice' } }; // practice-only topic (e.g. A2)
    return { title, text, cta: { label: 'Қайталау сабағын ашу', path: `/lesson/${top.lessonId}?tab=practice` }, lessonId: top.lessonId, topic: top.topic };
  }
  if (n) return { title: `Келесі қадам: ${n.title}`, text: `Сабақ шамамен ${n.minutes} минут. Алдымен видео мен теорияны қара, содан кейін жаттығуды орында.`, cta: { label: 'Сабақты бастау', path: `/lesson/${n.id}` }, lessonId: n.id };
  return { title: 'Керемет нәтиже!', text: 'Барлық A0–A1 сабақтары аяқталды. Қателерді қайталап, AI-мен сөйлесу практикасын жалғастыр.', cta: { label: 'AI-мен сөйлесу', path: '/ai' } };
}

// ---- Real AI via our own server (/api/ai → Gemini). Falls back to the demo rules if the server/key is unavailable. ----
export const aiStatus = { live: false };
// Questions the local rules answer well from the student's own data: no API call, no quota used.
const LOCAL_ONLY = new Set(['Have / Has түсіндір', 'Қателерімді талда', 'Бүгінгі жоспарым қандай?']);
export async function askTeacher(message, ctx) {
  if (LOCAL_ONLY.has(message.trim())) return demoReply(message, ctx);
  try {
    const u = ctx.user;
    const l = lessonById(ctx.lessonId);
    const r = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...((t) => (t ? { Authorization: 'Bearer ' + t } : {}))(await api.getToken()) },
      body: JSON.stringify({
        message,
        history: u.chat.slice(-9, -1).map((m) => ({ role: m.role, text: m.text })),
        context: { level: practiceLevel(u), goal: u.profile.goal, lesson: l ? `${l.title} (${l.kk})` : '-', mistakes: u.mistakes.slice(0, 3).map((m) => `${m.topic}: ${m.yours} → ${m.correct}`) },
      }),
    });
    if (r.status === 429) {
      const d = await demoReply(message, ctx);
      return { ...d, text: 'Бүгінгі AI сұрақ лимитіңіз таусылды, ертең жалғасады. Қазір қарапайым демо жауап беремін:\n\n' + d.text };
    }
    if (!r.ok) throw new Error('ai ' + r.status);
    const j = await r.json();
    aiStatus.live = true;
    const blocks = [];
    if (j.mistake?.wrong && j.mistake?.right) blocks.push({ type: 'mistake', wrong: j.mistake.wrong, right: j.mistake.right, rule: j.mistake.rule || '', topic: j.mistake.topic || '' });
    if (j.exercise?.options?.length > 1) blocks.push({ type: 'exercise', q: j.exercise.q, options: j.exercise.options, answer: Math.max(0, Math.min(j.exercise.options.length - 1, +j.exercise.answer || 0)), why: j.exercise.why || '' });
    if (ctx.lessonId) blocks.push({ type: 'lesson', lessonId: ctx.lessonId });
    return { text: String(j.text || 'Жауап алу мүмкін болмады.'), blocks, mistakeTopic: j.mistake?.topic };
  } catch {
    aiStatus.live = false;
    return demoReply(message, ctx);
  }
}
