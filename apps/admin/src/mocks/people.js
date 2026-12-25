/** Made-up people, orders and results, so the lists and reports have something to show. */
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();
const pad = (n) => String(n).padStart(2, '0');

// name, joined (days ago), lessons finished in the free course, suspended
const rows = [
  ['Aye Chan Moe', 172, 8], ['Min Khant Zaw', 165, 8], ['Hnin Ei Phyu', 158, 8], ['Kaung Htet Lin', 149, 6],
  ['Su Myat Noe', 141, 8], ['Thura Win', 126, 4], ['Nandar Hlaing', 118, 7], ['Ye Yint Oo', 104, 8],
  ['May Thazin', 97, 3], ['Zin Mar Tun', 83, 8], ['Phyo Wai Kyaw', 71, 5], ['Ei Mon Kyi', 60, 2],
  ['Htoo Aung', 48, 1, true], ['Khin Sandar', 37, 6], ['Wai Yan Soe', 26, 4], ['Thiri Aung', 15, 2],
  ['Naing Lin Htun', 8, 1], ['Moe Pwint', 3, 0],
];

// student, days ago, method, status, reference, reason
const sales = [
  [0, 168, 'kbzpay', 'approved', 'KP58210'], [1, 160, 'kbzpay', 'approved', 'KP58877'], [2, 140, 'wavepay', 'approved', 'WM20418'],
  [4, 133, 'kbzpay', 'approved', 'KP60133'], [3, 121, 'bank', 'approved', 'TT-7719'], [7, 100, 'kbzpay', 'approved', 'KP63502'],
  [6, 92, 'wavepay', 'approved', 'WM23390'], [5, 85, 'kbzpay', 'approved', 'KP64418'], [9, 76, 'kbzpay', 'approved', 'KP65071'],
  [10, 64, 'bank', 'approved', 'TT-8204'], [8, 52, 'kbzpay', 'approved', 'KP66925'], [11, 45, 'wavepay', 'approved', 'WM25817'],
  [13, 33, 'kbzpay', 'approved', 'KP68340'], [14, 21, 'kbzpay', 'approved', 'KP69216'], [12, 40, 'kbzpay', 'rejected', 'KP67000', 'missing'],
  [15, 2, 'wavepay', 'checking', 'WM27754'], [16, 1, 'kbzpay', 'checking', 'KP69216'], [17, 0.2, 'kbzpay', 'awaiting'],
];

const wrongAnswers = [['rq5'], ['rq4', 'rq5'], [], ['rq3', 'rq4', 'rq5'], ['rq7'], ['rq4', 'rq5', 'rq7', 'rq8'], ['rq3', 'rq5'], ['rq4']];
const takers = [0, 1, 2, 3, 4, 6, 7, 9];
const draws = [['rq1', 'rq2', 'rq3', 'rq4', 'rq5', 'rq6'], ['rq3', 'rq4', 'rq5', 'rq6', 'rq7', 'rq8']];

export function samplePeople() {
  const orders = sales.map(([who, ago, method, status, reference, reason], i) => {
    const at = new Date(Date.now() - ago * 86400000);
    const history = [{ status: 'awaiting', at: at.toISOString() }];
    if (reference) history.push({ status: 'checking', at: new Date(at.getTime() + 1200000).toISOString() });
    if (status === 'approved' || status === 'rejected') history.push({ status, at: new Date(at.getTime() + 9000000).toISOString(), by: 'finance' });
    return {
      id: `DT${String(at.getFullYear()).slice(2)}${pad(at.getMonth() + 1)}${pad(at.getDate())}-${101 + i}`,
      studentId: `s${who + 1}`, courseId: 'resp-full', amount: 35000, method, status, reference, reason, history,
    };
  });
  const students = rows.map(([name, joined, lessons, suspended], i) => {
    const id = `s${i + 1}`;
    const bought = orders.find((o) => o.studentId === id && o.status === 'approved');
    return {
      id, name, email: `${name.toLowerCase().replaceAll(' ', '.')}@example.com`, joinedAt: daysAgo(joined), suspended: Boolean(suspended),
      enrolled: { 'resp-overview': daysAgo(joined), ...(bought ? { 'resp-full': bought.history.at(-1).at } : {}) },
      viaPlan: {}, subscription: null, progress: { 'resp-overview': lessons, 'resp-full': bought && i % 2 === 0 ? 1 : 0 },
    };
  });
  const attempts = takers.map((who, i) => {
    const items = draws[i % 2];
    const wrong = items.filter((id) => wrongAnswers[i].includes(id));
    const percent = Math.round(((items.length - wrong.length) / items.length) * 100);
    return { id: `a${i + 1}`, studentId: `s${who + 1}`, examId: 'resp-overview-exam', items, wrong, percent, passed: percent >= 60, submittedAt: daysAgo(150 - i * 15) };
  });
  const certificates = attempts
    .filter((a) => a.passed && rows[a.studentId.slice(1) - 1][2] === 8)
    .map((a, i) => ({ number: `DT-${a.submittedAt.slice(0, 4)}-${String(204118 + i * 7351).padStart(6, '0')}`, studentId: a.studentId, name: rows[a.studentId.slice(1) - 1][0], courseId: 'resp-overview', completedAt: a.submittedAt }));
  return { students, orders, attempts, certificates };
}

export const sampleStaff = [
  { id: 'owner', name: 'Sample Owner', email: 'owner@example.com', role: 'owner', active: true },
  { id: 'editor', name: 'Sample Editor', email: 'editor@example.com', role: 'editor', active: true },
  { id: 'finance', name: 'Sample Finance', email: 'finance@example.com', role: 'finance', active: true },
  { id: 'support', name: 'Sample Support', email: 'support@example.com', role: 'support', active: true },
];
