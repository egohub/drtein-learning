import { useCallback, useEffect, useRef, useState } from 'react';
import { createPlayer } from '../services/video/index.js';

/**
 * Playback of one lesson. No UI in here. `record(lesson, time, now)` keeps the watched time, and may
 * return a promise; `failed` is true when the end of the lesson couldn't be saved.
 */
export function useLessonPlayer(lesson, { position, done, record }) {
  const time = position[lesson.id] ?? 0;
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [failed, setFailed] = useState(false);
  const player = useRef(null);
  const latest = useRef(time);

  const pause = useCallback(() => {
    if (!player.current) return;
    player.current.destroy();
    player.current = null;
    setPlaying(false);
    if (latest.current < lesson.duration) record(lesson, latest.current, true);
  }, [lesson, record]);

  useEffect(() => player.current?.setRate(rate), [rate]);
  // Changing the lesson or leaving the page stops the old one.
  useEffect(() => pause, [lesson.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const play = () => {
    setFailed(false);
    latest.current = time >= lesson.duration ? 0 : time;
    player.current = createPlayer({
      startAt: latest.current,
      duration: lesson.duration,
      onTime: (now) => {
        latest.current = now;
        const saving = record(lesson, now);
        if (now < lesson.duration) return;
        setPlaying(false);
        player.current = null;
        saving?.catch(() => setFailed(true));
      },
    });
    player.current.setRate(rate);
    player.current.play();
    setPlaying(true);
  };

  return { time, done: Boolean(done[lesson.id]), playing, rate, setRate, play, pause, failed };
}
