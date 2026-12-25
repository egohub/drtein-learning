import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useI18n } from '@drtein/i18n';
import { prefersReducedMotion } from '../hooks/useReveal.js';
import Photo from './Photo.jsx';

const SECONDS_PER_SLIDE = 6;

/**
 * Photo slides on a native scroll track, so swiping works without code. They move on by themselves
 * until the visitor takes over, wait while someone is reading or the slides are off screen, and stay
 * still for people who ask their device for less motion.
 */
export default function PhotoSlides({ names, sizes }) {
  const { t } = useI18n();
  const root = useRef(null);
  const track = useRef(null);
  const step = useRef(1);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [reading, setReading] = useState(false);
  const [onScreen, setOnScreen] = useState(false);

  const goTo = (next) =>
    track.current.scrollTo({ left: next * track.current.clientWidth, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || reading || !onScreen) return undefined;
    const timer = setTimeout(() => {
      // Turn back at each end. Jumping from the last slide to the first would sweep past them all.
      if (index + step.current < 0 || index + step.current >= names.length) step.current *= -1;
      goTo(index + step.current);
    }, SECONDS_PER_SLIDE * 1000);
    return () => clearTimeout(timer);
  }, [playing, reading, onScreen, index, names.length]);

  return (
    <section ref={root} className="slides" aria-label={t('slides.label')}>
      <div
        ref={track}
        className="slides__track"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setReading(true)}
        onPointerLeave={() => setReading(false)}
        onPointerDown={() => setPlaying(false)}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {names.map((name, i) => <Photo key={name} name={name} sizes={sizes} eager={i === 0} />)}
      </div>
      <div className="slides__foot">
        <div className="slides__captions" aria-live={playing ? 'off' : 'polite'}>
          {names.map((name, i) => <p key={name} aria-hidden={i !== index}>{t(`slides.captions.${name}`)}</p>)}
        </div>
        <div className="slides__controls">
          {names.map((name, i) => (
            <button key={name} type="button" className="slides__dot" aria-label={t('slides.show', { number: i + 1 })} aria-current={i === index || undefined} onClick={() => { setPlaying(false); goTo(i); }} />
          ))}
          <button type="button" className="dt-icon-button" aria-label={playing ? t('slides.pause') : t('slides.play')} onClick={() => setPlaying(!playing)}>
            {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
}
