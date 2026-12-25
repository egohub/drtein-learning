-- Made by scripts/make-seed.mjs. Sample exam questions and eBook: a clinician has to review them before real use.
insert into public.categories (id, name, sort) values
  ('respiratory', '{"my":"အသက်ရှူလမ်းကြောင်း","en":"Respiratory"}', 0),
  ('cardiovascular', '{"my":"နှလုံးသွေးကြော","en":"Cardiovascular"}', 1),
  ('renal', '{"my":"ကျောက်ကပ်","en":"Renal"}', 2);

insert into public.topics (id, name, sort) values
  ('mechanics', '{"my":"Mechanics of Breathing","en":"Mechanics of breathing"}', 0),
  ('volumes', '{"my":"Lung Volumes","en":"Lung volumes"}', 1),
  ('transport', '{"my":"Gas Transport","en":"Gas transport"}', 2),
  ('control', '{"my":"Control of Breathing","en":"Control of breathing"}', 3);

insert into public.instructors (id, name, degrees, bio, sort) values
  ('drtein', '{"my":"DrTein","en":"DrTein"}', null, null, 0);

insert into public.courses (id, slug, title, summary, category, instructor_id, access, price, curve, tone, sort) values
  ('resp-full', 'respiratory-physiology', '{"my":"Respiratory Physiology","en":"Respiratory Physiology"}', '{"my":"အသက်ရှူလမ်းကြောင်းဆိုင်ရာ အသေးစိတ် သင်ခန်းစာများ။ Mechanics of Breathing ပါဝင်သည်။","en":"Detailed lectures on the respiratory system, including the mechanics of breathing."}', 'respiratory', 'drtein', 'purchase', 35000, 'flowVolume', 'dark', 0),
  ('cardio-full', 'cardiovascular-physiology', '{"my":"Cardiovascular Physiology","en":"Cardiovascular Physiology"}', '{"my":"နှလုံးနှင့် သွေးလည်ပတ်မှုစနစ် အခြေခံသဘောတရားများနှင့် ECG နိဒါန်း။","en":"Core principles of the heart and circulation, with an introduction to the ECG."}', 'cardiovascular', 'drtein', 'purchase', 35000, 'ecg', 'dark', 1),
  ('renal-full', 'renal-physiology', '{"my":"Renal Physiology","en":"Renal Physiology"}', '{"my":"ကျောက်ကပ်၏ လုပ်ငန်းဆောင်တာများ၊ GFR နှင့် Fluid-Electrolyte Balance။","en":"How the kidney works, GFR, and fluid and electrolyte balance."}', 'renal', 'drtein', 'purchase', 35000, 'titration', 'dark', 2),
  ('resp-overview', 'respiratory-overview', '{"my":"Respiratory Overview","en":"Respiratory Overview"}', '{"my":"အသက်ရှူလမ်းကြောင်း Physiology ကို ခြုံငုံသုံးသပ်ထားသော ဗီဒီယိုသင်ခန်းစာများ။","en":"Video lessons giving an overview of respiratory physiology."}', 'respiratory', 'drtein', 'free', 0, 'spirogram', 'light', 3),
  ('cardio-overview', 'cardiovascular-overview', '{"my":"Cardiovascular Overview","en":"Cardiovascular Overview"}', '{"my":"Cardiovascular Physiology ကို ခြုံငုံသုံးသပ်ချက်။","en":"An overview of cardiovascular physiology."}', 'cardiovascular', 'drtein', 'free', 0, 'arterial', 'light', 4),
  ('renal-overview', 'renal-overview', '{"my":"Renal Overview","en":"Renal Overview"}', '{"my":"Renal Physiology ကို ခြုံငုံသုံးသပ်ချက်။","en":"An overview of renal physiology."}', 'renal', 'drtein', 'free', 0, 'autoregulation', 'light', 5);

insert into public.sections (id, course_id, title, sort) values
  ('resp-overview-s1', 'resp-overview', '{"my":"ဗီဒီယိုသင်ခန်းစာများ","en":"Video lessons"}', 0),
  ('resp-full-s1', 'resp-full', '{"my":"ဗီဒီယိုသင်ခန်းစာများ","en":"Video lessons"}', 1);

insert into public.lessons (id, section_id, title, duration, sort) values
  ('resp-overview-1', 'resp-overview-s1', '{"my":"အပိုင်း ၁","en":"Part 1"}', 420, 0),
  ('resp-overview-2', 'resp-overview-s1', '{"my":"အပိုင်း ၂","en":"Part 2"}', 560, 1),
  ('resp-overview-3', 'resp-overview-s1', '{"my":"အပိုင်း ၃","en":"Part 3"}', 380, 2),
  ('resp-overview-4', 'resp-overview-s1', '{"my":"အပိုင်း ၄","en":"Part 4"}', 640, 3),
  ('resp-overview-5', 'resp-overview-s1', '{"my":"အပိုင်း ၅","en":"Part 5"}', 500, 4),
  ('resp-overview-6', 'resp-overview-s1', '{"my":"အပိုင်း ၆","en":"Part 6"}', 450, 5),
  ('resp-overview-7', 'resp-overview-s1', '{"my":"အပိုင်း ၇","en":"Part 7"}', 610, 6),
  ('resp-overview-8', 'resp-overview-s1', '{"my":"အပိုင်း ၈","en":"Part 8"}', 390, 7),
  ('resp-full-1', 'resp-full-s1', '{"my":"Lecture ၁: Mechanics of Breathing","en":"Lecture 1: Mechanics of Breathing"}', 900, 8);

-- A course needs its lessons before it can open.
update public.courses set status = 'available' where id = 'resp-full';
update public.courses set status = 'soon' where id = 'cardio-full';
update public.courses set status = 'soon' where id = 'renal-full';
update public.courses set status = 'available' where id = 'resp-overview';
update public.courses set status = 'soon' where id = 'cardio-overview';
update public.courses set status = 'soon' where id = 'renal-overview';

insert into public.ebooks (id, course_id, title, summary, status, sort) values
  ('respiratory-values', 'resp-overview', '{"my":"Lung volumes နှင့် ညီမျှခြင်းများ","en":"Lung volumes and equations"}', '{"my":"လူကြီးတစ်ဦးရဲ့ ခန့်မှန်းတန်ဖိုးများနဲ့ မကြာခဏ သုံးရတဲ့ ညီမျှခြင်း ၄ ခု။","en":"Approximate adult values and four equations you will use often."}', 'available', 0);

insert into public.ebook_contents (ebook_id, content) values
  ('respiratory-values', '{"volumes":[["Tidal volume (TV)",500],["Inspiratory reserve volume (IRV)",3000],["Expiratory reserve volume (ERV)",1100],["Residual volume (RV)",1200],["Functional residual capacity (FRC = ERV + RV)",2300],["Vital capacity (VC = IRV + TV + ERV)",4600],["Total lung capacity (TLC = VC + RV)",5800]],"equations":[{"name":"Alveolar ventilation","formula":"V̇A = (VT − VD) × RR","note":{"my":"VD က dead space၊ RR က အသက်ရှူနှုန်း ဖြစ်သည်။","en":"VD is dead space and RR is the respiratory rate."}},{"name":"Compliance","formula":"C = ΔV ÷ ΔP","note":{"my":"ဖိအားတစ်ယူနစ် ပြောင်းရင် ထုထည် ဘယ်လောက်ပြောင်းလဲ ဆိုတာ ဖြစ်သည်။","en":"The change in volume for each unit change in pressure."}},{"name":"Alveolar gas equation","formula":"PAO₂ = FiO₂ × (PB − 47) − PaCO₂ ÷ R","note":{"my":"ပင်လယ်ရေမျက်နှာပြင်မှာ လေရှူနေရင် ခန့်မှန်း 100 mmHg (R = 0.8) ဖြစ်သည်။","en":"About 100 mmHg breathing air at sea level, with R = 0.8."}},{"name":"Laplace''s law","formula":"P = 2T ÷ r","note":{"my":"Alveolus ငယ်လေ ပွင့်နေဖို့ ဖိအားပိုလိုလေ ဖြစ်လို့ surfactant အရေးကြီးသည်။","en":"A smaller alveolus needs more pressure to stay open, which is why surfactant matters."}}]}');

insert into public.questions (id, topic, type, stem, options, answer, explanation, status, sort) values
  ('rq1', 'mechanics', 'single', '{"my":"ပုံမှန် ငြိမ်သက်စွာ ရှူသွင်းချိန်မှာ အဓိက အလုပ်လုပ်တဲ့ ကြွက်သားက ဘယ်ဟာလဲ။","en":"Which muscle does most of the work of quiet inspiration?"}', '[{"id":"a","text":{"my":"Diaphragm","en":"Diaphragm"}},{"id":"b","text":{"my":"Sternocleidomastoid","en":"Sternocleidomastoid"}},{"id":"c","text":{"my":"Rectus abdominis","en":"Rectus abdominis"}},{"id":"d","text":{"my":"Internal intercostals","en":"Internal intercostals"}}]', '"a"', '{"my":"Diaphragm ကျုံ့ရင် ရင်ခေါင်းထုထည် ကျယ်လာပြီး လေဝင်ပါတယ်။ Sternocleidomastoid က အားစိုက်ရှူသွင်းချိန်မှာ ကူညီပြီး abdominal ကြွက်သားတွေက အားစိုက်ရှူထုတ်ချိန်မှာ သုံးပါတယ်။","en":"The diaphragm descends as it contracts and enlarges the chest. Sternocleidomastoid helps in forced inspiration, and the abdominal muscles act in forced expiration."}', 'active', 0),
  ('rq2', 'mechanics', 'single', '{"my":"Surfactant ရဲ့ အဓိက လုပ်ဆောင်ချက်က ဘာလဲ။","en":"What is the main effect of surfactant?"}', '[{"id":"a","text":{"my":"Alveoli ထဲက surface tension ကို လျှော့ချသည်","en":"It lowers surface tension in the alveoli"}},{"id":"b","text":{"my":"Airway resistance ကို တိုးစေသည်","en":"It raises airway resistance"}},{"id":"c","text":{"my":"သွေးထဲ oxygen သယ်ဆောင်သည်","en":"It carries oxygen in the blood"}},{"id":"d","text":{"my":"Lung compliance ကို လျှော့ချသည်","en":"It lowers lung compliance"}}]', '"a"', '{"my":"Surface tension လျော့တဲ့အတွက် compliance တိုးပြီး alveoli ငယ်တွေ ပိတ်ကျတာကို ကာကွယ်ပါတယ်။","en":"Lower surface tension makes the lung more compliant and helps stop small alveoli from collapsing."}', 'active', 1),
  ('rq3', 'volumes', 'boolean', '{"my":"Residual volume ကို ရိုးရိုး spirometry နဲ့ တိုက်ရိုက် တိုင်းနိုင်သည်။","en":"Residual volume can be measured directly by simple spirometry."}', null, '"false"', '{"my":"Residual volume က အဆုတ်ထဲက ဘယ်တော့မှ မထွက်လို့ spirometer က မတိုင်းနိုင်ပါ။ Helium dilution၊ nitrogen washout ဒါမှမဟုတ် body plethysmography လိုပါတယ်။","en":"That air never leaves the lung, so a spirometer cannot record it. Helium dilution, nitrogen washout or body plethysmography is needed."}', 'active', 2),
  ('rq4', 'transport', 'multiple', '{"my":"Oxygen-haemoglobin dissociation curve ကို ညာဘက် ရွှေ့စေတာတွေ ရွေးပါ။","en":"Which of these shift the oxygen-haemoglobin dissociation curve to the right?"}', '[{"id":"a","text":{"my":"အပူချိန် တက်ခြင်း","en":"A rise in temperature"}},{"id":"b","text":{"my":"PCO₂ တက်ခြင်း","en":"A rise in PCO₂"}},{"id":"c","text":{"my":"2,3-BPG တက်ခြင်း","en":"A rise in 2,3-BPG"}},{"id":"d","text":{"my":"pH တက်ခြင်း","en":"A rise in pH"}}]', '["a","b","c"]', '{"my":"ညာဘက်ရွှေ့ရင် haemoglobin က tissue တွေကို oxygen ပိုလွယ်လွယ် ပေးပါတယ်။ pH တက်ရင်တော့ ဘယ်ဘက်ကို ရွှေ့ပါတယ်။","en":"A right shift means haemoglobin gives up oxygen to the tissues more easily. A rise in pH shifts the curve to the left."}', 'active', 3),
  ('rq5', 'volumes', 'short', '{"my":"Tidal volume 500 mL၊ dead space 150 mL၊ အသက်ရှူနှုန်း တစ်မိနစ် 12 ကြိမ် ဖြစ်ရင် alveolar ventilation က တစ်မိနစ် ဘယ်နှ mL လဲ။","en":"Tidal volume is 500 mL, dead space is 150 mL and the respiratory rate is 12 per minute. What is the alveolar ventilation in mL per minute?"}', null, '["4200","4.2l","4.2l/min"]', '{"my":"(500 − 150) × 12 = 4200 mL/min ဖြစ်ပါတယ်။","en":"(500 − 150) × 12 = 4200 mL/min."}', 'active', 4),
  ('rq6', 'transport', 'single', '{"my":"သွေးထဲမှာ CO₂ အများဆုံးကို ဘယ်ပုံစံနဲ့ သယ်ဆောင်သလဲ။","en":"In what form is most CO₂ carried in the blood?"}', '[{"id":"a","text":{"my":"Bicarbonate","en":"Bicarbonate"}},{"id":"b","text":{"my":"Dissolved CO₂","en":"Dissolved CO₂"}},{"id":"c","text":{"my":"Carbaminohaemoglobin","en":"Carbaminohaemoglobin"}},{"id":"d","text":{"my":"Carboxyhaemoglobin","en":"Carboxyhaemoglobin"}}]', '"a"', '{"my":"CO₂ အများစုက red cell ထဲမှာ carbonic anhydrase ကြောင့် bicarbonate ဖြစ်သွားပါတယ်။ Carboxyhaemoglobin ဆိုတာ carbon monoxide နဲ့ ပေါင်းထားတာ ဖြစ်ပါတယ်။","en":"Carbonic anhydrase in the red cells turns most of it into bicarbonate. Carboxyhaemoglobin is haemoglobin bound to carbon monoxide."}', 'active', 5),
  ('rq7', 'control', 'single', '{"my":"Central chemoreceptor တွေက ဘာကို အဓိက တုံ့ပြန်သလဲ။","en":"What do the central chemoreceptors mainly respond to?"}', '[{"id":"a","text":{"my":"Brain extracellular fluid ထဲက H⁺","en":"H⁺ in the brain extracellular fluid"}},{"id":"b","text":{"my":"Arterial PO₂ ကျဆင်းခြင်း","en":"A fall in arterial PO₂"}},{"id":"c","text":{"my":"Haemoglobin ပမာဏ","en":"Haemoglobin concentration"}},{"id":"d","text":{"my":"အဆုတ် ဆန့်ကားမှု","en":"Stretch of the lung"}}]', '"a"', '{"my":"CO₂ က blood-brain barrier ကို ဖြတ်ပြီး H⁺ ကို တိုးစေပါတယ်။ PO₂ ကျတာကိုတော့ peripheral chemoreceptor တွေက အဓိက သိပါတယ်။","en":"CO₂ crosses the blood-brain barrier and raises H⁺ there. A fall in PO₂ is sensed mainly by the peripheral chemoreceptors."}', 'active', 6),
  ('rq8', 'mechanics', 'boolean', '{"my":"FRC မှာ အဆုတ်ရဲ့ အတွင်းဘက်ဆွဲအားနဲ့ chest wall ရဲ့ အပြင်ဘက်ဆွဲအားက ညီမျှနေသည်။","en":"At functional residual capacity, the inward recoil of the lungs balances the outward recoil of the chest wall."}', null, '"true"', '{"my":"FRC က relaxation volume ဖြစ်ပြီး ကြွက်သားတွေ အားမစိုက်ဘဲ ငြိမ်နေနိုင်တဲ့ နေရာ ဖြစ်ပါတယ်။","en":"FRC is the resting point of the system, held without any muscle effort."}', 'active', 7);

insert into public.exams (id, course_id, title, count, minutes, pass_percent, max_attempts, status, sort) values
  ('resp-overview-exam', 'resp-overview', '{"my":"Respiratory Overview စာမေးပွဲ","en":"Respiratory Overview exam"}', 6, 10, 60, 3, 'available', 0);

insert into public.exam_questions (exam_id, question_id) values
  ('resp-overview-exam', 'rq1'),
  ('resp-overview-exam', 'rq2'),
  ('resp-overview-exam', 'rq3'),
  ('resp-overview-exam', 'rq4'),
  ('resp-overview-exam', 'rq5'),
  ('resp-overview-exam', 'rq6'),
  ('resp-overview-exam', 'rq7'),
  ('resp-overview-exam', 'rq8');
