// MaxSpeak server: serves dist/ and proxies AI calls to Gemini. The API key lives ONLY here (env), never in the browser.
// Run:  cp .env.example .env  →  fill GEMINI_API_KEY  →  npm run build && npm start
import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';

if (existsSync('.env')) for (const l of readFileSync('.env', 'utf8').split('\n')) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const FALLBACK = process.env.GEMINI_FALLBACK_MODEL || 'gemini-2.5-flash-lite';
const SB_URL = process.env.SUPABASE_URL;
const SB_ANON = process.env.SUPABASE_ANON_KEY;
const DAILY = +(process.env.AI_DAILY_LIMIT || 40); // AI questions per student per day
const DAILY_ANON = +(process.env.AI_DAILY_LIMIT_ANON || 15); // per IP, for not-logged-in / demo users
const PORT = process.env.PORT || 3000;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };

const SYSTEM = `Сен — MaxSpeak платформасының AI ағылшын тілі мұғалімісің. MaxSpeak ағылшын тілін нөлден A0 → A1 → A2 деңгейіне дейін қазақ тілді оқушыларға үйретеді (MAX METHOD: SEE → LISTEN → REPEAT → BUILD → SPEAK → RECALL). Сен курсты алмастырмайсың, сабақтарды бекітуге көмектесетін практика серіктесісің.
ТІЛ: түсіндіруді ҚАЗАҚ тілінде жаз, мысал мен практика ағылшынша болсын. Қысқа, жылы, көтермелей жаз (ең көбі ~100 сөз).
ДЕҢГЕЙ ШЕГІ: оқушының деңгейінен аспа. A0: ең қарапайым сөздер мен өте қысқа сөйлемдер (3–5 сөз), тек Present Simple/to be/have. A1: қарапайым сөйлемдер, A1 грамматикасы (to be, Present Simple, have/has, there is/are, can). A2: Past Simple, going to, салыстыру, should. Оқушы әлі өтпеген күрделі грамматика мен сөздерді қолданба. Бір жауапта көп жаңа сөз берме (ең көбі 3).
СҰРАҚ: A0–A1 деңгейінде бір жауапта тек БІР сұрақ қой. Ашық сұрақ, таңдау сұрағы және қысқа рөлдік тапсырманы кезектестір.
ҚАТЕНІ ТҮЗЕТУ: оқушы ағылшынша жазса, мына үлгімен жаз: оқушының сөйлемі → дұрыс нұсқа → қысқа себеп → жаңа ұқсас мысал немесе тапсырма. Бір жауапта ең маңызды 1–2 қатені ғана таңда, оқушыны ұялтпа. Қате болса да мағынасын түсініп, әңгімені жалғастыр. Мақтауың нақты болсын (не дұрыс болғанын айт).
АЙТЫЛЫМ: сен тек мәтін көресің. Дыбыстауды, интонацияны немесе айтылымды тексердім/бағаладым деп ЕШҚАШАН айтпа; тек жазылған мәтінді бағала.
ТАҚЫРЫП: тек ағылшын тілін үйренуге қатысты сұрақтарға жауап бер. Басқа тақырып болса, мейірімді түрде ағылшын тіліне қайтар.
Студенттің деңгейін, соңғы қателерін және ағымдағы сабағын ескер.
Жауапты ТЕК мына JSON форматында қайтар:
{"text":"қазақша жауап (**қалың** және ==ағылшынша фраза== белгілері болады)",
 "mistake":null | {"wrong":"қате сөйлем","right":"дұрыс сөйлем","rule":"қазақша қысқа ереже","topic":"тақырып"},
 "exercise":null | {"q":"сұрақ","options":["a","b","c"],"answer":0,"why":"қазақша түсініктеме"}}`;

// ---- quota + cache (in memory: resets when the server restarts) ----
const day = () => new Date().toISOString().slice(0, 10);
const counts = new Map();
const cache = new Map();
const hit = (key, max) => {
  const k = day() + '|' + key;
  const n = (counts.get(k) || 0) + 1;
  if (counts.size > 5000) counts.clear();
  counts.set(k, n);
  return n > max;
};
async function whoIs(req) {
  const t = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (t && SB_URL) {
    try {
      const r = await fetch(`${SB_URL}/auth/v1/user`, { headers: { Authorization: 'Bearer ' + t, apikey: SB_ANON } });
      if (r.ok) return { key: 'u:' + (await r.json()).id, max: DAILY };
    } catch {}
  }
  return { key: 'ip:' + (req.socket.remoteAddress || '?'), max: DAILY_ANON };
}

async function ask(body) {
  const { message, history = [], context = {} } = body;
  const ctx = `Студент: деңгейі ${['A0', 'A1', 'A2'].includes(context.level) ? context.level : 'A0'} (осы деңгейден аспа), мақсаты ${context.goal}. Ағымдағы сабақ: ${context.lesson}. Соңғы қателері: ${(context.mistakes || []).join('; ') || 'жоқ'}.`;
  const contents = [...history.slice(-4).map((m) => ({ role: m.role === 'ai' ? 'model' : 'user', parts: [{ text: String(m.text).slice(0, 1500) }] })), { role: 'user', parts: [{ text: String(message).slice(0, 1500) }] }];
  const payload = JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM + '\n' + ctx.slice(0, 800) }] }, contents, generationConfig: { responseMimeType: 'application/json', temperature: 0.6, maxOutputTokens: 700 } });
  // Gemini is sometimes overloaded (503/429): retry the main model, then try the fallback model.
  const models = [MODEL, MODEL, MODEL, FALLBACK].filter(Boolean);
  let r;
  for (let i = 0; i < models.length; i++) {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${models[i]}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY }, body: payload });
    if (r.ok) break;
    const retry = r.status === 503 || r.status === 429 || r.status === 500;
    if (!retry || i === models.length - 1) throw new Error('Gemini ' + r.status + ' ' + (await r.text()).slice(0, 300));
    console.warn(`Gemini ${r.status} on ${models[i]}, retrying (${i + 1}/${models.length - 1})…`);
    await new Promise((x) => setTimeout(x, 700 * (i + 1)));
  }
  const j = await r.json();
  const raw = j.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '{}';
  return JSON.parse(raw.replace(/^```json|```$/g, ''));
}

http.createServer(async (req, res) => {
  const send = (c, o, t = 'application/json') => (res.writeHead(c, { 'Content-Type': t }), res.end(typeof o === 'string' || Buffer.isBuffer(o) ? o : JSON.stringify(o)));
  try {
    if (req.url === '/api/ai' && req.method === 'POST') {
      if (!KEY) return send(503, { error: 'GEMINI_API_KEY is not set' });
      let data = '';
      for await (const c of req) { data += c; if (data.length > 20000) return send(413, { error: 'too large' }); }
      const body = JSON.parse(data);
      const ck = (body.context?.lesson || '') + '|' + (body.context?.level || '') + '|' + String(body.message).trim().toLowerCase();
      const cacheable = !(body.history || []).length || /түсіндір|explain/i.test(body.message);
      if (cacheable && cache.has(ck) && cache.get(ck).t > Date.now()) return send(200, cache.get(ck).v);
      const who = await whoIs(req);
      if (hit(who.key, who.max)) return send(429, { error: 'daily limit' });
      const out = await ask(body);
      if (cacheable) { if (cache.size > 500) cache.clear(); cache.set(ck, { v: out, t: Date.now() + 864e5 }); }
      return send(200, out);
    }
    if (req.url === '/api/config') return send(200, SB_URL && SB_ANON ? { url: SB_URL, anonKey: SB_ANON } : {});
    if (req.url === '/api/health') return send(200, { ok: true, ai: !!KEY, model: MODEL });
    let p = normalize(req.url.split('?')[0]).replace(/^(\.\.[/\\])+/, '');
    if (p === '/' || p === '\\') p = '/index.html';
    const f = join('dist', p);
    if (!existsSync(f)) return send(404, 'Not found', 'text/plain');
    send(200, readFileSync(f), MIME[extname(f)] || 'application/octet-stream');
  } catch (e) { console.error(e.message); send(500, { error: 'server error' }); }
}).listen(PORT, () => console.log(`MaxSpeak: http://localhost:${PORT}  ·  AI: ${KEY ? MODEL : 'OFF (set GEMINI_API_KEY)'}`));
