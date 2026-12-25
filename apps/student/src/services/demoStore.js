import { useSyncExternalStore } from 'react';
import { sampleLessons } from '../mocks/courses.js';

/**
 * Everything the sample student does, kept in this browser only. It stands in for the database until
 * Phase 8. Only the services in this folder may call `update`; screens read it with `useDemo`.
 */
const STORAGE_KEY = 'drtein.demo';
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

export function initialProgress() {
  const finished = sampleLessons.filter((l) => l.startAt >= l.duration);
  return {
    position: Object.fromEntries(sampleLessons.map((l) => [l.id, l.startAt])),
    done: Object.fromEntries(finished.map((l) => [l.id, daysAgo(4)])),
  };
}

const initialState = () => ({
  session: false,
  name: '',
  enrolled: { 'resp-overview': daysAgo(5) },
  ...initialProgress(),
  orders: [],
  exam: null,
  attempts: [],
  certificates: [],
  activity: [
    { type: 'lessonDone', at: daysAgo(4), courseId: 'resp-overview', lessonId: sampleLessons[0].id },
    { type: 'enrolled', at: daysAgo(5), courseId: 'resp-overview' },
  ],
});

function read() {
  try {
    return { ...initialState(), ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return initialState();
  }
}

let state = read();
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Another tab changed something. Without this, the older tab would overwrite it.
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY) return;
  state = read();
  notify();
});

export const getState = () => state;

/** `change` gets the current state and returns the fields to replace. */
export function update(change) {
  state = { ...state, ...change(state) };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Without storage the sample lasts for this visit only.
  }
  notify();
}

export const withActivity = (s, entry) => [{ at: new Date().toISOString(), ...entry }, ...s.activity].slice(0, 30);

/** Back to the first state, still signed in. */
export const resetDemo = () => update((s) => ({ ...initialState(), session: s.session }));

/** `select` must return a value that stays the same until it changes, such as one field of the state. */
export const useDemo = (select) => useSyncExternalStore(subscribe, () => select(state));
