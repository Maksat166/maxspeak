// «Эссе дәптері»: тақырып алу → жазу → AI тексеруі → тарих.
import { html, esc } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { store } from '../core/store.js';
import { shell } from '../components/layout.js';
import { badge, pageHead, empty } from '../components/widgets.js';
import { practiceLevel } from '../services/practice.js';
import { WORDS, wordCount, fetchTopic, reviewEssay, saveEssay } from '../services/essay.js';
import { on, onInput, rerender, toast } from '../core/ui.js';

const E = { uid: null, view: 'home', topic: null, text: '', busy: '', result: null, openId: null };
const CRIT = [['task', 'Тапсырма'], ['vocabulary', 'Сөздік'], ['grammar', 'Грамматика'], ['coherence', 'Байланыс']];
const LABEL = ['', 'Жұмыс істе', 'Орташа', 'Жақсы'];
const dots = (n) => `<span class="es-dots" aria-label="${LABEL[n]}">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

function sync(u) {
  if (E.uid !== u.id) Object.assign(E, { uid: u.id, view: 'home', topic: null, text: '', busy: '', result: null, openId: null });
}

function home(u) {
  const list = u.essays || [];
  const draft = u.essayDraft;
  const total = list.reduce((a, e) => a + e.words, 0);
  const lv = practiceLevel(u);
  const [mn, mx] = WORDS[lv];
  return html`
    ${pageHead('Эссе дәптері', 'AI деңгейіңе сай тақырып береді, жазғаныңды тексеріп, қателерді түсіндіреді.')}
    <div class="card es-hero">
      <div><span class="badge blue lg">${lv}</span><h3>Жаңа эссе: ${mn}–${mx} сөз</h3>
        <p class="muted">Тақырыпты AI таңдайды. Қателерің Қате дәптеріне де түседі.</p></div>
      <div class="btn-row">
        ${draft ? `<button class="btn primary" data-act="es-resume">${icon('edit', 18)}Жалғастыру</button>` : ''}
        <button class="btn ${draft ? 'soft' : 'primary'}" data-act="es-new" ${E.busy ? 'disabled' : ''}>${E.busy === 'topic' ? 'Тақырып іздеуде…' : `${icon('sparkles', 18)}Жаңа тақырып`}</button>
      </div>
    </div>
    <div class="grid-3 es-stats">
      <div class="card stat"><b>${list.length}</b><span class="muted small">эссе жазылды</span></div>
      <div class="card stat"><b>${total}</b><span class="muted small">сөз жазылды</span></div>
      <div class="card stat"><b>${list.length ? Math.round((list.reduce((a, e) => a + (e.review?.criteria?.grammar || 2), 0) / list.length) * 10) / 10 : '–'}/3</b><span class="muted small">грамматика (орташа)</span></div>
    </div>
    <h3 class="es-h">Менің дәптерім</h3>
    ${list.length ? `<div class="es-list">${list.map((e) => `<button class="card es-row" data-act="es-open" data-id="${e.id}"><span class="es-date">${esc(e.date)}</span><span class="es-t"><b>${esc(e.topic)}</b><small class="muted">${e.words} сөз · ${(e.review?.mistakes || []).length} қате${e.review?.demo ? ' · демо-тексеру' : ''}</small></span>${dots(e.review?.criteria?.grammar || 2)}${icon('right', 18)}</button>`)}</div>` : empty('pen', 'Дәптер әлі бос', 'Алғашқы эссеңді жазып көр: 20–40 сөздің өзі жеткілікті.')}`;
}

function write(u) {
  const t = E.topic;
  const n = wordCount(E.text);
  const ok = n >= 5;
  return html`
    <button class="btn ghost sm" data-act="es-home">${icon('arrowback', 16)}Дәптерге оралу</button>
    <div class="card es-topic">
      <div class="row-between"><span class="badge blue">${practiceLevel(u)}</span>${t.demo ? badge('Дайын тақырып', 'gray') : badge('AI тақырыбы', 'green')}</div>
      <h2>${esc(t.topic)}</h2><p class="muted">${esc(t.kk)}</p>
      ${t.hints?.length ? `<div class="chips es-hints">${t.hints.map((h) => `<span class="chip">${esc(h)}</span>`)}</div>` : ''}
    </div>
    <div class="card es-edit">
      <textarea class="write-in es-area" id="es-text" rows="10" data-input="es-text" data-keep="es-text" placeholder="Ағылшынша жаз…" spellcheck="false" autocapitalize="sentences">${esc(E.text)}</textarea>
      <div class="es-bar"><span id="es-count" class="es-count ${n >= t.min && n <= t.max ? 'good' : ''}">${n} / ${t.min}–${t.max} сөз</span>
        <div class="es-starters">${(t.starters || []).map((s) => `<button class="chip-btn" data-act="es-starter" data-s="${esc(s)}">${esc(s)}…</button>`)}</div></div>
      <div class="btn-row">
        <button class="btn primary" id="es-submit" data-act="es-check" ${ok && !E.busy ? '' : 'disabled'}>${E.busy === 'review' ? 'Тексеріліп жатыр…' : `${icon('check', 18)}Тексеру`}</button>
        <button class="btn soft" data-act="es-new" ${E.busy ? 'disabled' : ''}>Басқа тақырып</button>
      </div>
      <p class="muted small">Тек мәтіннің грамматикасы мен сөздігі тексеріледі. Бұл — оқу көмекшісі, ресми бағалау емес.</p>
    </div>`;
}

function mistakes(list) {
  return list.length
    ? `<div class="es-mistakes">${list.map((m) => `<div class="es-m"><div class="cmp"><div class="cmp-no">${icon('x', 16)}<span>${esc(m.wrong)}</span></div><div class="cmp-yes">${icon('check', 16)}<span>${esc(m.right)}</span></div></div><p class="muted small">${esc(m.rule)}${m.topic ? ` · <b>${esc(m.topic)}</b>` : ''}</p></div>`).join('')}</div>`
    : '<p class="muted">Айқын қате табылмады. Жарайсың!</p>';
}

function resultView(topicText, text, r, { saved = true } = {}) {
  return html`
    <button class="btn ghost sm" data-act="es-home">${icon('arrowback', 16)}Дәптерге оралу</button>
    <div class="card"><div class="row-between"><h3>${esc(topicText)}</h3>${r.demo ? badge('Демо-тексеру: қарапайым ережелер', 'amber') : badge('AI тексерді', 'green')}</div>
      ${r.limit ? '<p class="muted small">Бүгінгі AI лимитің таусылды, сондықтан қарапайым тексеру жасалды.</p>' : ''}
      ${r.demo && !r.limit ? '<p class="muted small">AI-сервер қосылмаған: тек нақты қателер (I, артикль, -s, нүкте) тексерілді. Толық тексеру үшін AI қосулы болуы керек.</p>' : ''}
      <div class="es-crit">${CRIT.map(([k, t]) => `<div><span>${t}</span>${dots(r.criteria?.[k] || 2)}</div>`)}</div>
      ${r.praise ? `<p class="es-praise">${icon('smile', 18)}${esc(r.praise)}</p>` : ''}</div>
    <div class="card"><h3>Қателер мен түзетулер</h3>${mistakes(r.mistakes || [])}
      ${(r.mistakes || []).length && saved ? '<p class="muted small">Бұл қателер Қате дәптеріңе қосылды.</p>' : ''}</div>
    <div class="grid-2">
      <div class="card"><h3>Сенің мәтінің</h3><p class="es-text">${esc(text)}</p></div>
      <div class="card"><h3>Түзетілген нұсқа</h3><p class="es-text">${esc(r.corrected || text)}</p></div>
    </div>
    ${r.next ? `<div class="card es-next">${icon('bulb', 20)}<div><b>Келесі кеңес</b><p>${esc(r.next)}</p></div></div>` : ''}
    <div class="btn-row"><button class="btn primary" data-act="es-new" ${E.busy ? 'disabled' : ''}>${icon('sparkles', 18)}Жаңа эссе</button><button class="btn soft" data-act="es-home">Дәптерге оралу</button></div>`;
}

export const essay = {
  name: 'essay',
  title: 'Эссе дәптері',
  view() {
    const u = store.user;
    sync(u);
    let body;
    if (E.view === 'write' && E.topic) body = write(u);
    else if (E.view === 'result' && E.result) body = resultView(E.result.topic, E.result.text, E.result.review);
    else if (E.view === 'open') {
      const e = (u.essays || []).find((x) => x.id === E.openId);
      body = e ? resultView(e.topic, e.text, e.review || {}, { saved: false }) : home(u);
    } else body = home(u);
    return shell('essay', body, { title: 'Эссе дәптері' });
  },
};

const setDraft = () => store.commit((u) => { u.essayDraft = E.topic && E.text ? { topic: E.topic, text: E.text } : E.topic ? { topic: E.topic, text: '' } : null; }, { silent: true });

on('es-home', () => { E.view = 'home'; rerender(); });
on('es-open', (el) => { E.view = 'open'; E.openId = el.dataset.id; rerender(); });
on('es-resume', () => {
  const d = store.user.essayDraft;
  if (d) Object.assign(E, { topic: d.topic, text: d.text, view: 'write' });
  rerender();
});
on('es-new', async () => {
  if (E.busy) return;
  E.busy = 'topic';
  rerender();
  try {
    E.topic = await fetchTopic();
    E.text = '';
    E.view = 'write';
    setDraft();
  } finally {
    E.busy = '';
    rerender();
  }
});
on('es-starter', (el) => {
  const s = el.dataset.s;
  E.text = (E.text ? E.text.trimEnd() + ' ' : '') + s + ' ';
  setDraft();
  rerender();
  const ta = document.getElementById('es-text');
  ta?.focus();
  ta?.setSelectionRange(ta.value.length, ta.value.length);
});
onInput('es-text', (el) => {
  E.text = el.value;
  const n = wordCount(E.text);
  const c = document.getElementById('es-count');
  if (c && E.topic) {
    c.textContent = `${n} / ${E.topic.min}–${E.topic.max} сөз`;
    c.classList.toggle('good', n >= E.topic.min && n <= E.topic.max);
  }
  const b = document.getElementById('es-submit');
  if (b) b.disabled = n < 5 || !!E.busy;
  setDraft();
});
on('es-check', async () => {
  if (E.busy || wordCount(E.text) < 5) return;
  E.busy = 'review';
  rerender();
  const text = E.text.trim();
  const topic = E.topic;
  try {
    const review = await reviewEssay(store.user, topic.topic, text);
    saveEssay(topic, text, review);
    E.result = { topic: topic.topic, text, review };
    E.view = 'result';
    E.topic = null;
    E.text = '';
  } catch {
    toast('Тексеру кезінде қате шықты. Қайта көр.', 'err');
  } finally {
    E.busy = '';
    rerender();
  }
});
