import { useCallback, useEffect, useRef, useState } from 'react';
import { createPlayer } from '../services/video/index.js';

const STORAGE_KEY = 'drtein.demo.progress';

const initialProgress = (lessons) => Object.fromEntries(lessons.map((l) => [l.id, l.startAt]));

function readProgress(lessons) {
  const progress = initialProgress(lessons);
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {};
    for (const l of lessons) {
      if (Number.isFinite(stored[l.id])) progress[l.id] = Math.min(l.duration, Math.max(0, stored[l.id]));
    }
  } catch {
    // Missing or unreadable progress starts from the sample values.
  }
  return progress;
}

/** Playback plus watched-time progress for a list of lessons. No UI in here. */
export function useLessonPlayer(lessons) {
  const [progress, setProgress] = useState(() => readProgress(lessons));
  const [activeId, setActiveId] = useState(() => (lessons.find((l) => progress[l.id] < l.duration) ?? lessons[0]).id);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const player = useRef(null);

  const active = lessons.find((l) => l.id === activeId);
  const isDone = useCallback((l) => progress[l.id] >= l.duration, [progress]);

  useEffect(() => () => player.current?.destroy(), []);
  useEffect(() => player.current?.setRate(rate), [rate]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Without storage, progress lasts for this visit only.
    }
  }, [progress]);

  const pause = useCallback(() => {
    player.current?.pause();
    setPlaying(false);
  }, []);

  const play = () => {
    player.current?.destroy();
    const startAt = isDone(active) ? 0 : progress[active.id];
    player.current = createPlayer({
      startAt,
      duration: active.duration,
      onTime: (time) => {
        setProgress((p) => ({ ...p, [active.id]: time }));
        if (time >= active.duration) setPlaying(false);
      },
    });
    player.current.setRate(rate);
    player.current.play();
    setPlaying(true);
  };

  const select = (id) => {
    pause();
    setActiveId(id);
  };

  const reset = () => {
    pause();
    setProgress(initialProgress(lessons));
    setActiveId((lessons.find((l) => l.startAt < l.duration) ?? lessons[0]).id);
  };

  return { active, progress, playing, rate, setRate, play, pause, select, reset, isDone };
}
