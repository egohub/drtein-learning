import { CircleCheck, CirclePlay, Pause, Play } from 'lucide-react';
import { Curve, SegmentedControl } from '@drtein/ui';
import { useI18n } from '@drtein/i18n';
import { useLessonPlayer } from '../hooks/useLessonPlayer.js';

const RATES = [1, 1.5, 2];

/** Screen and controls for one lesson, beside the course's lesson list. `progress` is { position, done, record }. `children` goes under the list. */
export default function LessonPlayer({ lessons, activeId, onSelect, title, curve, progress, children }) {
  const { t, pick, formatClock, formatNumber } = useI18n();
  const active = lessons.find((l) => l.id === activeId);
  const { time, playing, rate, setRate, play, pause, failed } = useLessonPlayer(active, progress);
  const { done } = progress;

  const percent = Math.round((time / active.duration) * 100);
  let playLabel = t('lesson.play');
  if (time >= active.duration) playLabel = t('lesson.replay');
  else if (time > 0) playLabel = t('lesson.resume', { time: formatClock(time) });

  return (
    <div className="player">
      <div className="player__main">
        <div className="player__screen">
          <Curve name={curve} tone="dark" />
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
        <div role="alert">{failed && <p className="player__failed">{t('lesson.notSaved')}</p>}</div>
      </div>
      <div className="player__list">
        <h3>{title}</h3>
        <p>{t('lesson.courseProgress', { total: lessons.length, done: lessons.filter((l) => done[l.id]).length })}</p>
        <ul>
          {lessons.map((l) => (
            <li key={l.id}>
              <button type="button" aria-current={l.id === active.id || undefined} onClick={() => onSelect(l.id)}>
                {done[l.id] ? <CircleCheck size={20} aria-hidden="true" /> : <CirclePlay size={20} aria-hidden="true" />}
                <span>{pick(l.title)}{done[l.id] && <span className="visually-hidden"> {t('lesson.done')}</span>}</span>
                <span className="player__duration">{formatClock(l.duration)}</span>
              </button>
            </li>
          ))}
        </ul>
        {children}
      </div>
    </div>
  );
}
