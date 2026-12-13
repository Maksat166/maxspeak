// Backend adapter. Two modes, chosen automatically at start-up:
//  • CLOUD  – /api/config returns SUPABASE_URL + SUPABASE_ANON_KEY → Supabase Auth + `profiles` table (RLS).
//  • LOCAL  – otherwise localStorage mock (also used for the built-in demo account).
// The UI only talks to this file and to store.commit().
import { createClient } from '@supabase/supabase-js';
import { newUser } from './models.js';
import { buildDemo, DEMO } from './demo.js';
import { delay } from '../core/utils.js';

const K_USERS = 'maxspeak.users.v1';
const K_SESSION = 'maxspeak.session.v1';
const mem = {};
const read = (k, fb) => {
  try {
    const v = localStorage.getItem(k);
    if (v) return JSON.parse(v);
  } catch {}
  return mem[k] ?? fb;
};
const write = (k, v) => {
  mem[k] = v;
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};
const users = () => read(K_USERS, []);
const err = (code) => Object.assign(new Error(code), { code });

let sb = null;
let ready = null;
const init = () =>
  (ready ||= (async () => {
    try {
      let c = {};
      try {
        const r = await fetch('/api/config'); // our Node server
        if (r.ok && (r.headers.get('content-type') || '').includes('json')) c = await r.json();
      } catch {}
      if (!c.url) {
        try {
          const r = await fetch('config.json'); // static hosting (GitHub Pages), written at build time
          if (r.ok && (r.headers.get('content-type') || '').includes('json')) c = await r.json();
        } catch {}
      }
      if (c.url && c.anonKey) sb = createClient(c.url, c.anonKey, { auth: { persistSession: true, autoRefreshToken: true, flowType: 'pkce', detectSessionInUrl: true } });
    } catch {}
  })());
const isDemo = (u) => u?.id === 'u_demo';

async function loadCloudUser(authUser, fallbackName) {
  const { data, error } = await sb.from('profiles').select('data').eq('id', authUser.id).maybeSingle();
  if (error) throw error;
  let u = data?.data;
  const fresh = !u || !u.profile;
  if (fresh) u = newUser({ name: fallbackName || authUser.user_metadata?.name || authUser.user_metadata?.full_name || authUser.email.split('@')[0], email: authUser.email, password: '' });
  u.id = authUser.id;
  u.email = authUser.email;
  delete u.password;
  if (fresh) await sb.from('profiles').upsert({ id: u.id, data: u, updated_at: new Date().toISOString() });
  return u;
}

// debounced cloud save (every commit would otherwise hit the database)
let timer = null;
let latest = null;
async function flush() {
  clearTimeout(timer);
  timer = null;
  if (!latest || !sb) return;
  const u = latest;
  latest = null;
  const { password, ...data } = u;
  const { error } = await sb.from('profiles').upsert({ id: u.id, data, updated_at: new Date().toISOString() });
  if (error) console.warn('save failed', error.message);
}
window.addEventListener('pagehide', () => flush());

export const api = {
  isCloud: () => !!sb,
  async getToken() {
    await init();
    if (!sb) return null;
    return (await sb.auth.getSession()).data.session?.access_token || null;
  },
  async signUp({ name, email, password }) {
    await init();
    if (sb) {
      const { data, error } = await sb.auth.signUp({ email: email.trim(), password, options: { data: { name } } });
      if (error) throw err(/already|registered/i.test(error.message) ? 'EMAIL_EXISTS' : 'ERROR');
      if (!data.session) throw err('CONFIRM_EMAIL');
      return loadCloudUser(data.user, name);
    }
    await delay(450);
    const list = users();
    if (list.some((u) => u.email === email.trim().toLowerCase())) throw err('EMAIL_EXISTS');
    const u = newUser({ name, email, password });
    write(K_USERS, [...list, u]);
    write(K_SESSION, u.id);
    return u;
  },
  async signIn({ email, password }) {
    await init();
    const e = email.trim().toLowerCase();
    if (sb && e !== DEMO.email) {
      const { data, error } = await sb.auth.signInWithPassword({ email: e, password });
      if (error) throw err('INVALID_CREDENTIALS');
      return loadCloudUser(data.user);
    }
    await delay(450);
    let list = users();
    if (e === DEMO.email && !list.some((u) => u.email === e)) {
      list = [...list, buildDemo()];
      write(K_USERS, list);
    }
    const u = list.find((x) => x.email === e && x.password === password);
    if (!u) throw err('INVALID_CREDENTIALS');
    write(K_SESSION, u.id);
    return u;
  },
  async signInGoogle() {
    await init();
    if (!sb) throw err('NO_CLOUD');
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } });
    if (error) throw err('ERROR');
  },
  async signInDemo() {
    return api.signIn(DEMO);
  },
  async signOut() {
    await flush();
    write(K_SESSION, null);
    if (sb) await sb.auth.signOut();
  },
  async getSession() {
    await init();
    const id = read(K_SESSION, null);
    if (id) return users().find((u) => u.id === id) || null; // local or demo session
    if (sb) {
      const { data } = await sb.auth.getSession();
      if (data.session) return loadCloudUser(data.session.user);
    }
    return null;
  },
  async saveUser(user) {
    if (sb && !isDemo(user) && !users().some((u) => u.id === user.id)) {
      latest = user;
      clearTimeout(timer);
      timer = setTimeout(flush, 700);
      return;
    }
    write(K_USERS, users().map((u) => (u.id === user.id ? user : u)));
  },
  async changePassword(next) {
    if (!sb) return;
    const { error } = await sb.auth.updateUser({ password: next });
    if (error) throw err('ERROR');
  },
  async deleteAccount(id) {
    if (sb && id !== 'u_demo' && !users().some((u) => u.id === id)) {
      await sb.from('profiles').delete().eq('id', id);
      await sb.auth.signOut();
    } else write(K_USERS, users().filter((u) => u.id !== id));
    write(K_SESSION, null);
  },
  async requestPasswordReset(email) {
    await init();
    if (sb) await sb.auth.resetPasswordForEmail(email);
    else await delay(500);
    return { ok: true, email };
  },
};
