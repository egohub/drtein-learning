/**
 * Sample question bank. It needs review by a clinician or physiologist before real use.
 * Types: single, multiple, boolean (options are the ids 'true' and 'false'), short (list of accepted answers).
 */
export const topics = {
  mechanics: { my: 'Mechanics of Breathing', en: 'Mechanics of breathing' },
  volumes: { my: 'Lung Volumes', en: 'Lung volumes' },
  transport: { my: 'Gas Transport', en: 'Gas transport' },
  control: { my: 'Control of Breathing', en: 'Control of breathing' },
};

const same = (text) => ({ my: text, en: text });

export const questions = [
  {
    id: 'rq1', status: 'active', topic: 'mechanics', type: 'single',
    stem: { my: 'ပုံမှန် ငြိမ်သက်စွာ ရှူသွင်းချိန်မှာ အဓိက အလုပ်လုပ်တဲ့ ကြွက်သားက ဘယ်ဟာလဲ။', en: 'Which muscle does most of the work of quiet inspiration?' },
    options: [{ id: 'a', text: same('Diaphragm') }, { id: 'b', text: same('Sternocleidomastoid') }, { id: 'c', text: same('Rectus abdominis') }, { id: 'd', text: same('Internal intercostals') }],
    answer: 'a',
    explanation: { my: 'Diaphragm ကျုံ့ရင် ရင်ခေါင်းထုထည် ကျယ်လာပြီး လေဝင်ပါတယ်။ Sternocleidomastoid က အားစိုက်ရှူသွင်းချိန်မှာ ကူညီပြီး abdominal ကြွက်သားတွေက အားစိုက်ရှူထုတ်ချိန်မှာ သုံးပါတယ်။', en: 'The diaphragm descends as it contracts and enlarges the chest. Sternocleidomastoid helps in forced inspiration, and the abdominal muscles act in forced expiration.' },
  },
  {
    id: 'rq2', status: 'active', topic: 'mechanics', type: 'single',
    stem: { my: 'Surfactant ရဲ့ အဓိက လုပ်ဆောင်ချက်က ဘာလဲ။', en: 'What is the main effect of surfactant?' },
    options: [
      { id: 'a', text: { my: 'Alveoli ထဲက surface tension ကို လျှော့ချသည်', en: 'It lowers surface tension in the alveoli' } },
      { id: 'b', text: { my: 'Airway resistance ကို တိုးစေသည်', en: 'It raises airway resistance' } },
      { id: 'c', text: { my: 'သွေးထဲ oxygen သယ်ဆောင်သည်', en: 'It carries oxygen in the blood' } },
      { id: 'd', text: { my: 'Lung compliance ကို လျှော့ချသည်', en: 'It lowers lung compliance' } },
    ],
    answer: 'a',
    explanation: { my: 'Surface tension လျော့တဲ့အတွက် compliance တိုးပြီး alveoli ငယ်တွေ ပိတ်ကျတာကို ကာကွယ်ပါတယ်။', en: 'Lower surface tension makes the lung more compliant and helps stop small alveoli from collapsing.' },
  },
  {
    id: 'rq3', status: 'active', topic: 'volumes', type: 'boolean',
    stem: { my: 'Residual volume ကို ရိုးရိုး spirometry နဲ့ တိုက်ရိုက် တိုင်းနိုင်သည်။', en: 'Residual volume can be measured directly by simple spirometry.' },
    answer: 'false',
    explanation: { my: 'Residual volume က အဆုတ်ထဲက ဘယ်တော့မှ မထွက်လို့ spirometer က မတိုင်းနိုင်ပါ။ Helium dilution၊ nitrogen washout ဒါမှမဟုတ် body plethysmography လိုပါတယ်။', en: 'That air never leaves the lung, so a spirometer cannot record it. Helium dilution, nitrogen washout or body plethysmography is needed.' },
  },
  {
    id: 'rq4', status: 'active', topic: 'transport', type: 'multiple',
    stem: { my: 'Oxygen-haemoglobin dissociation curve ကို ညာဘက် ရွှေ့စေတာတွေ ရွေးပါ။', en: 'Which of these shift the oxygen-haemoglobin dissociation curve to the right?' },
    options: [
      { id: 'a', text: { my: 'အပူချိန် တက်ခြင်း', en: 'A rise in temperature' } },
      { id: 'b', text: { my: 'PCO₂ တက်ခြင်း', en: 'A rise in PCO₂' } },
      { id: 'c', text: { my: '2,3-BPG တက်ခြင်း', en: 'A rise in 2,3-BPG' } },
      { id: 'd', text: { my: 'pH တက်ခြင်း', en: 'A rise in pH' } },
    ],
    answer: ['a', 'b', 'c'],
    explanation: { my: 'ညာဘက်ရွှေ့ရင် haemoglobin က tissue တွေကို oxygen ပိုလွယ်လွယ် ပေးပါတယ်။ pH တက်ရင်တော့ ဘယ်ဘက်ကို ရွှေ့ပါတယ်။', en: 'A right shift means haemoglobin gives up oxygen to the tissues more easily. A rise in pH shifts the curve to the left.' },
  },
  {
    id: 'rq5', status: 'active', topic: 'volumes', type: 'short',
    stem: { my: 'Tidal volume 500 mL၊ dead space 150 mL၊ အသက်ရှူနှုန်း တစ်မိနစ် 12 ကြိမ် ဖြစ်ရင် alveolar ventilation က တစ်မိနစ် ဘယ်နှ mL လဲ။', en: 'Tidal volume is 500 mL, dead space is 150 mL and the respiratory rate is 12 per minute. What is the alveolar ventilation in mL per minute?' },
    answer: ['4200', '4.2l', '4.2l/min'],
    explanation: { my: '(500 − 150) × 12 = 4200 mL/min ဖြစ်ပါတယ်။', en: '(500 − 150) × 12 = 4200 mL/min.' },
  },
  {
    id: 'rq6', status: 'active', topic: 'transport', type: 'single',
    stem: { my: 'သွေးထဲမှာ CO₂ အများဆုံးကို ဘယ်ပုံစံနဲ့ သယ်ဆောင်သလဲ။', en: 'In what form is most CO₂ carried in the blood?' },
    options: [{ id: 'a', text: same('Bicarbonate') }, { id: 'b', text: same('Dissolved CO₂') }, { id: 'c', text: same('Carbaminohaemoglobin') }, { id: 'd', text: same('Carboxyhaemoglobin') }],
    answer: 'a',
    explanation: { my: 'CO₂ အများစုက red cell ထဲမှာ carbonic anhydrase ကြောင့် bicarbonate ဖြစ်သွားပါတယ်။ Carboxyhaemoglobin ဆိုတာ carbon monoxide နဲ့ ပေါင်းထားတာ ဖြစ်ပါတယ်။', en: 'Carbonic anhydrase in the red cells turns most of it into bicarbonate. Carboxyhaemoglobin is haemoglobin bound to carbon monoxide.' },
  },
  {
    id: 'rq7', status: 'active', topic: 'control', type: 'single',
    stem: { my: 'Central chemoreceptor တွေက ဘာကို အဓိက တုံ့ပြန်သလဲ။', en: 'What do the central chemoreceptors mainly respond to?' },
    options: [
      { id: 'a', text: { my: 'Brain extracellular fluid ထဲက H⁺', en: 'H⁺ in the brain extracellular fluid' } },
      { id: 'b', text: { my: 'Arterial PO₂ ကျဆင်းခြင်း', en: 'A fall in arterial PO₂' } },
      { id: 'c', text: { my: 'Haemoglobin ပမာဏ', en: 'Haemoglobin concentration' } },
      { id: 'd', text: { my: 'အဆုတ် ဆန့်ကားမှု', en: 'Stretch of the lung' } },
    ],
    answer: 'a',
    explanation: { my: 'CO₂ က blood-brain barrier ကို ဖြတ်ပြီး H⁺ ကို တိုးစေပါတယ်။ PO₂ ကျတာကိုတော့ peripheral chemoreceptor တွေက အဓိက သိပါတယ်။', en: 'CO₂ crosses the blood-brain barrier and raises H⁺ there. A fall in PO₂ is sensed mainly by the peripheral chemoreceptors.' },
  },
  {
    id: 'rq8', status: 'active', topic: 'mechanics', type: 'boolean',
    stem: { my: 'FRC မှာ အဆုတ်ရဲ့ အတွင်းဘက်ဆွဲအားနဲ့ chest wall ရဲ့ အပြင်ဘက်ဆွဲအားက ညီမျှနေသည်။', en: 'At functional residual capacity, the inward recoil of the lungs balances the outward recoil of the chest wall.' },
    answer: 'true',
    explanation: { my: 'FRC က relaxation volume ဖြစ်ပြီး ကြွက်သားတွေ အားမစိုက်ဘဲ ငြိမ်နေနိုင်တဲ့ နေရာ ဖြစ်ပါတယ်။', en: 'FRC is the resting point of the system, held without any muscle effort.' },
  },
];

/** Each attempt draws `count` questions from the course's bank. */
export const exams = [
  { id: 'resp-overview-exam', courseId: 'resp-overview', title: { my: 'Respiratory Overview စာမေးပွဲ', en: 'Respiratory Overview exam' }, bank: questions.map((q) => q.id), count: 6, minutes: 10, passPercent: 60, maxAttempts: 3, status: 'available' },
];
