import { lessonsByCourse } from '../mocks/courses.js';
import { exams } from '../mocks/exams.js';
import { getState, update, withActivity } from './demoStore.js';
import { respond } from './courseService.js';

export function certificateNeeds(courseId, { done, attempts }) {
  const lessons = lessonsByCourse[courseId] ?? [];
  const exam = exams.find((e) => e.courseId === courseId);
  return {
    lessonsDone: lessons.length > 0 && lessons.every((l) => done[l.id]),
    exam,
    examPassed: Boolean(exam) && attempts.some((a) => a.examId === exam.id && a.passed),
  };
}

/** Runs after every finished lesson and exam. The real one must run on the server. */
export function issueCertificate(courseId) {
  const state = getState();
  const needs = certificateNeeds(courseId, state);
  if (!needs.lessonsDone || !needs.examPassed || !state.session) return;
  if (state.certificates.some((c) => c.courseId === courseId)) return;
  const at = new Date();
  const serial = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
  update((s) => ({
    // The name is copied, so a later profile change doesn't rewrite an issued certificate.
    certificates: [{ number: `DT-${at.getFullYear()}-${serial}`, courseId, name: s.name, completedAt: at.toISOString() }, ...s.certificates],
    activity: withActivity(s, { type: 'certificate', courseId }),
  }));
}

/** Resolves to null when no certificate has this number. */
export async function verifyCertificate(number) {
  await respond();
  return getState().certificates.find((c) => c.number === number.trim().toUpperCase()) ?? null;
}
