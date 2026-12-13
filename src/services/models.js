// Data shapes. These mirror the future Supabase tables:
// profiles, progress (lesson_progress, quiz_results, skill_stats), plans/tasks, mistakes, activity, chat_messages.
import { uid } from '../core/utils.js';

export const newUser = ({ name, email, password }) => ({
  id: uid('u'),
  name,
  email: email.trim().toLowerCase(),
  password, // PROTOTYPE ONLY – real auth will be Supabase Auth, never store passwords client-side
  createdAt: new Date().toISOString(),
  profile: { level: 'A0', goal: 'travel', minutes: 20, studyDays: [0, 1, 2, 3, 4], time: 'evening', focus: 'balanced', onboarded: false },
  progress: {
    completed: {}, // lessonId -> date
    quiz: {}, // lessonId -> {best, last, attempts, at, total}
    skills: { reading: { c: 0, t: 0 }, listening: { c: 0, t: 0 }, speaking: { c: 0, t: 0 }, writing: { c: 0, t: 0 } },
    flags: {}, // lessonId -> {video, theory, vocab}
  },
  plan: { tasks: [], confirmed: false },
  practice: { level: null, tasks: {}, stats: {} }, // «Практика»: tasks[id] = {ok, n, at, self?}, stats['A0.listening'] = {a, c, last}
  mistakes: [], // {id, lessonId, topic, q, yours, correct, why, date}
  activity: [], // {key, date, minutes, xp}
  chat: [],
  settings: { notifyDaily: true, notifyWeekly: true, notifyAI: false },
});

export const GOALS = {
  travel: { label: 'Саяхат', text: 'Шетелде еркін жүру', icon: 'globe' },
  study: { label: 'Оқу / білім', text: 'Шетелде оқу, университет', icon: 'cap' },
  career: { label: 'Мансап', text: 'Жұмыс және резюме', icon: 'trophy' },
  talk: { label: 'Сөйлесу', text: 'Достармен еркін сөйлесу', icon: 'chat' },
  exam: { label: 'Емтихан', text: 'IELTS / TOEFL-ге дайындық', icon: 'award' },
};
export const TIMES = { morning: 'Таңертең', day: 'Күндіз', evening: 'Кешке' };
