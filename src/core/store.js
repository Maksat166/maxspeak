// Client state. Holds the signed-in user record; every write goes through
// api.saveUser(), which is the only place that will talk to Supabase later.
import { api } from '../services/api.js';

let user = null;

export const store = {
  get user() {
    return user;
  },
  set(u) {
    user = u;
  },
  async init() {
    user = await api.getSession();
  },
  /** Mutate the current user, persist, and re-render (unless silent). */
  commit(fn, { silent = false } = {}) {
    if (!user) return;
    fn(user);
    api.saveUser(user);
    if (!silent) store.onChange();
  },
  onChange() {},
};
