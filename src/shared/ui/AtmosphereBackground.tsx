'use client';

import { Box } from '@mui/material';
import { motion } from 'framer-motion';
import { useBsTheme } from '@/shared/theme/useBsTheme';

interface Props {
  /** Visual intensity of the aurora and glow layers. */
  intensity?: 'low' | 'medium' | 'high';
  /** Whether the aurora should slowly drift. */
  animated?: boolean;
  /** Fixed full-bleed (true) or absolute-fill within a positioned parent (false). */
  fixed?: boolean;
}

/** Fine film grain — breaks gradient banding and gives surfaces a tactile, printed feel. */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.6 0 0 0 0 0.8 0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const opacityByIntensity = {
  dark: {
    low: { aurora: 0.28, glow: 0.18 },
    medium: { aurora: 0.5, glow: 0.32 },
    high: { aurora: 0.72, glow: 0.5 },
  },
  light: {
    low: { aurora: 0.18, glow: 0.12 },
    medium: { aurora: 0.32, glow: 0.22 },
    high: { aurora: 0.48, glow: 0.34 },
  },
} as const;

export function AtmosphereBackground({
  intensity = 'medium',
  animated = true,
  fixed = false,
}: Props) {
  const { mode, gradients } = useBsTheme();
  const { aurora, glow } = opacityByIntensity[mode][intensity];
  const position = fixed ? 'fixed' : 'absolute';

  return (
    <>
      <Box
        component={motion.div}
        aria-hidden
        suppressHydrationWarning
        initial={animated ? { opacity: 0, scale: 1.05 } : false}
        animate={animated ? { opacity: aurora, scale: 1 } : { opacity: aurora }}
        transition={{ duration: 1.2, ease: [0.19, 1, 0.22, 1] }}
        sx={{
          position,
          inset: 0,
          background: gradients.aurora,
          filter: 'blur(80px) saturate(140%)',
          pointerEvents: 'none',
          zIndex: -2,
        }}
      />
      <Box
        aria-hidden
        suppressHydrationWarning
        sx={{
          position,
          inset: 0,
          background: gradients.glow,
          opacity: glow,
          pointerEvents: 'none',
          zIndex: -1,
        }}
      />
      {fixed ? (
        <Box
          aria-hidden
          sx={{
            position,
            inset: 0,
            backgroundImage: GRAIN,
            backgroundSize: '160px 160px',
            opacity: 'var(--bs-grain-opacity)',
            mixBlendMode: 'overlay',
            pointerEvents: 'none',
            zIndex: -1,
          }}
        />
      ) : null}
    </>
  );
}
