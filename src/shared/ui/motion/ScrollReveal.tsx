'use client';

import { useRef, type ReactNode } from 'react';
import { Box, type SxProps, type Theme } from '@mui/material';
import { gsap, useGSAP, MOTION_OK, EASE_OUT_EXPO } from './gsap';

interface Props {
  children: ReactNode;
  sx?: SxProps<Theme>;
}

/**
 * Reveals every `[data-reveal]` descendant as it scrolls into view (fade +
 * rise, cards staggered). Content is rendered visible on the server; the
 * animation only runs when the user has not asked for reduced motion.
 */
export function ScrollReveal({ children, sx }: Props) {
  const scope = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const sections = gsap.utils.toArray<HTMLElement>('[data-reveal]');
        sections.forEach((section) => {
          const heading = section.querySelector(':scope > *:first-child');
          const items = section.querySelectorAll('[role="region"] > *');
          const tl = gsap.timeline({
            scrollTrigger: { trigger: section, start: 'top 85%', once: true },
          });
          if (heading) {
            tl.from(heading, { y: 28, autoAlpha: 0, duration: 0.9, ease: EASE_OUT_EXPO });
          }
          if (items.length) {
            tl.from(
              items,
              {
                y: 24,
                autoAlpha: 0,
                duration: 0.8,
                ease: EASE_OUT_EXPO,
                stagger: { each: 0.04, from: 'start' },
                clearProps: 'transform,opacity,visibility',
              },
              '-=0.65',
            );
          }
        });
      });
      return () => mm.revert();
    },
    { scope },
  );

  return (
    <Box ref={scope} {...(sx ? { sx } : {})}>
      {children}
    </Box>
  );
}
