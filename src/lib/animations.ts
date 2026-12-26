import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, type RefObject } from 'react';

gsap.registerPlugin(ScrollTrigger);

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useGsapPageAnimations(
  containerRef: RefObject<HTMLElement | null>,
  deps: ReadonlyArray<unknown> = []
) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // Staggered hero entrance
      const heroItems = el.querySelectorAll<HTMLElement>('[data-gsap="hero"]');
      if (heroItems.length > 0) {
        gsap.fromTo(
          heroItems,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }

      // Smooth ambient floating card
      const floatItems = el.querySelectorAll<HTMLElement>('[data-gsap="float"]');
      if (floatItems.length > 0) {
        gsap.to(floatItems, {
          y: -12,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      // Subtle glowing aura drift
      const orbItems = el.querySelectorAll<HTMLElement>('[data-gsap="orb"]');
      if (orbItems.length > 0) {
        gsap.to(orbItems, {
          x: 24,
          y: -18,
          scale: 1.08,
          duration: 6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      // Scroll-triggered reveal for sections & cards
      const revealGroups = el.querySelectorAll<HTMLElement>('[data-gsap-group]');
      revealGroups.forEach((group) => {
        const cards = group.querySelectorAll<HTMLElement>('[data-gsap="reveal"]');
        if (cards.length === 0) return;
        gsap.fromTo(
          cards,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // Standalone reveals outside groups
      const standalone = Array.from(el.querySelectorAll<HTMLElement>('[data-gsap="reveal"]')).filter(
        (node) => !node.closest('[data-gsap-group]')
      );
      standalone.forEach((node) => {
        gsap.fromTo(
          node,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: node,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }, el);

    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, ...deps]);
}
