// Goal feasibility: "I want A2 in N months, M minutes a day" → honest verdict.
// Session model comes from the methodology (40-min lesson + 10 min extra practice).
//   standard : 40 core + 10 extra practice            = 50 min per lesson
//   intensive: extra practice −50%, grammar & review compacted, Speaking 100%  ≈ 41 min per lesson
import { SPEC, MODULES } from '../../tools/spec.mjs';

export const LV = ['A0', 'A1', 'A2'];
export const MIN_STD = 50;
export const MIN_FAST = 41;
export const INTENSIVE_RULE = { extra: '−50%', review: 'қысқа формат (3 минуттық тест)', speaking: '100% (қысқартылмайды)' };

const modLevel = Object.fromEntries(MODULES.map(([id, lv]) => [id, lv]));
const perLevel = { A0: 0, A1: 0, A2: 0 };
SPEC.forEach((s) => perLevel[modLevel[s.module]]++);
export const SESSIONS = perLevel;

/** sessions needed to go from level `from` (inclusive start) to completing level `to` */
export function sessionsFor(from, to) {
  const a = LV.indexOf(from);
  const b = LV.indexOf(to);
  let n = 0;
  for (let i = Math.max(0, a); i <= b; i++) n += perLevel[LV[i]];
  return n;
}

/** @param g {from,to,months(0=no deadline),minutes,days(per week)} */
export function estimate(g) {
  const sessions = sessionsFor(g.from, g.to);
  const std = sessions * MIN_STD;
  const fast = sessions * MIN_FAST;
  const weeks = g.months ? g.months * 4.3 : 0;
  const perWeek = g.minutes * g.days;
  const natural = Math.ceil(std / perWeek / 4.3 * 10) / 10; // months needed in standard mode at this pace
  const naturalFast = Math.ceil(fast / perWeek / 4.3 * 10) / 10;
  const base = { sessions, stdHours: Math.round(std / 6) / 10, fastHours: Math.round(fast / 6) / 10, monthsStd: natural, monthsFast: naturalFast };
  if (!g.months) return { ...base, mode: 'standard', verdict: 'ok', text: `Мерзімсіз режим: осы қарқынмен ≈ ${natural} ай.` };
  const have = weeks * perWeek;
  const needMin = (need) => Math.ceil(need / weeks / g.days / 5) * 5; // min/day for this deadline
  if (have >= std) return { ...base, mode: 'standard', verdict: 'ok', text: `Мерзімге жетеді: стандартты режим (≈ ${natural} ай).` };
  if (have >= fast) return { ...base, mode: 'intensive', verdict: 'tight', minNeeded: needMin(std), text: `Стандартты режимге уақыт жетпейді, бірақ қарқынды режимде жетуге болады (≈ ${naturalFast} ай). Speaking қысқартылмайды, қосымша практика −50%, қайталау қысқа форматта.` };
  return { ...base, mode: 'intensive', verdict: 'no', minNeeded: needMin(fast), monthsNeeded: naturalFast, text: `Бұл мерзімге жетпейді: қарқынды режимде де ≈ ${naturalFast} ай қажет. Күніне ≈ ${needMin(fast)} минут немесе ұзағырақ мерзім таңдау керек.` };
}
