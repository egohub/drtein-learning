import { useEffect } from 'react';

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Sections below the first screen fade in once as they are reached. Anything already on screen, or
 * scrolled past, is left alone, so nothing flashes and nothing can stay hidden behind the visitor.
 */
export function useReveal(selector) {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const waiting = [...document.querySelectorAll(selector)].filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    waiting.forEach((el) => { el.dataset.reveal = 'waiting'; });
    const observer = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting || e.boundingClientRect.top < 0).forEach(({ target }) => {
        target.dataset.reveal = 'shown';
        observer.unobserve(target);
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    waiting.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      waiting.forEach((el) => { delete el.dataset.reveal; });
    };
  }, [selector]);
}
