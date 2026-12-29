import { ReactNode, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface AnimatedContentProps {
  children: ReactNode;
  className?: string;
  distance?: number;
  direction?: 'vertical' | 'horizontal';
  reverse?: boolean;
  duration?: number;
  ease?: string;
  initialOpacity?: number;
  animateOpacity?: boolean;
  scale?: number;
  blur?: number;
  threshold?: number;
  delay?: number;
  stagger?: number;
  trigger?: 'scroll' | 'mount';
  once?: boolean;
  onComplete?: () => void;
}

export function AnimatedContent({
  children,
  className = '',
  distance = 50,
  direction = 'vertical',
  reverse = false,
  duration = 0.65,
  ease = 'power3.out',
  initialOpacity = 0,
  animateOpacity = true,
  scale = 1,
  blur = 0,
  threshold = 0.15,
  delay = 0,
  stagger = 0,
  trigger = 'scroll',
  once = true,
  onComplete,
}: AnimatedContentProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      onComplete?.();
      return;
    }

    const targets =
      stagger > 0 && el.children.length > 0 ? Array.from(el.children) : el;

    const axis = direction === 'horizontal' ? 'x' : 'y';
    const offset = reverse ? -distance : distance;
    const startPct = Math.round((1 - Math.min(Math.max(threshold, 0), 0.95)) * 100);

    const ctx = gsap.context(() => {
      const fromVars: gsap.TweenVars = {
        [axis]: offset,
        scale,
        opacity: animateOpacity ? initialOpacity : 1,
      };

      const toVars: gsap.TweenVars = {
        [axis]: 0,
        scale: 1,
        opacity: 1,
        duration,
        ease,
        delay,
        clearProps: 'transform,opacity,filter',
        onComplete,
      };

      if (blur > 0) {
        fromVars.filter = `blur(${blur}px)`;
        toVars.filter = 'blur(0px)';
      }

      if (stagger > 0 && Array.isArray(targets)) {
        toVars.stagger = stagger;
      }

      if (trigger === 'mount') {
        gsap.fromTo(targets, fromVars, toVars);
      } else {
        gsap.fromTo(targets, fromVars, {
          ...toVars,
          scrollTrigger: {
            trigger: el,
            start: `top ${startPct}%`,
            once,
            toggleActions: once ? 'play none none none' : 'play none none reverse',
          },
        });
      }
    }, ref);

    const rafId =
      trigger === 'scroll' ? window.requestAnimationFrame(() => ScrollTrigger.refresh()) : 0;

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [
    distance,
    direction,
    reverse,
    duration,
    ease,
    initialOpacity,
    animateOpacity,
    scale,
    blur,
    threshold,
    delay,
    stagger,
    trigger,
    once,
    onComplete,
  ]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export default AnimatedContent;
