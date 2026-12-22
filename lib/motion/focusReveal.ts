'use client';

export interface FocusRevealItem {
  selector: string;
  x?: number;
  y?: number;
  scale?: number;
  blur?: number;
  duration?: number;
  stagger?: number;
  delay?: number;
}

/**
 * Registers clean Apple-style blur-to-sharp directional reveals and optional subtle parallax
 * using GSAP ScrollTrigger. Reveals work both scrolling forward and back up after deep links.
 */
export async function setupFocusRevealSection(
  scope: HTMLElement,
  items: FocusRevealItem[],
  options?: {
    parallaxSelector?: string;
    parallaxFromY?: number;
    parallaxToY?: number;
  }
): Promise<() => void> {
  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);

  gsap.registerPlugin(ScrollTrigger);

  const ctx = gsap.context(() => {
    items.forEach((item) => {
      const targets = gsap.utils.toArray<HTMLElement>(item.selector);
      if (targets.length === 0) return;

      const blurPx = item.blur ?? 5;
      gsap.set(targets, {
        opacity: 0,
        x: item.x ?? 0,
        y: item.y ?? 20,
        scale: item.scale ?? 0.96,
        filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none',
      });

      const play = () => {
        gsap.to(targets, {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: item.duration ?? 0.78,
          delay: item.delay ?? 0,
          stagger: item.stagger ?? 0.08,
          ease: 'power3.out',
          overwrite: 'auto',
          clearProps: 'filter',
        });
      };

      ScrollTrigger.create({
        trigger: targets[0],
        endTrigger: targets[targets.length - 1],
        start: 'top 92%',
        end: 'bottom 8%',
        once: true,
        onEnter: play,
        onEnterBack: play,
      });
    });

    if (options?.parallaxSelector) {
      const parallaxEl = gsap.utils.toArray<HTMLElement>(options.parallaxSelector);
      if (parallaxEl.length > 0) {
        gsap.fromTo(
          parallaxEl,
          { y: options.parallaxFromY ?? 14 },
          {
            y: options.parallaxToY ?? -14,
            ease: 'none',
            scrollTrigger: {
              trigger: scope,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      }
    }
  }, scope);

  return () => ctx.revert();
}
