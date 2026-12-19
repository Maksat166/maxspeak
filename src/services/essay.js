// «Эссе дәптері»: AI тақырып береді, жазылған эссені тексереді. AI қолжетімсіз болса — қарапайым ережелі демо-тексеру.
import { store } from '../core/store.js';
import { uid, today } from '../core/utils.js';
import { api } from './api.js';
import { practiceLevel } from './practice.js';

export const WORDS = { A0: [20, 40], A1: [40, 70], A2: [80, 120] };
export const wordCount = (t) => (t.trim().match(/[A-Za-z’'-]+/g) || []).length;

// Тақырыптар банкі (AI жоқ кезде және оффлайн режимде)
const BANK = {
  A0: [
    ['Write about yourself: your name, age and city.', 'Өзің туралы жаз: атың, жасың, қалаң.', ['What is your name?', 'How old are you?', 'Where do you live?'], ['My name is', 'I am']],
    ['Describe your family.', 'Отбасыңды сипатта.', ['Who is in your family?', 'What do they do?'], ['I have', 'My mother is']],
    ['Describe your room.', 'Бөлмеңді сипатта.', ['What is in your room?', 'What colour is it?'], ['There is a', 'My room is']],
    ['Write about your best friend.', 'Ең жақын досың туралы жаз.', ['What is his/her name?', 'How old is he/she?'], ['My friend is', 'He has']],
    ['What can you do? Write about your skills.', 'Не істей аласың? Дағдыларың туралы жаз.', ['Can you swim?', 'Can you cook?'], ['I can', 'I can’t']],
    ['Write about your favourite food.', 'Сүйікті тағамың туралы жаз.', ['What do you like?', 'What colour is it?'], ['I like', 'My favourite food is']],
  ],
  A1: [
    ['Write about your daily routine.', 'Күн тәртібің туралы жаз.', ['What time do you get up?', 'What do you do after work or school?'], ['I usually get up at', 'In the evening, I']],
    ['Describe your house or flat.', 'Үйіңді немесе пәтеріңді сипатта.', ['How many rooms are there?', 'What is your favourite room?'], ['There is', 'My favourite room is']],
    ['Write about your weekend.', 'Демалыс күндерің туралы жаз.', ['What do you do on Saturday?', 'Who do you meet?'], ['At the weekend, I', 'Sometimes I']],
    ['Write about your best friend and what you do together.', 'Досың және бірге не істейтіндерің туралы жаз.', ['What does he/she like?', 'How often do you meet?'], ['We often', 'He likes']],
    ['Write about your favourite place in your city.', 'Қаладағы сүйікті жерің туралы жаз.', ['Where is it?', 'What can you do there?'], ['My favourite place is', 'You can']],
    ['Write about your job or your studies.', 'Жұмысың немесе оқуың туралы жаз.', ['Where do you work or study?', 'What do you like about it?'], ['I work in', 'I study']],
  ],
  A2: [
    ['Write about your last holiday.', 'Соңғы демалысың туралы жаз.', ['Where did you go?', 'What did you do?', 'Did you enjoy it?'], ['Last summer I went to', 'We stayed']],
    ['Write about your plans for next year.', 'Келесі жылғы жоспарларың туралы жаз.', ['What are you going to do?', 'Why is it important?'], ['Next year I am going to', 'I think I will']],
    ['Compare two cities or two places you know.', 'Өзің білетін екі қаланы немесе жерді салыстыр.', ['Which is bigger?', 'Which do you like more, and why?'], ['… is bigger than', 'I prefer … because']],
    ['Write about a person you admire.', 'Сүйсінетін адамың туралы жаз.', ['Who is he/she?', 'What is he/she like?', 'Why do you admire him/her?'], ['I admire … because', 'She is very']],
    ['What do you do to stay healthy? Give advice.', 'Денсаулық үшін не істейсің? Кеңес бер.', ['What do you eat?', 'What should people do?'], ['You should', 'I try to']],
    ['Write about technology in your life.', 'Өміріңдегі технология туралы жаз.', ['What do you use every day?', 'Is it useful? Why?'], ['I use my phone to', 'In my opinion']],
  ],
};

export function localTopic(level, previous = []) {
  const all = BANK[level] || BANK.A0;
  const fresh = all.filter((t) => !previous.includes(t[0]));
  const t = (fresh.length ? fresh : all)[Math.floor(Math.random() * (fresh.length || all.length))];
  const [mn, mx] = WORDS[level] || WORDS.A0;
  return { topic: t[0], kk: t[1], hints: t[2], starters: t[3], min: mn, max: mx, demo: true };
}

const headers = async () => ({ 'Content-Type': 'application/json', ...((t) => (t ? { Authorization: 'Bearer ' + t } : {}))(await api.getToken()) });

export async function fetchTopic(u = store.user) {
  const level = practiceLevel(u);
  const previous = (u.essays || []).slice(0, 8).map((e) => e.topic);
  try {
    const r = await fetch('/api/essay', { method: 'POST', headers: await headers(), body: JSON.stringify({ action: 'topic', level, previous }) });
    if (!r.ok) throw new Error(r.status);
    const o = await r.json();
    if (!o.topic) throw new Error('empty');
    return { ...o, live: true };
  } catch {
    return localTopic(level, previous);
  }
}

// ───────── Демо-тексеру: тек нақты, сенімді ережелер ─────────
const RULES = [
  { re: /\bi\b(?!['’])/g, fix: () => 'I', rule: 'Ағылшынша «I» (мен) әрқашан бас әріппен жазылады.', topic: 'Бас әріп', test: (m) => m === 'i' },
  { re: /\bI am (student|teacher|doctor|nurse|engineer|driver|manager|cook)\b/gi, fix: (m, w) => `I am a ${w}`, rule: 'Мамандық алдында артикль қажет: a/an.', topic: 'Артикль' },
  { re: /\b(He|She|It|he|she|it) (go|have|like|play|work|live|study|watch|eat|drink|want|need|read|speak|get|do|love|make|take|help)\b/g, fix: (m, p, v) => `${p} ${{ go: 'goes', have: 'has', study: 'studies', do: 'does', watch: 'watches' }[v] || v + 's'}`, rule: 'he/she/it-пен Present Simple-де етістікке -s/-es қосылады.', topic: 'Present Simple 3-жақ' },
  { re: /\b(doesn't|does not|don't|do not) (?:to )?(goes|has|likes|plays|works|lives|studies|watches|eats|drinks|wants|needs)\b/gi, fix: (m, a, v) => `${a} ${{ goes: 'go', has: 'have', studies: 'study', watches: 'watch' }[v.toLowerCase()] || v.replace(/s$/, '')}`, rule: "doesn't/don't-тан кейін етістік бастапқы түрде тұрады (-s жоқ).", topic: 'Болымсыз сөйлем' },
  { re: /\bpeoples\b/gi, fix: () => 'people', rule: 'people — көпше түрі өзі (peoples емес).', topic: 'Көпше түр' },
  { re: /\bmore better\b/gi, fix: () => 'better', rule: 'better — өзі салыстырмалы шырай, more қажет емес.', topic: 'Салыстырмалы шырай' },
  { re: /\bI am agree\b/gi, fix: () => 'I agree', rule: 'agree өзі етістік: «I agree».', topic: 'Етістік' },
  { re: /\bI have (\d+) years?( old)?\b/gi, fix: (m, n) => `I am ${n} years old`, rule: 'Жасты айтқанда have емес, am/is/are қолданылады: I am 20 years old.', topic: 'Жас' },
];

export function localReview(text, level) {
  const mistakes = [];
  let corrected = text;
  for (const r of RULES) {
    corrected = corrected.replace(r.re, (...a) => {
      const m = a[0];
      if (r.test && !r.test(m)) return m;
      const right = r.fix(...a);
      if (right !== m) mistakes.push({ wrong: m, right, rule: r.rule, topic: r.topic });
      return right;
    });
  }
  // Сөйлем басындағы кіші әріп және соңғы нүкте
  const t0 = corrected.trimStart();
  if (/^[a-z]/.test(t0)) {
    const fixed = t0[0].toUpperCase() + t0.slice(1);
    mistakes.push({ wrong: t0.slice(0, 12), right: fixed.slice(0, 12), rule: 'Сөйлем бас әріппен басталады.', topic: 'Бас әріп' });
    corrected = fixed;
  }
  if (!/[.!?]["')]*\s*$/.test(corrected.trim())) {
    mistakes.push({ wrong: '…' + corrected.trim().slice(-12), right: '…' + corrected.trim().slice(-12) + '.', rule: 'Сөйлем нүктемен аяқталады.', topic: 'Тыныс белгілері' });
    corrected = corrected.trim() + '.';
  }
  const n = wordCount(text);
  const [mn, mx] = WORDS[level] || WORDS.A0;
  const errs = mistakes.length;
  const sentences = (text.match(/[.!?]/g) || []).length;
  return {
    demo: true,
    praise: n >= mn ? `Жарайсың! ${n} сөз жаздың — көлем жеткілікті.` : `Бастағаның жақсы. Тағы ${mn - n} сөз қоссаң, көлем жеткілікті болады.`,
    mistakes: mistakes.slice(0, 6),
    corrected,
    criteria: {
      task: n >= mn ? 3 : n >= mn / 2 ? 2 : 1,
      vocabulary: new Set((text.toLowerCase().match(/[a-z']+/g) || [])).size >= mn * 0.6 ? 3 : 2,
      grammar: errs === 0 ? 3 : errs <= 2 ? 2 : 1,
      coherence: sentences >= 3 && /\b(and|but|because|so|then|also)\b/i.test(text) ? 3 : sentences >= 3 ? 2 : 1,
    },
    next: n > mx ? `Көлемді ${mx} сөзге дейін қысқартып көр: ең маңызды ойды қалдыр.` : /\b(and|but|because|so)\b/i.test(text) ? 'Әр сөйлемге бір нақты мәлімет қосып көр (қашан? қайда? неге?).' : 'Сөйлемдерді and, but, because арқылы жалғап көр.',
  };
}

export async function reviewEssay(u, topic, text) {
  const level = practiceLevel(u);
  try {
    const r = await fetch('/api/essay', { method: 'POST', headers: await headers(), body: JSON.stringify({ action: 'review', level, topic, text }) });
    if (r.status === 429) return { ...localReview(text, level), limit: true };
    if (!r.ok) throw new Error(r.status);
    const o = await r.json();
    if (!o.corrected && !o.praise) throw new Error('empty');
    return { ...o, live: true };
  } catch {
    return localReview(text, level);
  }
}

export function saveEssay(topic, text, review) {
  const id = uid('es');
  store.commit((u) => {
    u.essays = u.essays || [];
    u.essays.unshift({ id, date: today(), level: practiceLevel(u), topic: topic.topic, kk: topic.kk || '', text, words: wordCount(text), review });
    u.essays = u.essays.slice(0, 40);
    u.mistakes = u.mistakes || [];
    for (const m of review.mistakes || []) u.mistakes.unshift({ id: uid('m'), lessonId: '', topic: m.topic || 'Эссе', q: 'Эссе: ' + m.wrong, yours: m.wrong, correct: m.right, why: m.rule || '', date: today() });
    u.mistakes = u.mistakes.slice(0, 200);
    u.essayDraft = null;
  }, { silent: true });
  return id;
}
