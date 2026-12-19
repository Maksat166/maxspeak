import './styles/main.css';
import { store } from './core/store.js';
import { actions, forms, inputs, changes, setRenderer, rerender, navigate, closeModal, on, toast } from './core/ui.js';
import { api } from './services/api.js';
import { landing } from './pages/landing.js';
import { login, register } from './pages/auth.js';
import { onboarding } from './pages/onboarding.js';
import { dashboard } from './pages/dashboard.js';
import { courses } from './pages/courses.js';
import { lesson } from './pages/lesson.js';
import { practice } from './pages/practice.js';
import { essay } from './pages/essay.js';
import { aiTeacher } from './pages/ai-teacher.js';
import { planner } from './pages/planner.js';
import { progress } from './pages/progress.js';
import { profile } from './pages/profile.js';

// Templates interpolate arrays of HTML strings everywhere; make that join without commas.
Array.prototype.toString = function () {
  return this.join('');
};

// path pattern → {page, access: 'public' | 'guest' | 'auth'}
const ROUTES = [
  ['/', landing, 'public'],
  ['/login', login, 'guest'],
  ['/register', register, 'guest'],
  ['/onboarding', onboarding, 'auth'],
  ['/dashboard', dashboard, 'auth'],
  ['/courses', courses, 'auth'],
  ['/lesson/:id', lesson, 'auth'],
  ['/practice', practice, 'auth'],
  ['/essay', essay, 'auth'],
  ['/ai', aiTeacher, 'auth'],
  ['/planner', planner, 'auth'],
  ['/progress', progress, 'auth'],
  ['/profile', profile, 'auth'],
];

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs = ''] = raw.split('?');
  const query = Object.fromEntries(new URLSearchParams(qs));
  for (const [pattern, page, access] of ROUTES) {
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '/?$');
    const m = path.match(re);
    if (m) return { path, query, page, access, params: Object.fromEntries(keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
  }
  return { path: '/', query, page: landing, access: 'public', params: {} };
}

const app = () => document.getElementById('app');
let lastPath = null;

function captureKeep() {
  const vals = {};
  document.querySelectorAll('[data-keep]').forEach((el) => {
    const k = el.dataset.keep;
    vals[k] = el.type === 'checkbox' ? el.checked : el.value;
  });
  const a = document.activeElement;
  return { vals, focus: a && a.dataset && a.dataset.keep ? { k: a.dataset.keep, s: a.selectionStart, e: a.selectionEnd } : null };
}
function restoreKeep({ vals, focus }) {
  document.querySelectorAll('[data-keep]').forEach((el) => {
    const k = el.dataset.keep;
    if (k in vals) {
      if (el.type === 'checkbox') el.checked = vals[k];
      else el.value = vals[k];
    }
  });
  if (focus) {
    const el = document.querySelector(`[data-keep="${focus.k}"]`);
    if (el) {
      el.focus();
      try {
        el.setSelectionRange(focus.s, focus.e);
      } catch {}
    }
  }
}

function render() {
  const r = parseHash();
  const u = store.user;
  // guards
  if (r.access === 'auth' && !u) return navigate('/login');
  if (r.access === 'guest' && u) return navigate(u.profile.onboarded ? '/dashboard' : '/onboarding');
  if (r.access === 'auth' && u && !u.profile.onboarded && r.path !== '/onboarding') return navigate('/onboarding');

  const same = lastPath === r.path;
  const keep = same ? captureKeep() : { vals: {}, focus: null };
  const sy = same ? window.scrollY : 0;
  app().innerHTML = r.page.view(r.params, r.query);
  document.body.dataset.page = r.page.name || '';
  if (same) restoreKeep(keep);
  window.scrollTo(0, sy);
  if (r.page.mount) r.page.mount(app(), r.params, r.query, { same });
  document.title = (r.page.title ? r.page.title + ' · ' : '') + 'MaxSpeak';
  lastPath = r.path;
}

setRenderer(render);
store.onChange = render;
window.addEventListener('hashchange', () => {
  closeModal();
  render();
});

// ---------- global event delegation ----------
document.addEventListener('click', (e) => {
  const bd = e.target.closest('.modal-backdrop');
  if (bd && e.target === bd) return closeModal();
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (fn) {
    if (el.tagName === 'A' || el.tagName === 'BUTTON') e.preventDefault();
    fn(el, e);
  }
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-form]');
  if (!f) return;
  e.preventDefault();
  forms[f.dataset.form]?.(f, new FormData(f));
});
document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-input]');
  if (el) inputs[el.dataset.input]?.(el, e);
});
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-change]');
  if (el) changes[el.dataset.change]?.(el, e);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
  const el = e.target.closest('[data-enter]');
  if (el && e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    actions[el.dataset.enter]?.(el, e);
  }
});

on('logout', async () => {
  await api.signOut();
  store.set(null);
  lastPath = null;
  navigate('/');
  toast('Жүйеден шықтыңыз. Деректеріңіз сақталды.', 'info');
});

(async () => {
  await store.init();
  render();
})();
