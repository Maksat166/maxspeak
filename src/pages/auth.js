import { html, esc } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { on, onForm, onInput, navigate, toast, rerender, openModal, closeModal } from '../core/ui.js';
import { store } from '../core/store.js';
import { api } from '../services/api.js';
import { logoFull } from '../components/widgets.js';

const st = { error: '', fieldErr: {}, busy: false, show: false, mode: '' };

const side = html`<aside class="auth-side">
  <div class="auth-side-in">
    <h2>Ағылшын тілін AI мұғаліммен нөлден бастап үйрен</h2>
    <ul>
      <li>${icon('check', 18)}<span>Жеке оқу жоспары мен күнтізбе</span></li>
      <li>${icon('check', 18)}<span>Қазақша түсіндіретін AI мұғалім</span></li>
      <li>${icon('check', 18)}<span>Reading, Listening, Speaking, Writing</span></li>
      <li>${icon('check', 18)}<span>Қателерді талдау және прогресс</span></li>
    </ul>
    <div class="auth-quote">${icon('bot', 20)}<p>«Сәлем! Мен сенің AI мұғалімің. Бастайық па?»</p></div>
  </div>
</aside>`;

const field = (name, label, type, ph, extra = '') => html`<div class="field ${st.fieldErr[name] ? 'err' : ''}">
  <label for="f-${name}">${label}</label>
  <div class="input-wrap">${extra}<input id="f-${name}" name="${name}" data-keep="${name}" type="${name.includes('assword') || name === 'confirm' ? (st.show ? 'text' : 'password') : type}" placeholder="${ph}" autocomplete="${name === 'email' ? 'email' : name === 'name' ? 'name' : name === 'confirm' ? 'new-password' : 'current-password'}">
  ${name === 'password' || name === 'confirm' ? `<button type="button" class="eye" data-act="toggle-pass" aria-label="Құпиясөзді көрсету">${icon(st.show ? 'eyeoff' : 'eye', 18)}</button>` : ''}</div>
  ${st.fieldErr[name] ? `<small class="err-text">${st.fieldErr[name]}</small>` : ''}</div>`;

const GOOGLE = `<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>`;
const googleBtn = () => (api.isCloud() ? `<button type="button" class="btn ghost lg block google" data-act="google" ${st.busy ? 'disabled' : ''}>${GOOGLE}Google арқылы жалғастыру</button><div class="divider"><span>немесе email арқылы</span></div>` : '');

function resetState(mode) {
  if (st.mode !== mode) Object.assign(st, { error: '', fieldErr: {}, busy: false, show: false, mode });
}

export const login = {
  name: 'login',
  title: 'Кіру',
  view() {
    resetState('login');
    return html`<div class="auth">
      <section class="auth-main"><div class="auth-card">
        <a class="brand" href="#/" aria-label="MaxSpeak"><img src="${logoFull}" alt="MaxSpeak"></a>
        <h1>Қайта оралғаныңа қуаныштымыз</h1><p class="muted">Оқуыңды тоқтаған жерден жалғастыр.</p>
        ${googleBtn()}
        ${st.error ? `<div class="alert err">${icon('alert', 18)}<span>${st.error}</span></div>` : ''}
        <form data-form="login" novalidate>
          ${field('email', 'Email', 'email', 'name@mail.com')}
          ${field('password', 'Құпиясөз', 'password', 'Құпиясөзіңді енгіз')}
          <div class="row-between"><label class="check-label"><input type="checkbox" checked> Мені есте сақта</label><button type="button" class="link" data-act="forgot">Құпиясөзді ұмыттың ба?</button></div>
          <button class="btn primary lg block" ${st.busy ? 'disabled' : ''}>${st.busy ? 'Кіріп жатыр…' : 'Кіру'}</button>
        </form>
        <div class="divider"><span>немесе</span></div>
        <button class="btn ghost lg block" data-act="demo-login" ${st.busy ? 'disabled' : ''}>${icon('play', 16)}Демо аккаунтпен кіру</button>
        <p class="auth-foot">Аккаунтың жоқ па? <a href="#/register">Тіркелу</a></p>
      </div></section>${side}</div>`;
  },
};

export const register = {
  name: 'register',
  title: 'Тіркелу',
  view() {
    resetState('register');
    return html`<div class="auth">
      <section class="auth-main"><div class="auth-card">
        <a class="brand" href="#/" aria-label="MaxSpeak"><img src="${logoFull}" alt="MaxSpeak"></a>
        <h1>Аккаунт аш</h1><p class="muted">Тіркелу тегін және 1 минут алады.</p>
        ${googleBtn()}
        ${st.error ? `<div class="alert err">${icon('alert', 18)}<span>${st.error}</span></div>` : ''}
        <form data-form="register" novalidate>
          ${field('name', 'Атың', 'text', 'Мысалы: Айдана')}
          ${field('email', 'Email', 'email', 'name@mail.com')}
          ${field('password', 'Құпиясөз', 'password', 'Кемінде 6 таңба')}
          <div class="strength" id="strength"><i></i><i></i><i></i><span>Құпиясөз күші</span></div>
          ${field('confirm', 'Құпиясөзді қайталау', 'password', 'Қайта енгіз')}
          <label class="check-label ${st.fieldErr.terms ? 'err' : ''}"><input type="checkbox" name="terms" data-keep="terms"> Қолдану шарттарымен келісемін</label>
          ${st.fieldErr.terms ? `<small class="err-text">${st.fieldErr.terms}</small>` : ''}
          <button class="btn primary lg block" ${st.busy ? 'disabled' : ''}>${st.busy ? 'Аккаунт ашылып жатыр…' : 'Тіркелу'}</button>
        </form>
        <p class="auth-foot">Аккаунтың бар ма? <a href="#/login">Кіру</a></p>
      </div></section>${side}</div>`;
  },
};

const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

onForm('login', async (f, fd) => {
  const email = String(fd.get('email') || '').trim();
  const password = String(fd.get('password') || '');
  st.fieldErr = {};
  st.error = '';
  if (!validEmail(email)) st.fieldErr.email = 'Дұрыс email енгіз';
  if (!password) st.fieldErr.password = 'Құпиясөзді енгіз';
  if (Object.keys(st.fieldErr).length) return rerender();
  st.busy = true;
  rerender();
  try {
    const u = await api.signIn({ email, password });
    store.set(u);
    st.busy = false;
    toast(`Қош келдің, ${u.name.split(' ')[0]}!`);
    navigate(u.profile.onboarded ? '/dashboard' : '/onboarding');
  } catch {
    st.busy = false;
    st.error = 'Email немесе құпиясөз дұрыс емес. Демо аккаунтты қолданып көр.';
    rerender();
  }
});

onForm('register', async (f, fd) => {
  const name = String(fd.get('name') || '').trim();
  const email = String(fd.get('email') || '').trim();
  const password = String(fd.get('password') || '');
  const confirm = String(fd.get('confirm') || '');
  st.fieldErr = {};
  st.error = '';
  if (name.length < 2) st.fieldErr.name = 'Атыңды енгіз';
  if (!validEmail(email)) st.fieldErr.email = 'Дұрыс email енгіз';
  if (password.length < 6) st.fieldErr.password = 'Құпиясөз кемінде 6 таңба болуы керек';
  if (confirm !== password) st.fieldErr.confirm = 'Құпиясөздер сәйкес емес';
  if (!fd.get('terms')) st.fieldErr.terms = 'Шарттармен келісу қажет';
  if (Object.keys(st.fieldErr).length) return rerender();
  st.busy = true;
  rerender();
  try {
    const u = await api.signUp({ name, email, password });
    store.set(u);
    st.busy = false;
    toast('Аккаунт ашылды!');
    navigate('/onboarding');
  } catch (e) {
    st.busy = false;
    st.error = e.code === 'EMAIL_EXISTS' ? 'Бұл email тіркелген. Жүйеге кіріп көр.' : e.code === 'CONFIRM_EMAIL' ? 'Аккаунт ашылды. Поштаңа келген растау сілтемесін бас, содан кейін кіріп көр.' : 'Қате болды, қайталап көр.';
    rerender();
  }
});

on('google', async () => {
  st.error = '';
  st.busy = true;
  rerender();
  try {
    await api.signInGoogle(); // browser leaves to Google, then returns here
  } catch {
    st.busy = false;
    st.error = 'Google арқылы кіру қосылмаған. Supabase-те Google провайдерін қос.';
    rerender();
  }
});

on('toggle-pass', () => {
  st.show = !st.show;
  rerender();
});

onInput('x', () => {});
document.addEventListener('input', (e) => {
  if (e.target.name === 'password' && document.getElementById('strength')) {
    const v = e.target.value;
    const score = (v.length >= 6) + (v.length >= 9 && /\d/.test(v)) + (/[A-Z]/.test(v) && /[^A-Za-z0-9]/.test(v) || v.length >= 12);
    const el = document.getElementById('strength');
    el.dataset.s = v ? Math.max(1, score) : 0;
  }
});

on('forgot', () =>
  openModal(html`<h3 class="modal-title">Құпиясөзді қалпына келтіру</h3>
    <p class="muted">Email енгіз, біз қалпына келтіру сілтемесін жібереміз (демо).</p>
    <form data-form="forgot"><div class="field"><label for="f-fe">Email</label><div class="input-wrap"><input id="f-fe" name="email" type="email" placeholder="name@mail.com"></div></div>
    <div class="modal-actions"><button type="button" class="btn ghost" data-act="modal-close">Бас тарту</button><button class="btn primary">Жіберу</button></div></form>`)
);
onForm('forgot', async (f, fd) => {
  const email = String(fd.get('email') || '');
  if (!validEmail(email)) return toast('Дұрыс email енгіз', 'err');
  await api.requestPasswordReset(email);
  closeModal();
  toast('Сілтеме жіберілді (демо режим)');
});
