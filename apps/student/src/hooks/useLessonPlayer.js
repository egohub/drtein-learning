import { useCallback, useEffect, useRef, useState } from 'react';
import { useDemo } from '../services/demoStore.js';
import { recordTime } from '../services/studentService.js';
import { createPlayer } from '../services/video/index.js';

/** Playback of one lesson, with the watched time saved as it plays. No UI in here. */
export function useLessonPlayer(lesson) {
  const time = useDemo((s) => s.position[lesson.id]) ?? 0;
  const done = useDemo((s) => Boolean(s.done[lesson.id]));
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const player = useRef(null);

  const pause = useCallback(() => {
    player.current?.pause();
    setPlaying(false);
  }, []);

  useEffect(() => player.current?.setRate(rate), [rate]);
  // Changing the lesson or leaving the page stops the old one.
  useEffect(() => () => {
    player.current?.destroy();
    setPlaying(false);
  }, [lesson.id]);

  const play = () => {
    player.current?.destroy();
    player.current = createPlayer({
      startAt: time >= lesson.duration ? 0 : time,
      duration: lesson.duration,
      onTime: (now) => {
        recordTime(lesson, now);
        if (now >= lesson.duration) setPlaying(false);
      },
    });
    player.current.setRate(rate);
    player.current.play();
    setPlaying(true);
  };

  return { time, done, playing, rate, setRate, play, pause };
}
