import { call, rows, run, supabase } from './client.js';
import { forgetCatalog, getLessons } from './catalog.js';
import { createStore } from './createStore.js';

/** The signed-in person and their own rows. Screens read it with `useStudent`; only services change it. */
const initial = () => ({
  /** undefined until the browser's saved sign-in has been checked, then true or false. */
  session: undefined,
  userId: null,
  email: '',
  name: '',
  suspended: false,
  /** Courses that are the student's for good: bought, free or given by an admin. */
  enrolled: {},
  /** Subscription-only courses the student started. Open while the subscription runs. */
  viaPlan: {},
  subscription: null,
  position: {},
  done: {},
  orders: [],
  exam: null,
  attempts: [],
  certificates: [],
  activity: [],
});

const store = createStore(initial);
export const getState = store.get;
export const useStudent = store.use;
export const update = store.update;

supabase.auth.onAuthStateChange((event, session) => {
  const userId = session?.user.id ?? null;
  const known = getState();
  if (known.session !== undefined && known.userId === userId) return; // The tab only got the focus back.
  if (known.userId) forgetCatalog();
  update(() => ({ ...initial(), session: Boolean(userId), userId, email: session?.user.email ?? '' }));
});

const dates = (list, key, date) => Object.fromEntries(list.filter((r) => r[date]).map((r) => [r[key], r[date]]));
export const toOrder = ({ orderEvents, ...order }) => ({
  ...order,
  history: orderEvents.map((e) => ({ status: e.status, at: e.at, by: e.by_staff })).sort((a, b) => new Date(a.at) - new Date(b.at)),
});
export const ORDER_COLUMNS = '*, order_events(status, at, by_staff)';

/** The clock on the phone may be wrong, so the deadline is set from the seconds the server says are left. */
async function loadRunning(attempt) {
  const paper = await call('exam_paper', { attempt: attempt.id });
  if (paper?.secondsLeft == null) return null; // Its time was up, so the server has just marked it.
  return { id: attempt.id, examId: attempt.examId, answers: attempt.answers, questions: paper.questions, deadline: Date.now() + paper.secondsLeft * 1000 };
}

/**
 * Loads the student's own rows. Staff may read other people's rows too, so every query names the student.
 */
export async function loadStudent() {
  const { userId } = getState();
  if (!userId) return;
  const mine = (q) => q.eq('user_id', userId);
  const newest = (order, select) => ({ order, select, ascending: false, filter: mine });
  const fetchAttempts = () => rows('attempts', newest('started_at'));
  let [profile, enrollments, subscription, progress, orders, attempts, certificates, activity] = await Promise.all([
    run(supabase.from('profiles').select('name, email, suspended').eq('id', userId).single()),
    rows('enrollments', { order: 'created_at', filter: mine }),
    rows('subscriptions', { order: 'user_id', filter: mine }),
    rows('lesson_progress', { order: 'lesson_id', filter: mine }),
    rows('orders', newest('created_at', ORDER_COLUMNS)),
    fetchAttempts(),
    rows('certificates', newest('completed_at')),
    run(supabase.from('activity').select('type, at, courseId:course_id, lessonId:lesson_id').eq('user_id', userId).order('at', { ascending: false }).limit(30)),
  ]);
  const running = attempts.find((a) => !a.submittedAt);
  const exam = running ? await loadRunning(running) : null;
  if (running && !exam) attempts = await fetchAttempts();
  if (getState().userId !== userId) return; // Signed out while this was loading.

  update((s) => ({
    ...profile,
    enrolled: dates(enrollments.filter((e) => !e.viaPlan), 'courseId', 'createdAt'),
    viaPlan: dates(enrollments.filter((e) => e.viaPlan), 'courseId', 'createdAt'),
    subscription: subscription[0] ?? null,
    position: Object.fromEntries(progress.map((p) => [p.lessonId, p.position])),
    done: dates(progress, 'lessonId', 'doneAt'),
    orders: orders.map(toOrder),
    // Answers on the page can be newer than the saved ones.
    exam: exam && s.exam?.id === exam.id ? { ...exam, answers: { ...exam.answers, ...s.exam.answers }, questions: s.exam.questions } : exam,
    attempts: attempts.filter((a) => a.submittedAt).map(({ rightIds, asked, ...a }) => ({ ...a, right: rightIds, items: asked })),
    certificates,
    activity,
  }));
}

export const isRunning = (subscription) => Boolean(subscription) && new Date(subscription.endsAt) > new Date();
export const hasAccess = (s, courseId) => Boolean(s.enrolled[courseId] || (s.viaPlan[courseId] && isRunning(s.subscription)));
export const accessibleIds = (s) => [...new Set([...Object.keys(s.enrolled), ...Object.keys(s.viaPlan)])].filter((id) => hasAccess(s, id));
export const lessonsDone = (courseId, done) => getLessons(courseId).filter((l) => done[l.id]).length;
