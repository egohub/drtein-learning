import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useI18n } from '@drtein/i18n';
import LessonPlayer from '../components/LessonPlayer.jsx';
import { getState } from '../services/demoStore.js';
import { courseProgress, findCourse, getLessons, resetProgress } from '../services/studentService.js';
import { DEMO_CLOCK } from '../services/video/index.js';

const COURSE = findCourse('resp-overview');
const nextLesson = () => courseProgress(COURSE.id, getState().done).next.id;

export default function LessonDemo() {
  const { t, pick } = useI18n();
  const [activeId, setActiveId] = useState(nextLesson);
  const [round, setRound] = useState(0);

  const reset = () => {
    setRound(round + 1); // A fresh player, so the one that's playing can't write over the reset.
    resetProgress();
    setActiveId(nextLesson());
  };

  return (
    <section id="lesson" className="section">
      <div className="container-xl">
        <div className="section__head">
          <h2>{t('lesson.title')}</h2>
          <p>{t('lesson.lead')}</p>
        </div>
        <LessonPlayer key={round} lessons={getLessons(COURSE.id)} activeId={activeId} onSelect={setActiveId} title={pick(COURSE.title)} curve={COURSE.curve}>
          <button type="button" className="text-button" onClick={reset}><RotateCcw size={16} aria-hidden="true" />{t('lesson.reset')}</button>
        </LessonPlayer>
        <p className="fine-print">{t('lesson.demoNote', { rate: DEMO_CLOCK })}</p>
      </div>
    </section>
  );
}
