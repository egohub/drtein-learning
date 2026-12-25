import { call, examOf, fromRow, getLessons } from '@drtein/data';

/** What a certificate still needs. The database issues it by itself when both are met. */
export function certificateNeeds(courseId, { done, attempts }) {
  const lessons = getLessons(courseId);
  const exam = examOf(courseId);
  return {
    lessonsDone: lessons.length > 0 && lessons.every((l) => done[l.id]),
    exam,
    examPassed: Boolean(exam) && attempts.some((a) => a.examId === exam.id && a.passed),
  };
}

/** Resolves to null when no certificate has this number. */
export async function verifyCertificate(number) {
  const [found] = await call('verify_certificate', { certificate_number: number });
  return found ? fromRow(found) : null;
}
