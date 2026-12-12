// UI plumbing: action registry (event delegation), navigation, modal, toast.
import { icon } from './icons.js';

export const actions = {};
export const forms = {};
export const inputs = {};
export const changes = {};
export const on = (n, f) => (actions[n] = f);
export const onForm = (n, f) => (forms[n] = f);
export const onInput = (n, f) => (inputs[n] = f);
export const onChange = (n, f) => (changes[n] = f);

let renderFn = () => {};
export const setRenderer = (f) => (renderFn = f);
export const rerender = () => renderFn();

export const navigate = (path) => {
  const h = '#' + path;
  if (location.hash === h) rerender();
  else location.hash = h;
};

export function toast(msg, type = 'ok') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `${icon(type === 'err' ? 'alert' : type === 'info' ? 'info' : 'check', 18)}<span></span>`;
  el.querySelector('span').textContent = msg;
  root.appendChild(el);
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3000);
}

export function openModal(content, { wide = false } = {}) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-backdrop"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">
    <button class="modal-x" data-act="modal-close" aria-label="Жабу">${icon('x', 18)}</button>${content}</div></div>`;
  document.body.classList.add('no-scroll');
  const f = root.querySelector('input:not([type=hidden]),textarea,select');
  if (f && !wide) setTimeout(() => f.focus(), 30);
}
export function closeModal() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
  document.body.classList.remove('no-scroll');
}
on('modal-close', closeModal);

export function confirmModal({ title, text, okLabel = 'Иә', danger = false, onOk }) {
  window.__confirmOk = () => {
    closeModal();
    onOk && onOk();
  };
  openModal(`<h3 class="modal-title">${title}</h3><p class="muted">${text}</p>
    <div class="modal-actions"><button class="btn ghost" data-act="modal-close">Бас тарту</button>
    <button class="btn ${danger ? 'danger' : 'primary'}" data-act="confirm-ok">${okLabel}</button></div>`);
}
on('confirm-ok', () => window.__confirmOk && window.__confirmOk());

on('say', (el) => {
  import('./utils.js').then(({ say }) => {
    if (!say(el.dataset.say || el.dataset.text)) toast('Бұл браузерде дыбыс қолжетімсіз', 'info');
  });
});
