import { call, getCatalog, getState, loadStudent, update } from '@drtein/data';

/** The database draws, times and marks every exam. The page only shows the questions and sends answers. */
export const listExams = () => getCatalog().exams.filter((e) => e.status === 'available');
export const findExam = (id) => getCatalog().exams.find((e) => e.id === id);
export const attemptsLeft = (exam, attempts) => exam.maxAttempts - attempts.filter((a) => a.examId === exam.id).length;
export const isAnswered = (value) => (Array.isArray(value) ? value.length > 0 : Boolean(value?.trim()));

export async function startExam(examId) {
  await call('start_exam', { exam: examId });
  await loadStudent();
}

/** Answers wait here until the server has them, so a lost connection doesn't lose one. */
let unsaved = {};
let timer;
let saving = Promise.resolve();

async function sendAnswers(attempt) {
  clearTimeout(timer);
  const batch = unsaved;
  unsaved = {};
  try {
    for (const [question, value] of Object.entries(batch)) {
      await call('save_answer', { attempt, question, value });
      delete batch[question];
    }
  } catch (error) {
    if (error.code === 'examOver') return; // The time is up, so there is nothing left to save.
    unsaved = { ...batch, ...unsaved };
    throw error;
  }
}
const flush = (attempt) => {
  saving = saving.catch(() => {}).then(() => sendAnswers(attempt));
  return saving;
};

export function saveAnswer(question, value) {
  const { exam } = getState();
  if (!exam) return;
  update(() => ({ exam: { ...exam, answers: { ...exam.answers, [question]: value } } }));
  unsaved[question] = value;
  clearTimeout(timer);
  timer = setTimeout(() => flush(exam.id).catch(() => {}), 300);
}

/** Hands in the running exam. Returns the attempt's id, or null when nothing is running. */
export async function submitExam() {
  const { exam } = getState();
  if (!exam) return null;
  await flush(exam.id);
  await call('submit_exam', { attempt: exam.id });
  unsaved = {};
  await loadStudent();
  return exam.id;
}

/** The questions with their answers. The database gives them only for an exam that has been handed in. */
export const loadPaper = async (attemptId) => (await call('exam_paper', { attempt: attemptId })).questions;

export const reviewOf = (attempt, paper) => paper.map((q) => ({ ...q, given: attempt.answers[q.id], right: attempt.right.includes(q.id) }));

export function topicScores(attempt, paper) {
  const scores = {};
  for (const { id, topic } of paper) {
    scores[topic] ??= { id: topic, name: getCatalog().topics.find((x) => x.id === topic)?.name, right: 0, total: 0 };
    scores[topic].total += 1;
    if (attempt.right.includes(id)) scores[topic].right += 1;
  }
  return Object.values(scores);
}
