/**
 * Course names, descriptions, prices and availability come from the PHYSIOLOGY101 site. Anything that
 * site doesn't state (hours, lesson counts, objectives) is left out rather than guessed.
 * The exam question and the lesson demo below are samples and need clinical review before real use.
 */
export const categories = [
  { id: 'respiratory', name: { my: 'အသက်ရှူလမ်းကြောင်း', en: 'Respiratory' } },
  { id: 'cardiovascular', name: { my: 'နှလုံးသွေးကြော', en: 'Cardiovascular' } },
  { id: 'renal', name: { my: 'ကျောက်ကပ်', en: 'Renal' } },
];

const MODULE_PRICE = 35000;
const MY_DIGITS = '၀၁၂၃၄၅၆၇၈၉';
const respiratoryParts = Array.from({ length: 8 }, (_, i) => ({ my: `အပိုင်း ${MY_DIGITS[i + 1]}`, en: `Part ${i + 1}` }));

export const courses = [
  {
    id: 'resp-full', slug: 'respiratory-physiology', category: 'respiratory', curve: 'flowVolume', tone: 'dark',
    title: { my: 'Respiratory Physiology', en: 'Respiratory Physiology' },
    summary: {
      my: 'အသက်ရှူလမ်းကြောင်းဆိုင်ရာ အသေးစိတ် သင်ခန်းစာများ။ Mechanics of Breathing ပါဝင်သည်။',
      en: 'Detailed lectures on the respiratory system, including the mechanics of breathing.',
    },
    instructorId: 'drtein', access: 'purchase', price: MODULE_PRICE, status: 'available',
  },
  {
    id: 'cardio-full', slug: 'cardiovascular-physiology', category: 'cardiovascular', curve: 'ecg', tone: 'dark',
    title: { my: 'Cardiovascular Physiology', en: 'Cardiovascular Physiology' },
    summary: {
      my: 'နှလုံးနှင့် သွေးလည်ပတ်မှုစနစ် အခြေခံသဘောတရားများနှင့် ECG နိဒါန်း။',
      en: 'Core principles of the heart and circulation, with an introduction to the ECG.',
    },
    instructorId: 'drtein', access: 'purchase', price: MODULE_PRICE, status: 'soon',
  },
  {
    id: 'renal-full', slug: 'renal-physiology', category: 'renal', curve: 'titration', tone: 'dark',
    title: { my: 'Renal Physiology', en: 'Renal Physiology' },
    summary: {
      my: 'ကျောက်ကပ်၏ လုပ်ငန်းဆောင်တာများ၊ GFR နှင့် Fluid-Electrolyte Balance။',
      en: 'How the kidney works, GFR, and fluid and electrolyte balance.',
    },
    instructorId: 'drtein', access: 'purchase', price: MODULE_PRICE, status: 'soon',
  },
  {
    id: 'resp-overview', slug: 'respiratory-overview', category: 'respiratory', curve: 'spirogram', tone: 'light',
    title: { my: 'Respiratory Overview', en: 'Respiratory Overview' },
    summary: {
      my: 'အသက်ရှူလမ်းကြောင်း Physiology ကို ခြုံငုံသုံးသပ်ထားသော ဗီဒီယိုသင်ခန်းစာများ။',
      en: 'Video lessons giving an overview of respiratory physiology.',
    },
    instructorId: 'drtein', access: 'free', price: 0, status: 'available',
  },
  {
    id: 'cardio-overview', slug: 'cardiovascular-overview', category: 'cardiovascular', curve: 'arterial', tone: 'light',
    title: { my: 'Cardiovascular Overview', en: 'Cardiovascular Overview' },
    summary: { my: 'Cardiovascular Physiology ကို ခြုံငုံသုံးသပ်ချက်။', en: 'An overview of cardiovascular physiology.' },
    instructorId: 'drtein', access: 'free', price: 0, status: 'soon',
  },
  {
    id: 'renal-overview', slug: 'renal-overview', category: 'renal', curve: 'autoregulation', tone: 'light',
    title: { my: 'Renal Overview', en: 'Renal Overview' },
    summary: { my: 'Renal Physiology ကို ခြုံငုံသုံးသပ်ချက်။', en: 'An overview of renal physiology.' },
    instructorId: 'drtein', access: 'free', price: 0, status: 'soon',
  },
];

/** Name only: the biography, degrees and photo have to come from the instructor. */
export const instructors = [
  { id: 'drtein', name: { my: 'DrTein', en: 'DrTein' } },
];

/** Subscription prices are not decided. Set { monthly, yearly } in MMK and the pricing panel shows them. */
export const plans = null;

export const sampleQuestion = {
  id: 'q1',
  stem: {
    my: 'အသက် ၅၈ နှစ် အမျိုးသားတစ်ဦး ရင်ဘတ်အလယ် ဖိညှစ်နာကျင်တာ ၂ နာရီ ရှိပါပြီ။ ECG မှာ lead II, III, aVF တို့တွင် ST elevation တွေ့ရပါတယ်။ ဘယ် coronary artery ပိတ်နေဖို့ အများဆုံးလဲ။',
    en: 'A 58-year-old man has had crushing central chest pain for 2 hours. His ECG shows ST elevation in leads II, III and aVF. Which coronary artery is most likely blocked?',
  },
  options: [
    { id: 'lad', text: { my: 'Left anterior descending', en: 'Left anterior descending' } },
    { id: 'rca', text: { my: 'Right coronary artery', en: 'Right coronary artery' } },
    { id: 'lcx', text: { my: 'Left circumflex', en: 'Left circumflex' } },
    { id: 'lms', text: { my: 'Left main stem', en: 'Left main stem' } },
  ],
  answer: 'rca',
  explanation: {
    my: 'II, III, aVF က နှလုံးအောက်ဘက်နံရံကို ကြည့်တဲ့ lead တွေ ဖြစ်ပြီး အဲဒီနေရာကို လူအများစုမှာ right coronary artery က သွေးပေးပါတယ်။ Right ventricle ပါ ထိခိုက်နိုင်လို့ V4R ပါ ရိုက်ကြည့်ပါ။',
    en: 'Leads II, III and aVF look at the inferior wall, which the right coronary artery supplies in most people. Record V4R as well, because the right ventricle may be involved.',
  },
  curveLabel: { my: 'Lead II ECG၊ ST segment မြင့်တက်နေသည်', en: 'Lead II ECG strip with a raised ST segment' },
};

const videoLessons = { my: 'ဗီဒီယိုသင်ခန်းစာများ', en: 'Video lessons' };
export const sections = [
  { id: 'resp-overview-s1', courseId: 'resp-overview', title: videoLessons },
  { id: 'resp-full-s1', courseId: 'resp-full', title: videoLessons },
];

// Real lesson names, made-up lengths: the demo needs a clock to run against.
const demoLengths = [420, 560, 380, 640, 500, 450, 610, 390];
export const lessons = [
  ...respiratoryParts.map((title, i) => ({ id: `resp-overview-${i + 1}`, sectionId: 'resp-overview-s1', title, duration: demoLengths[i] })),
  { id: 'resp-full-1', sectionId: 'resp-full-s1', title: { my: 'Lecture ၁: Mechanics of Breathing', en: 'Lecture 1: Mechanics of Breathing' }, duration: 900 },
];
