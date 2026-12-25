/**
 * Stands in for a video host. Every provider (Cloudflare Stream, Bunny Stream, ...) gets a file that
 * returns this same player shape, so the lesson screen never depends on which one is chosen:
 *
 *   createPlayer({ startAt, duration, onTime }) => { play, pause, setRate, destroy }
 */
export const DEMO_CLOCK = 20;
const TICK_MS = 100;

export function createPlayer({ startAt = 0, duration, onTime }) {
  let time = startAt;
  let rate = 1;
  let timer = null;

  const pause = () => {
    clearInterval(timer);
    timer = null;
  };
  const play = () => {
    if (timer) return;
    timer = setInterval(() => {
      time = Math.min(duration, time + (TICK_MS / 1000) * rate * DEMO_CLOCK);
      if (time >= duration) pause();
      onTime(time);
    }, TICK_MS);
  };
  return { play, pause, setRate: (next) => { rate = next; }, destroy: pause };
}
