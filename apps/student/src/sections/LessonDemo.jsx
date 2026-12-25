import { CircleCheck, CirclePlay, Pause, Play, RotateCcw } from 'lucide-react';
import { Curve, SegmentedControl } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import Photo from '../components/Photo.jsx';
import { useLessonPlayer } from '../hooks/useLessonPlayer.js';
import { getSampleLessons } from '../services/courseService.js';
import { DEMO_CLOCK } from '../services/video/index.js';

const lessons = getSampleLessons();
const RATES = [1, 1.5, 2];

export default function LessonDemo() {
  const { t, pick, formatClock, formatNumber } = useI18n();
  const { active, progress, playing, rate, setRate, play, pause, select, reset, isDone } = useLessonPlayer(lessons);

  const time = progress[active.id];
  const percent = Math.round((time / active.duration) * 100);
  let playLabel = t('lesson.play');
  if (isDone(active)) playLabel = t('lesson.replay');
  else if (time > 0) playLabel = t('lesson.resume', { time: formatClock(time) });

  return (
    <section id="lesson" className="section">
      <div className="container-xl">
        <div className="lesson-intro">
          <div className="section__head">
            <h2>{t('lesson.title')}</h2>
            <p>{t('lesson.lead')}</p>
          </div>
          <Photo name="phone" sizes="(min-width: 768px) 40vw, 100vw" />
        </div>
        <div className="player">
          <div className="player__main">
            <div className="player__screen">
              <Curve name="spirogram" tone="dark" />
              <p>{pick(active.title)}</p>
            </div>
            <div className="player__bar" role="progressbar" aria-label={t('lesson.progress')} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${percent}%` }} />
            </div>
            <div className="player__controls">
              <button type="button" className="btn btn-primary" onClick={playing ? pause : play}>
                {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
                {playing ? t('lesson.pause') : playLabel}
              </button>
              <span className="player__time">{t('lesson.watched', { time: formatClock(time), duration: formatClock(active.duration) })}</span>
              <SegmentedControl size="sm" label={t('lesson.speed')} value={rate} onChange={setRate} options={RATES.map((r) => ({ value: r, label: `${formatNumber(r)}×` }))} />
            </div>
          </div>
          <div className="player__list">
            <h3>{t('lesson.listTitle')}</h3>
            <p>{t('lesson.courseProgress', { total: lessons.length, done: lessons.filter(isDone).length })}</p>
            <ul>
              {lessons.map((l) => (
                <li key={l.id}>
                  <button type="button" aria-current={l.id === active.id || undefined} onClick={() => select(l.id)}>
                    {isDone(l) ? <CircleCheck size={20} aria-hidden="true" /> : <CirclePlay size={20} aria-hidden="true" />}
                    <span>{pick(l.title)}{isDone(l) && <span className="visually-hidden"> {t('lesson.done')}</span>}</span>
                    <span className="player__duration">{formatClock(l.duration)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="text-button" onClick={reset}><RotateCcw size={16} aria-hidden="true" />{t('lesson.reset')}</button>
          </div>
        </div>
        <p className="fine-print">{t('lesson.demoNote', { rate: DEMO_CLOCK })}</p>
      </div>
    </section>
  );
}
