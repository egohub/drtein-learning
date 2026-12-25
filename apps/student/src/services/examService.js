import { getCatalog, getState, normaliseShort, update, withActivity } from '@drtein/demo';
import { issueCertificate } from './certificateService.js';

/**
 * Drawing, timing and grading of exams. All of it must move to the server in Phase 8: here the answers
 * ship with the page. `questionsOf` leaves them out, so the exam screen can't show them by accident.
 */
const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const byId = (id) => getCatalog().questions.find((q) => q.id === id);

export const listExams = () => getCatalog().exams.filter((e) => e.status === 'available');
export const findExam = (id) => getCatalog().exams.find((e) => e.id === id);
export const attemptsLeft = (exam, attempts) => exam.maxAttempts - attempts.filter((a) => a.examId === exam.id).length;

export function startExam(examId) {
  const exam = findExam(examId);
  const { exam: running, attempts } = getState();
  if (running || attemptsLeft(exam, attempts) <= 0) return;
  const startedAt = Date.now();
  update(() => ({
    exam: {
      id: String(startedAt), examId, startedAt, deadline: startedAt + exam.minutes * 60000, answers: {},
      items: shuffle(exam.bank.filter((id) => byId(id)?.status === 'active')).slice(0, exam.count).map((id) => ({ id, options: shuffle((byId(id).options ?? []).map((o) => o.id)) })),
    },
  }));
}

export const questionsOf = (items) =>
  items.map(({ id, options }) => {
    const { stem, type, options: all } = byId(id);
    return { id, stem, type, options: options.map((o) => all.find((x) => x.id === o)).filter(Boolean) };
  });

export const isAnswered = (value) => (Array.isArray(value) ? value.length > 0 : Boolean(value?.trim()));
export const saveAnswer = (questionId, value) =>
  update((s) => (s.exam ? { exam: { ...s.exam, answers: { ...s.exam.answers, [questionId]: value } } } : {}));

export function isRight(question, value) {
  if (!isAnswered(value)) return false;
  if (question.type === 'short') return question.answer.map(normaliseShort).includes(normaliseShort(value));
  if (question.type === 'multiple') return value.length === question.answer.length && value.every((v) => question.answer.includes(v));
  return value === question.answer;
}

/** Grades the running exam once. Returns the attempt's id, or null when nothing is running. */
export function submitExam() {
  const { exam: running } = getState();
  if (!running) return null;
  const exam = findExam(running.examId);
  const right = running.items.filter(({ id }) => isRight(byId(id), running.answers[id])).map(({ id }) => id);
  const percent = Math.round((right.length / running.items.length) * 100);
  const passed = percent >= exam.passPercent;
  const attempt = { ...running, right, percent, passed, submittedAt: new Date(Math.min(Date.now(), running.deadline)).toISOString() };
  update((s) => ({
    exam: null,
    attempts: [attempt, ...s.attempts],
    activity: withActivity(s, { type: passed ? 'examPassed' : 'examFailed', courseId: exam.courseId }),
  }));
  issueCertificate(exam.courseId);
  return attempt.id;
}

/** Full questions with answers. Only for attempts that have been handed in. */
export const reviewOf = (attempt) =>
  attempt.items.map(({ id, options }) => {
    const q = byId(id);
    return { ...q, options: options.map((o) => q.options.find((x) => x.id === o)).filter(Boolean), given: attempt.answers[id], right: attempt.right.includes(id) };
  });

export function topicScores(attempt) {
  const scores = {};
  for (const { id } of attempt.items) {
    const { topic } = byId(id);
    scores[topic] ??= { id: topic, name: getCatalog().topics.find((x) => x.id === topic).name, right: 0, total: 0 };
    scores[topic].total += 1;
    if (attempt.right.includes(id)) scores[topic].right += 1;
  }
  return Object.values(scores);
}
