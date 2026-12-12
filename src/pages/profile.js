import { html, esc, initials, fmtDate } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { store } from '../core/store.js';
import { shell } from '../components/layout.js';
import { badge, pageHead } from '../components/widgets.js';
import { stats, currentLevelLabel } from '../services/progress.js';
import { GOALS, TIMES, newUser } from '../services/models.js';
import { SKILLS } from '../data/curriculum.js';
import { KK_DAYS_SHORT } from '../core/utils.js';
import { rebuildPlan } from '../services/planner.js';
import { api } from '../services/api.js';
import { on, onForm, onChange, navigate, rerender, toast, confirmModal } from '../core/ui.js';

const E = { days: null, uid: null };

const toggle = (name, label, text, on_) => `<label class="switch-row"><span><b>${label}</b><small>${text}</small></span><input type="checkbox" class="switch" data-change="setting" data-k="${name}" ${on_ ? 'checked' : ''}></label>`;

export const profile = {
  name: 'profile',
  title: 'Профиль',
  view() {
    const u = store.user;
    const s = stats(u);
    const p = u.profile;
    if (E.uid !== u.id || !E.days) {
      E.uid = u.id;
      E.days = [...p.studyDays];
    }
    const body = html`
      ${pageHead('Профиль', 'Жеке мәліметтер, оқу баптаулары және аккаунт.')}
      <div class="profile-grid">
        <aside class="card prof-card">
          <div class="avatar xl">${esc(initials(u.name))}</div>
          <h2>${esc(u.name)}</h2><p class="muted">${esc(u.email)}</p>
          <div class="tags center">${badge('Деңгей ' + currentLevelLabel(u), 'blue')}${badge(GOALS[p.goal].label, 'gray')}</div>
          <div class="prof-stats"><div><b>${s.doneCount}</b><span>сабақ</span></div><div><b>${s.streak}</b><span>күн қатар</span></div><div><b>${s.xp}</b><span>XP</span></div></div>
          <p class="muted small">Тіркелген күні: ${fmtDate(u.createdAt.slice(0, 10))}</p>
          <button class="btn ghost block" data-act="logout">${icon('logout', 16)}Жүйеден шығу</button>
        </aside>
        <div class="prof-forms">
          <section class="card">
            <div class="card-head"><h3>Жеке мәлімет</h3></div>
            <form data-form="prof-info">
              <div class="two"><div class="field"><label for="p-n">Аты-жөні</label><div class="input-wrap"><input id="p-n" name="name" value="${esc(u.name)}" autocomplete="name"></div></div>
              <div class="field"><label for="p-e">Email</label><div class="input-wrap"><input id="p-e" value="${esc(u.email)}" disabled></div></div></div>
              <button class="btn primary">Сақтау</button>
            </form>
          </section>
          <section class="card">
            <div class="card-head"><h3>Оқу баптаулары</h3></div>
            <form data-form="prof-study">
              <div class="two"><div class="field"><label for="p-l">Деңгей</label><div class="input-wrap"><select id="p-l" name="level" class="select">${['A0', 'A1'].map((l) => `<option ${p.level === l ? 'selected' : ''}>${l}</option>`)}</select></div></div>
              <div class="field"><label for="p-g">Мақсат</label><div class="input-wrap"><select id="p-g" name="goal" class="select">${Object.entries(GOALS).map(([k, g]) => `<option value="${k}" ${p.goal === k ? 'selected' : ''}>${g.label}</option>`)}</select></div></div></div>
              <div class="two"><div class="field"><label for="p-m">Күніне минут</label><div class="input-wrap"><select id="p-m" name="minutes" class="select">${[10, 20, 30, 45, 60].map((m) => `<option value="${m}" ${p.minutes === m ? 'selected' : ''}>${m} минут</option>`)}</select></div></div>
              <div class="field"><label for="p-t">Оқу уақыты</label><div class="input-wrap"><select id="p-t" name="time" class="select">${Object.entries(TIMES).map(([k, v]) => `<option value="${k}" ${p.time === k ? 'selected' : ''}>${v}</option>`)}</select></div></div></div>
              <h4 class="lbl">Оқу күндері</h4>
              <div class="daypick">${KK_DAYS_SHORT.map((d, i) => `<button type="button" class="day-btn ${E.days.includes(i) ? 'sel' : ''}" data-act="prof-day" data-v="${i}" aria-pressed="${E.days.includes(i)}">${d}</button>`)}</div>
              <label class="check-label"><input type="checkbox" name="replan" checked> Оқу жоспарын жаңа баптауларға сай жаңарту</label>
              <button class="btn primary" ${E.days.length ? '' : 'disabled'}>Сақтау</button>
            </form>
          </section>
          <section class="card">
            <div class="card-head"><h3>Хабарландырулар</h3></div>
            ${toggle('notifyDaily', 'Күнделікті еске салу', 'Оқу уақытында хабарлама', u.settings.notifyDaily)}
            ${toggle('notifyWeekly', 'Апталық есеп', 'Әр аптаның қорытындысы', u.settings.notifyWeekly)}
            ${toggle('notifyAI', 'AI мұғалім ұсыныстары', 'Қайталау және келесі қадам туралы', u.settings.notifyAI)}
          </section>
          <section class="card">
            <div class="card-head"><h3>Қауіпсіздік</h3></div>
            <form data-form="prof-pass">
              <div class="two"><div class="field"><label for="p-op">Ағымдағы құпиясөз</label><div class="input-wrap"><input id="p-op" name="old" type="password" autocomplete="current-password"></div></div>
              <div class="field"><label for="p-np">Жаңа құпиясөз</label><div class="input-wrap"><input id="p-np" name="next" type="password" autocomplete="new-password" placeholder="Кемінде 6 таңба"></div></div></div>
              <button class="btn ghost">Құпиясөзді өзгерту</button>
            </form>
          </section>
          <section class="card danger-zone">
            <div class="card-head"><h3>Деректермен жұмыс</h3></div>
            <div class="dz-row"><div><b>Прогресті тазалау</b><small>Сабақ, тест, қате және белсенділік өшеді. Аккаунт сақталады.</small></div><button class="btn danger-o" data-act="prof-reset">Тазалау</button></div>
            <div class="dz-row"><div><b>Аккаунтты жою</b><small>Барлық деректер осы браузерден толық өшеді.</small></div><button class="btn danger" data-act="prof-delete">Жою</button></div>
          </section>
        </div>
      </div>`;
    return shell('profile', body, { title: 'Профиль' });
  },
};

on('prof-day', (el) => {
  const i = +el.dataset.v;
  E.days = E.days.includes(i) ? E.days.filter((x) => x !== i) : [...E.days, i].sort();
  rerender();
});
onForm('prof-info', (f, fd) => {
  const name = String(fd.get('name') || '').trim();
  if (name.length < 2) return toast('Атыңды енгіз', 'err');
  store.commit((u) => (u.name = name));
  toast('Профиль сақталды');
});
onForm('prof-study', (f, fd) => {
  const params = { level: fd.get('level'), goal: fd.get('goal'), minutes: +fd.get('minutes'), time: fd.get('time'), studyDays: E.days };
  if (fd.get('replan')) rebuildPlan(params);
  else store.commit((u) => (u.profile = { ...u.profile, ...params }));
  toast(fd.get('replan') ? 'Баптаулар сақталды, жоспар жаңартылды' : 'Баптаулар сақталды');
});
onChange('setting', (el) => {
  store.commit((u) => (u.settings[el.dataset.k] = el.checked), { silent: true });
  toast('Баптау сақталды', 'info');
});
onForm('prof-pass', async (f, fd) => {
  const u = store.user;
  const next = String(fd.get('next'));
  if (api.isCloud() && u.id !== 'u_demo') {
    if (next.length < 6) return toast('Жаңа құпиясөз кемінде 6 таңба', 'err');
    try {
      await api.changePassword(next);
    } catch {
      return toast('Құпиясөзді өзгерту мүмкін болмады', 'err');
    }
    f.reset();
    return toast('Құпиясөз өзгертілді');
  }
  if (String(fd.get('old')) !== u.password) return toast('Ағымдағы құпиясөз қате', 'err');
  if (next.length < 6) return toast('Жаңа құпиясөз кемінде 6 таңба', 'err');
  store.commit((x) => (x.password = next), { silent: true });
  f.reset();
  toast('Құпиясөз өзгертілді');
});
on('prof-reset', () =>
  confirmModal({
    title: 'Прогресті тазалау',
    text: 'Барлық сабақ, тест нәтижелері, қателер және белсенділік өшеді. Жоспар қайта құрылады.',
    okLabel: 'Тазалау',
    danger: true,
    onOk: () => {
      const fresh = newUser({ name: store.user.name, email: store.user.email, password: store.user.password });
      store.commit((u) => {
        u.progress = fresh.progress;
        u.mistakes = [];
        u.activity = [];
        u.chat = [];
        u.plan = { tasks: [], confirmed: false };
      }, { silent: true });
      rebuildPlan({});
      toast('Прогресс тазартылды', 'info');
    },
  })
);
on('prof-delete', () =>
  confirmModal({
    title: 'Аккаунтты жою',
    text: 'Бұл әрекетті қайтару мүмкін емес. Аккаунт және барлық оқу деректері өшеді.',
    okLabel: 'Иә, жою',
    danger: true,
    onOk: async () => {
      await api.deleteAccount(store.user.id);
      store.set(null);
      navigate('/');
      toast('Аккаунт жойылды', 'info');
    },
  })
);
