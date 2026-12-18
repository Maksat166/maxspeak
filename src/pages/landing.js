import { html } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { on, navigate, toast } from '../core/ui.js';
import { store } from '../core/store.js';
import { api } from '../services/api.js';
import { LESSONS, MODULES, LEVEL_INFO, SKILLS } from '../data/curriculum.js';
import { logoFull } from '../components/widgets.js';

const FAQ = [
  ['MaxSpeak кімдерге арналған?', 'Ағылшын тілін нөлден бастағысы келетін адамдарға. Алғашқы нұсқада A0, A1 және A2 деңгейлері бар: алфавиттен бастап күнделікті өмірдегі қарапайым сөйлесуге дейін.'],
  ['AI мұғалім не істейді?', 'Тақырыпты қазақ тілінде түсіндіреді, ағылшынша практика жасатады, жауаптағы қателерді табып, себебін айтады және қосымша жаттығу ұсынады.'],
  ['Күніне қанша уақыт қажет?', 'Күніне 10–60 минут. Бастапқы баптауда өзіңе ыңғайлы уақытты таңдайсың, AI соған сай жоспар құрады.'],
  ['Төрт дағды қалай жаттықтырылады?', 'Әр сабақта Reading, Listening, Speaking және Writing бойынша тапсырмалар бар. Жауаптар автоматты тексеріліп, қателер прогресте сақталады.'],
  ['Бұл — толық нұсқа ма?', 'Жоқ, бұл — MaxSpeak интерфейсінің прототипі. Деректер тек осы браузерде сақталады, AI жауаптары демо режимде.'],
];

const FEATURES = [
  ['bot', 'Жеке AI мұғалім', 'Сұрақтарға жауап береді, қазақша түсіндіреді, ағылшынша практика жасатады.'],
  ['calendar', 'Жеке оқу жоспары', 'Деңгейің, мақсатың және бос уақытың бойынша күнтізбе мен күнделікті тапсырмалар.'],
  ['headphones', '4 тілдік дағды', 'Reading, Listening, Speaking және Writing — бір платформада.'],
  ['target', 'Тест және жаттығулар', 'Таңдау, бос орын толтыру, сөйлем құрау. Жауап бірден тексеріледі.'],
  ['refresh', 'Қатемен жұмыс', 'Қателерің сақталып, AI оларды талдап, қайталау сабағын ұсынады.'],
  ['chart', 'Прогресті бақылау', 'Өткен сабақтар, тест нәтижелері және жоспардың орындалу пайызы.'],
];

const STEPS = [
  ['Тіркел', 'Email арқылы аккаунт аш.'],
  ['Деңгейіңді анықта', 'Мақсатыңды және күніне бөлетін уақытыңды таңда.'],
  ['Жоспарды бекіт', 'AI жоспар ұсынады, сен өзгертіп бекітесің.'],
  ['Оқы және жетіл', 'Сабақ, жаттығу, AI тексеруі, келесі қадам.'],
];

export const landing = {
  name: 'landing',
  title: 'AI мұғаліммен ағылшын тілін үйрен',
  view() {
    const u = store.user;
    const cta = u
      ? `<a class="btn primary lg" href="#/dashboard">Кабинетке өту ${icon('arrow', 18)}</a>`
      : `<a class="btn primary lg" href="#/register">Тегін бастау ${icon('arrow', 18)}</a><button class="btn ghost lg" data-act="demo-login">${icon('play', 16)}Демо көру</button>`;
    return html`<div class="site">
      <header class="l-nav" id="l-nav">
        <div class="wrap l-nav-in">
          <a class="brand" href="#/" aria-label="MaxSpeak"><img src="${logoFull}" alt="MaxSpeak"></a>
          <nav class="l-links" aria-label="Бөлімдер">
            <button data-act="scroll" data-target="how">Қалай жұмыс істейді</button>
            <button data-act="scroll" data-target="features">Мүмкіндіктер</button>
            <button data-act="scroll" data-target="courses">Курстар</button>
            <button data-act="scroll" data-target="faq">Сұрақтар</button>
          </nav>
          <div class="l-actions">
            ${u ? `<a class="btn primary" href="#/dashboard">Кабинет</a>` : `<a class="btn ghost" href="#/login">Кіру</a><a class="btn primary" href="#/register">Тегін бастау</a>`}
          </div>
          <button class="icon-btn l-burger" data-act="toggle-nav" aria-label="Мәзір">${icon('menu', 22)}</button>
        </div>
      </header>

      <section class="hero">
        <div class="wrap hero-grid">
          <div class="hero-copy">
            <span class="eyebrow">${icon('sparkles', 15)}AI мұғаліммен ағылшын тілін нөлден бастап</span>
            <h1>Ағылшын тілін <span class="hl">нөлден</span> бастап, жеке AI мұғалімнің көмегімен үйрен</h1>
            <p class="lead">Қазақша түсіндірме, жеке оқу жоспары және төрт тілдік дағды бойынша жаттығулар. Әр қадамыңды AI бақылап, қателеріңді талдап, келесі сабақты ұсынады.</p>
            <div class="hero-cta">${cta}</div>
            <ul class="hero-points">
              <li>${icon('check', 16)}A0 → A1 → A2 деңгейлері</li><li>${icon('check', 16)}Reading · Listening · Speaking · Writing</li><li>${icon('check', 16)}Қазақша түсіндіру</li>
            </ul>
          </div>
          <div class="hero-visual" aria-hidden="true">
            <div class="mock mock-main">
              <div class="mock-top"><i></i><i></i><i></i></div>
              <div class="mock-hi">Қайырлы күн, Айдана</div>
              <div class="mock-row">
                <div class="mock-card"><span>Жалпы прогресс</span><b>42%</b><div class="bar"><i style="width:42%"></i></div></div>
                <div class="mock-card"><span>Күнделікті мақсат</span><b>20/30 мин</b><div class="bar green"><i style="width:66%"></i></div></div>
              </div>
              <div class="mock-task done">${icon('check', 14)}<span>Сабақ: Numbers 1–20</span></div>
              <div class="mock-task">${icon('mic', 14)}<span>Speaking: Hello! Nice to meet you.</span></div>
            </div>
            <div class="mock mock-chat">
              <div class="bubble me">She have a book.</div>
              <div class="bubble ai"><div class="mini-fix"><s>have</s> <b>has</b></div>she → <b>has</b>. «I / you / we / they» үшін have қолданылады.</div>
            </div>
            <div class="mock mock-badge">${icon('flame', 18)}<b>5</b> күн қатарынан</div>
          </div>
        </div>
      </section>

      <section class="sec" id="how">
        <div class="wrap">
          <div class="sec-head"><span class="eyebrow soft">Қалай жұмыс істейді</span><h2>Төрт қадамда оқуды баста</h2></div>
          <ol class="steps">${STEPS.map((s, i) => `<li><span class="step-n">${i + 1}</span><h3>${s[0]}</h3><p>${s[1]}</p></li>`)}</ol>
        </div>
      </section>

      <section class="sec alt" id="features">
        <div class="wrap">
          <div class="sec-head"><span class="eyebrow soft">Мүмкіндіктер</span><h2>Нөлден A2 деңгейіне дейін қажеттінің бәрі</h2></div>
          <div class="feat-grid">${FEATURES.map((f) => `<article class="feat"><div class="feat-ic">${icon(f[0], 22)}</div><h3>${f[1]}</h3><p>${f[2]}</p></article>`)}</div>
        </div>
      </section>

      <section class="sec">
        <div class="wrap split">
          <div>
            <span class="eyebrow soft">AI мұғалім</span>
            <h2>Қатені тек көрсетпейді, <span class="hl">түсіндіреді</span></h2>
            <p class="lead sm">Сөйлем жазасың, AI қай жерде және неге қателескеніңді көрсетеді, ереже мен қосымша жаттығу береді. Нәтиже профиліңде сақталып, келесі жоспарға қайталау сабағы қосылады.</p>
            <ul class="check-list"><li>${icon('check', 16)}Қазақша түсініктеме, ағылшынша практика</li><li>${icon('check', 16)}Қателердің себебін көрсету</li><li>${icon('check', 16)}Деңгейіңе сай қосымша жаттығулар</li></ul>
          </div>
          <div class="demo-chat" aria-hidden="true">
            <div class="bubble me">I has a brother.</div>
            <div class="bubble ai">
              <div class="fix-card"><div class="fix-row bad">${icon('x', 14)}<span>I <mark>has</mark> a brother.</span></div><div class="fix-row good">${icon('check', 14)}<span>I <mark>have</mark> a brother.</span></div></div>
              <p><b>Неге?</b> «I» тұлғасымен <b>have</b> қолданылады. <b>Has</b> тек he / she / it үшін.</p>
            </div>
            <div class="bubble ai quiz"><b>Жаттығу:</b> My sister ___ a phone.<div class="opts"><span>have</span><span class="ok">has</span></div></div>
          </div>
        </div>
      </section>

      <section class="sec alt">
        <div class="wrap">
          <div class="sec-head"><span class="eyebrow soft">Төрт тілдік дағды</span><h2>Әр сабақта барлық дағды жаттығады</h2></div>
          <div class="skill-grid">${Object.values(SKILLS).map((s) => `<div class="skill-card"><div class="feat-ic">${icon(s.icon, 22)}</div><h3>${s.label}</h3><p>${{ Reading: 'Мәтінді оқып, сұрақтарға жауап бер.', Listening: 'Дыбысты тыңдап, дұрыс жауапты тап.', Speaking: 'Фразаны дауыстап айтып жаттық.', Writing: 'Сөйлем жазып, AI-ға тексерт.' }[s.label]}</p></div>`)}</div>
        </div>
      </section>

      <section class="sec" id="courses">
        <div class="wrap">
          <div class="sec-head"><span class="eyebrow soft">Курстар</span><h2>A0, A1 және A2 деңгейлері</h2></div>
          <div class="course-grid">
            ${['A0', 'A1', 'A2'].map((lv) => {
              const ls = LESSONS.filter((l) => l.level === lv);
              return `<article class="course-card"><div class="cc-top"><span class="badge blue">${lv}</span><span class="muted small">${ls.length} сабақ · ${ls.reduce((a, l) => a + l.minutes, 0)} мин</span></div>
                <h3>${LEVEL_INFO[lv].title}</h3><p class="muted">${LEVEL_INFO[lv].text}</p>
                <ul>${MODULES.filter((m) => m.level === lv).map((m) => `<li>${icon('layers', 16)}${m.title}</li>`)}</ul></article>`;
            })}
          </div>
        </div>
      </section>

      <section class="sec alt" id="faq">
        <div class="wrap narrow">
          <div class="sec-head"><span class="eyebrow soft">Жиі қойылатын сұрақтар</span><h2>Сұрақтарыңа жауап</h2></div>
          <div class="faq">${FAQ.map((f, i) => `<div class="faq-item"><button class="faq-q" data-act="faq" aria-expanded="false">${f[0]}${icon('down', 20)}</button><div class="faq-a"><p>${f[1]}</p></div></div>`)}</div>
        </div>
      </section>

      <section class="cta-band">
        <div class="wrap cta-in">
          <div><h2>Ағылшын тілін бүгін бастайық</h2><p>Тіркелу — 1 минут. Алғашқы жоспарыңды AI бірден құрады.</p></div>
          <div class="hero-cta">${u ? `<a class="btn white lg" href="#/dashboard">Кабинетке өту</a>` : `<a class="btn white lg" href="#/register">Тегін бастау</a><button class="btn outline-w lg" data-act="demo-login">Демо көру</button>`}</div>
        </div>
      </section>

      <footer class="l-foot"><div class="wrap foot-in"><img src="${logoFull}" alt="MaxSpeak" class="foot-logo"><span class="muted small">© 2026 MaxSpeak. UI прототип: деректер осы браузерде сақталады.</span></div></footer>
    </div>`;
  },
};

on('scroll', (el) => {
  document.getElementById('l-nav')?.classList.remove('open');
  document.getElementById(el.dataset.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
on('toggle-nav', () => document.getElementById('l-nav')?.classList.toggle('open'));
on('faq', (el) => {
  const item = el.closest('.faq-item');
  const open = item.classList.toggle('open');
  el.setAttribute('aria-expanded', open);
});
on('demo-login', async (el) => {
  el.disabled = true;
  try {
    const u = await api.signInDemo();
    store.set(u);
    toast('Демо аккаунтқа кірдіңіз');
    navigate('/dashboard');
  } catch {
    el.disabled = false;
    toast('Демо аккаунтқа кіру мүмкін болмады', 'err');
  }
});
