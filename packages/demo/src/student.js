import { getLessons } from './catalog.js';
import { createStore } from './createStore.js';
import { clearReceipts } from './payments.js';

/** Everything the sample student does. Only services may call `update`; screens read it with `useDemo`. */
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

/** The first lesson is finished and the second is part way, so there is something to continue. */
export const initialProgress = () => ({
  position: { 'resp-overview-1': 420, 'resp-overview-2': 252 },
  done: { 'resp-overview-1': daysAgo(4) },
});

const initial = () => ({
  session: false,
  name: '',
  suspended: false,
  /** Courses that are the student's for good: bought, free or given by an admin. */
  enrolled: { 'resp-overview': daysAgo(5) },
  /** Subscription-only courses the student started. Open while the subscription runs. */
  viaPlan: {},
  subscription: null,
  ...initialProgress(),
  orders: [],
  exam: null,
  attempts: [],
  certificates: [],
  activity: [
    { type: 'lessonDone', at: daysAgo(4), courseId: 'resp-overview', lessonId: 'resp-overview-1' },
    { type: 'enrolled', at: daysAgo(5), courseId: 'resp-overview' },
  ],
});

const store = createStore('drtein.demo', initial);
export const getState = store.get;
export const useDemo = store.use;
export const update = store.update;

export const withActivity = (s, entry) => [{ at: new Date().toISOString(), ...entry }, ...s.activity].slice(0, 30);

/** Back to the first state, still signed in. */
export const resetDemo = () => {
  clearReceipts();
  update((s) => ({ ...initial(), session: s.session }));
};

export const isRunning = (subscription) => Boolean(subscription) && new Date(subscription.endsAt) > new Date();
export const hasAccess = (s, courseId) => Boolean(s.enrolled[courseId] || (s.viaPlan[courseId] && isRunning(s.subscription)));
export const accessibleIds = (s) => [...new Set([...Object.keys(s.enrolled), ...Object.keys(s.viaPlan)])].filter((id) => hasAccess(s, id));
export const lessonsDone = (courseId, done) => getLessons(courseId).filter((l) => done[l.id]).length;
