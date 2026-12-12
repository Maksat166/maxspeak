// Shared helpers: DOM, dates (Kazakh), text, speech.

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const flat = (v) => (Array.isArray(v) ? v.map(flat).join('') : v === false || v == null ? '' : String(v));
/** Tagged template: arrays are joined, false/null dropped. Does NOT escape – use esc() for user input. */
export const html = (s, ...v) => s.reduce((a, c, i) => a + c + (i < v.length ? flat(v[i]) : ''), '');

export const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const sum = (arr, f = (x) => x) => arr.reduce((a, x) => a + f(x), 0);
export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- dates ----------
export const KK_DAYS_SHORT = ['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жк'];
export const KK_DAYS = ['Дүйсенбі', 'Сейсенбі', 'Сәрсенбі', 'Бейсенбі', 'Жұма', 'Сенбі', 'Жексенбі'];
export const KK_MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];

export const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => ymd(new Date());
export const parseYmd = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (s, n) => {
  const d = parseYmd(s);
  d.setDate(d.getDate() + n);
  return ymd(d);
};
export const weekdayIdx = (s) => (parseYmd(s).getDay() + 6) % 7; // Mon = 0
export const startOfWeek = (s) => addDays(s, -weekdayIdx(s));
export const fmtDate = (s) => {
  const d = parseYmd(s);
  return `${d.getDate()} ${KK_MONTHS[d.getMonth()]}`;
};
export const fmtDateLong = (s) => `${fmtDate(s)}, ${KK_DAYS[weekdayIdx(s)].toLowerCase()}`;
export const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? 'Қайырлы түн' : h < 12 ? 'Қайырлы таң' : h < 18 ? 'Қайырлы күн' : 'Қайырлы кеш';
};

// ---------- text ----------
export const normalize = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[.,!?;:"“”]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Tiny markdown: **bold**, ==english phrase== (clickable, spoken), newlines. */
export const md = (t) =>
  esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/==(.+?)==/g, '<span class="en" data-act="say" data-say="$1" title="Тыңдау">$1</span>')
    .replace(/\n/g, '<br>');

export const initials = (name) =>
  String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

// ---------- speech (browser TTS; replaceable by a real audio service later) ----------
export function say(text, rate = 0.85) {
  try {
    const s = window.speechSynthesis;
    if (!s) return false;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = rate;
    s.speak(u);
    return true;
  } catch {
    return false;
  }
}
