import confetti from 'canvas-confetti';

const PASTEL_COLORS = ['#FF62A5', '#9F7AEA', '#FF9D6E', '#34D399', '#FDE047', '#F9A8D4'];

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function launchCelebrationConfetti({ intensity = 'normal' } = {}) {
  if (prefersReducedMotion()) return;

  const count = intensity === 'big' ? 110 : 65;
  confetti({
    particleCount: count,
    spread: intensity === 'big' ? 88 : 68,
    origin: { y: 0.62 },
    colors: PASTEL_COLORS,
    disableForReducedMotion: true,
  });

  if (intensity === 'big') {
    setTimeout(() => {
      if (prefersReducedMotion()) return;
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0.15, y: 0.65 },
        colors: PASTEL_COLORS,
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 0.85, y: 0.65 },
        colors: PASTEL_COLORS,
        disableForReducedMotion: true,
      });
    }, 220);
  }
}
