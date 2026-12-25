/**
 * Placeholder catalogue. Instructors are teaching teams, not named people, so that no real doctor
 * is shown endorsing a course that doesn't exist. Clinical text needs review before real use.
 */
export const categories = [
  { id: 'cardiology', name: { my: 'နှလုံး', en: 'Cardiology' } },
  { id: 'emergency', name: { my: 'အရေးပေါ်', en: 'Emergency' } },
  { id: 'respiratory', name: { my: 'အသက်ရှူလမ်းကြောင်း', en: 'Respiratory' } },
  { id: 'paediatrics', name: { my: 'ကလေး', en: 'Paediatrics' } },
  { id: 'endocrine', name: { my: 'ဟော်မုန်းနှင့် ဆီးချို', en: 'Endocrine' } },
  { id: 'pharmacology', name: { my: 'ဆေးဝါးဗေဒ', en: 'Pharmacology' } },
];

export const courses = [
  {
    id: 'c1', slug: 'ecg-essentials', category: 'cardiology', curve: 'ecg', tone: 'dark',
    title: { my: 'ECG ဖတ်နည်း အခြေခံ', en: 'ECG Essentials' },
    summary: { my: 'Rate, rhythm, axis မှစပြီး ST ပြောင်းလဲမှုအထိ အဆင့်လိုက် ဖတ်တတ်စေမယ့် သင်တန်း။', en: 'A step-by-step reading method, from rate, rhythm and axis to ST changes.' },
    instructor: { my: 'နှလုံးရောဂါ သင်ကြားရေးအဖွဲ့', en: 'Cardiology teaching team' },
    access: 'purchase', price: 60000, lessons: 18, hours: 6.5,
    objectives: [
      { my: 'ECG တစ်ခုကို အစီအစဉ်တကျ ဖတ်နိုင်မည်', en: 'Read any ECG in a fixed, repeatable order' },
      { my: 'ST elevation တွေ့ရင် ထိခိုက်တဲ့ နံရံကို ခွဲခြားနိုင်မည်', en: 'Localise the affected wall from ST elevation' },
    ],
    sections: [
      { my: 'ECG စာရွက်နှင့် lead များ', en: 'ECG paper and leads' },
      { my: 'Rate, rhythm နှင့် axis', en: 'Rate, rhythm and axis' },
      { my: 'Ischaemia နှင့် infarction', en: 'Ischaemia and infarction' },
      { my: 'သင်တန်းပြီး စာမေးပွဲ', en: 'Final exam' },
    ],
  },
  {
    id: 'c2', slug: 'shock-and-resuscitation', category: 'emergency', curve: 'arterial', tone: 'light',
    title: { my: 'Shock နှင့် အသက်ကယ်ကုသမှု', en: 'Shock and Resuscitation' },
    summary: { my: 'Shock အမျိုးအစား ခွဲခြားခြင်းနှင့် ပထမတစ်နာရီအတွင်း ဆုံးဖြတ်ချက်များ။', en: 'Tell the types of shock apart and make the first-hour decisions.' },
    instructor: { my: 'အရေးပေါ်ဆေးပညာ သင်ကြားရေးအဖွဲ့', en: 'Emergency medicine teaching team' },
    access: 'subscription', price: null, lessons: 14, hours: 5,
    objectives: [
      { my: 'Shock အမျိုးအစား လေးမျိုးကို လူနာဘေးမှာ ခွဲခြားနိုင်မည်', en: 'Separate the four types of shock at the bedside' },
      { my: 'အရည်သွင်းခြင်းကို တုံ့ပြန်မှုအပေါ် မူတည်ပြီး ပြန်လည်ချိန်ညှိနိုင်မည်', en: 'Adjust fluids according to the response' },
    ],
    sections: [
      { my: 'Shock ကို စောစီးစွာ သိရှိခြင်း', en: 'Recognising shock early' },
      { my: 'အမျိုးအစား လေးမျိုး', en: 'The four types' },
      { my: 'အရည်နှင့် vasopressor', en: 'Fluids and vasopressors' },
    ],
  },
  {
    id: 'c3', slug: 'spirometry-in-practice', category: 'respiratory', curve: 'flowVolume', tone: 'light',
    title: { my: 'လက်တွေ့ Spirometry', en: 'Spirometry in Practice' },
    summary: { my: 'Flow-volume loop ကို ဖတ်ပြီး obstructive နှင့် restrictive ပုံစံ ခွဲခြားနည်း။', en: 'Read the flow-volume loop and separate obstructive from restrictive patterns.' },
    instructor: { my: 'အဆုတ်ရောဂါ သင်ကြားရေးအဖွဲ့', en: 'Respiratory teaching team' },
    access: 'purchase', price: 45000, lessons: 11, hours: 3.5,
    objectives: [
      { my: 'စမ်းသပ်မှု အရည်အသွေး လက်ခံနိုင်၊ မနိုင် စစ်နိုင်မည်', en: 'Judge whether a test is good enough to interpret' },
      { my: 'FEV1/FVC အချိုးကို မှန်ကန်စွာ အသုံးပြုနိုင်မည်', en: 'Use the FEV1/FVC ratio correctly' },
    ],
    sections: [
      { my: 'စမ်းသပ်ပုံ အဆင့်ဆင့်', en: 'Performing the test' },
      { my: 'Loop ပုံစံများ', en: 'Loop patterns' },
      { my: 'Case လေ့ကျင့်ခန်း', en: 'Practice cases' },
    ],
  },
  {
    id: 'c4', slug: 'child-growth-monitoring', category: 'paediatrics', curve: 'growth', tone: 'dark',
    title: { my: 'ကလေးကြီးထွားမှု စောင့်ကြည့်ခြင်း', en: 'Child Growth Monitoring' },
    summary: { my: 'Growth chart ကို မှတ်သားပြီး စိုးရိမ်ရတဲ့ ပုံစံကို စောစီးစွာ သိနည်း။', en: 'Plot a growth chart and notice a worrying pattern early.' },
    instructor: { my: 'ကလေးကျန်းမာရေး သင်ကြားရေးအဖွဲ့', en: 'Paediatrics teaching team' },
    access: 'free', price: 0, lessons: 6, hours: 1.5,
    objectives: [
      { my: 'အလေးချိန်နှင့် အရပ်ကို chart ပေါ် မှန်ကန်စွာ မှတ်နိုင်မည်', en: 'Plot weight and height correctly' },
      { my: 'Centile လိုင်း ဖြတ်ကျခြင်းကို သိရှိနိုင်မည်', en: 'Recognise a fall across centile lines' },
    ],
    sections: [
      { my: 'တိုင်းတာနည်း', en: 'Measuring accurately' },
      { my: 'Chart ဖတ်နည်း', en: 'Reading the chart' },
    ],
  },
  {
    id: 'c5', slug: 'type-2-diabetes-care', category: 'endocrine', curve: 'glucose', tone: 'light',
    title: { my: 'Type 2 ဆီးချို စီမံကုသခြင်း', en: 'Type 2 Diabetes Care' },
    summary: { my: 'ရောဂါရှာဖွေခြင်း၊ ဆေးရွေးချယ်ခြင်းနှင့် နောက်ဆက်တွဲရောဂါ စစ်ဆေးခြင်း။', en: 'Diagnosis, choosing treatment and screening for complications.' },
    instructor: { my: 'ဟော်မုန်းရောဂါ သင်ကြားရေးအဖွဲ့', en: 'Endocrine teaching team' },
    access: 'purchase', price: 75000, lessons: 20, hours: 8,
    objectives: [
      { my: 'လူနာအလိုက် HbA1c ပန်းတိုင် သတ်မှတ်နိုင်မည်', en: 'Set an HbA1c target for the individual patient' },
      { my: 'နှစ်စဉ် စစ်ဆေးရမယ့် နောက်ဆက်တွဲရောဂါများကို စီစဉ်နိုင်မည်', en: 'Plan the yearly complication checks' },
    ],
    sections: [
      { my: 'ရောဂါရှာဖွေခြင်း', en: 'Making the diagnosis' },
      { my: 'ဆေးရွေးချယ်ခြင်း', en: 'Choosing treatment' },
      { my: 'မျက်စိ၊ ကျောက်ကပ်၊ ခြေထောက် စစ်ဆေးခြင်း', en: 'Eye, kidney and foot checks' },
    ],
  },
  {
    id: 'c6', slug: 'dosing-and-steady-state', category: 'pharmacology', curve: 'dosing', tone: 'dark',
    title: { my: 'ဆေးပမာဏနှင့် Steady State', en: 'Dosing and Steady State' },
    summary: { my: 'Half-life, loading dose နှင့် ကျောက်ကပ်လုပ်ဆောင်မှုအလိုက် ဆေးညှိနည်း။', en: 'Half-life, loading doses and adjusting for kidney function.' },
    instructor: { my: 'ဆေးဝါးဗေဒ သင်ကြားရေးအဖွဲ့', en: 'Pharmacology teaching team' },
    access: 'subscription', price: null, lessons: 9, hours: 3,
    objectives: [
      { my: 'Steady state ရောက်မယ့်အချိန်ကို half-life မှ ခန့်မှန်းနိုင်မည်', en: 'Estimate time to steady state from the half-life' },
      { my: 'Loading dose လိုအပ်ချိန်ကို ဆုံးဖြတ်နိုင်မည်', en: 'Decide when a loading dose is needed' },
    ],
    sections: [
      { my: 'Half-life နှင့် clearance', en: 'Half-life and clearance' },
      { my: 'Loading နှင့် maintenance dose', en: 'Loading and maintenance doses' },
      { my: 'ကျောက်ကပ်အားနည်းသူများ', en: 'Reduced kidney function' },
    ],
  },
];

export const plans = { monthly: 25000, yearly: 240000 };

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

export const sampleLessons = [
  { id: 'l1', title: { my: 'ECG စာရွက်ကို ဖတ်နည်း', en: 'Reading ECG paper' }, duration: 420, startAt: 420 },
  { id: 'l2', title: { my: 'Rate နှင့် rhythm တွက်နည်း', en: 'Working out rate and rhythm' }, duration: 560, startAt: 252 },
  { id: 'l3', title: { my: 'Axis ကို အမြန်ခန့်မှန်းနည်း', en: 'Estimating the axis quickly' }, duration: 380, startAt: 0 },
  { id: 'l4', title: { my: 'ST ပြောင်းလဲမှုများ', en: 'ST segment changes' }, duration: 640, startAt: 0 },
];
