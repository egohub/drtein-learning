import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { createStore } from '@drtein/data';
import { courses, lessons as allLessons, sections } from '@drtein/data/content/courses';
import { useI18n } from '@drtein/i18n';
import LessonPlayer from '../components/LessonPlayer.jsx';
import { DEMO_CLOCK } from '../services/video/index.js';

/** A try-out for visitors. It never leaves the page and has nothing to do with a student's own progress. */
const COURSE = courses.find((c) => c.id === 'resp-overview');
const LESSONS = allLessons.filter((l) => sections.find((s) => s.id === l.sectionId).courseId === COURSE.id);
const initial = () => ({ position: { [LESSONS[0].id]: LESSONS[0].duration, [LESSONS[1].id]: 252 }, done: { [LESSONS[0].id]: true } });
const demo = createStore(initial);
const record = (lesson, time) => {
  demo.update((s) => ({
    position: { ...s.position, [lesson.id]: time },
    done: time >= lesson.duration ? { ...s.done, [lesson.id]: true } : s.done,
  }));
};
const nextLesson = () => (LESSONS.find((l) => !demo.get().done[l.id]) ?? LESSONS[0]).id;

export default function LessonDemo() {
  const { t, pick } = useI18n();
  const [activeId, setActiveId] = useState(nextLesson);
  const [round, setRound] = useState(0);
  const progress = demo.use((s) => s);

  const reset = () => {
    setRound(round + 1); // A fresh player, so the one that's playing can't write over the reset.
    setActiveId(LESSONS[1].id);
    setTimeout(() => demo.update(initial)); // After the old player has kept its last second.
  };

  return (
    <section id="lesson" className="section">
      <div className="container-xl">
        <div className="section__head">
          <h2>{t('lesson.title')}</h2>
          <p>{t('lesson.lead')}</p>
        </div>
        <LessonPlayer key={round} lessons={LESSONS} progress={{ ...progress, record }} activeId={activeId} onSelect={setActiveId} title={pick(COURSE.title)} curve={COURSE.curve}>
          <button type="button" className="text-button" onClick={reset}><RotateCcw size={16} aria-hidden="true" />{t('lesson.reset')}</button>
        </LessonPlayer>
        <p className="fine-print">{t('lesson.demoNote', { rate: DEMO_CLOCK })}</p>
      </div>
    </section>
  );
}
