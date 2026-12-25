/** Written for this sample, not supplied by the instructor. Needs the same review as the exam questions. */
export const ebooks = [
  {
    id: 'respiratory-values', courseId: 'resp-overview', status: 'available',
    title: { my: 'Lung volumes နှင့် ညီမျှခြင်းများ', en: 'Lung volumes and equations' },
    summary: { my: 'လူကြီးတစ်ဦးရဲ့ ခန့်မှန်းတန်ဖိုးများနဲ့ မကြာခဏ သုံးရတဲ့ ညီမျှခြင်း ၄ ခု။', en: 'Approximate adult values and four equations you will use often.' },
    volumes: [
      ['Tidal volume (TV)', 500], ['Inspiratory reserve volume (IRV)', 3000], ['Expiratory reserve volume (ERV)', 1100], ['Residual volume (RV)', 1200],
      ['Functional residual capacity (FRC = ERV + RV)', 2300], ['Vital capacity (VC = IRV + TV + ERV)', 4600], ['Total lung capacity (TLC = VC + RV)', 5800],
    ],
    equations: [
      { name: 'Alveolar ventilation', formula: 'V̇A = (VT − VD) × RR', note: { my: 'VD က dead space၊ RR က အသက်ရှူနှုန်း ဖြစ်သည်။', en: 'VD is dead space and RR is the respiratory rate.' } },
      { name: 'Compliance', formula: 'C = ΔV ÷ ΔP', note: { my: 'ဖိအားတစ်ယူနစ် ပြောင်းရင် ထုထည် ဘယ်လောက်ပြောင်းလဲ ဆိုတာ ဖြစ်သည်။', en: 'The change in volume for each unit change in pressure.' } },
      { name: 'Alveolar gas equation', formula: 'PAO₂ = FiO₂ × (PB − 47) − PaCO₂ ÷ R', note: { my: 'ပင်လယ်ရေမျက်နှာပြင်မှာ လေရှူနေရင် ခန့်မှန်း 100 mmHg (R = 0.8) ဖြစ်သည်။', en: 'About 100 mmHg breathing air at sea level, with R = 0.8.' } },
      { name: "Laplace's law", formula: 'P = 2T ÷ r', note: { my: 'Alveolus ငယ်လေ ပွင့်နေဖို့ ဖိအားပိုလိုလေ ဖြစ်လို့ surfactant အရေးကြီးသည်။', en: 'A smaller alveolus needs more pressure to stay open, which is why surfactant matters.' } },
    ],
  },
];
