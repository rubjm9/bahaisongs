'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Box, IconButton } from '@mui/material';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cssVars } from '@/shared/theme/tokens';

interface Props {
  children: ReactNode;
  /** Accessible name for the scroll region (usually the shelf title). */
  label: string;
}

const FADE = 48;

/**
 * Horizontal, snap-scrolling shelf (two rows). Edge fades signal that there is
 * more content; on pointer devices circular arrows page through it. The
 * region is focusable so keyboard users can scroll it with arrow keys.
 */
export function ShelfScroller({ children, label }: Props) {
  const t = useTranslations('common');
  const ref = useRef<HTMLDivElement | null>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    // scrollLeft is negative in RTL — use its magnitude.
    const x = Math.abs(el.scrollLeft);
    const max = el.scrollWidth - el.clientWidth;
    setEdges({ start: x > 4, end: x < max - 4 });
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const page = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === 'rtl';
    el.scrollBy({ left: dir * (rtl ? -1 : 1) * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  const mask = `linear-gradient(to right, ${edges.start ? 'transparent' : '#000'} 0, #000 ${
    edges.start ? FADE : 0
  }px, #000 calc(100% - ${edges.end ? FADE : 0}px), ${edges.end ? 'transparent' : '#000'} 100%)`;

  return (
    <Box sx={{ position: 'relative', '&:hover .bs-shelf-arrow': { opacity: 1 } }}>
      <Box
        ref={ref}
        role="region"
        aria-label={label}
        tabIndex={0}
        onScroll={update}
        sx={{
          display: 'grid',
          gridTemplateRows: 'repeat(2, auto)',
          gridAutoFlow: 'column',
          // Mobile: one column + a deliberate peek of the next one.
          gridAutoColumns: { xs: 'calc(86% - 12px)', sm: 'minmax(260px, 300px)' },
          gap: { xs: 1.25, md: 2 },
          overflowX: 'auto',
          overscrollBehaviorX: 'contain',
          scrollSnapType: 'x mandatory',
          scrollPaddingInline: { xs: 16, md: 0 },
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          WebkitMaskImage: mask,
          maskImage: mask,
          // Room for hover lift + shadows (overflow-x would otherwise clip them).
          mx: { xs: -2, md: -1 },
          px: { xs: 2, md: 1 },
          pt: 1,
          pb: 2.5,
          mt: -1,
          mb: -2.5,
          borderRadius: 2,
          outline: 'none',
          '&:focus-visible': { boxShadow: `0 0 0 2px ${cssVars.accentInk}` },
          '& > *': { scrollSnapAlign: 'start' },
        }}
      >
        {children}
      </Box>

      {(['prev', 'next'] as const).map((dir) => {
        const visible = dir === 'prev' ? edges.start : edges.end;
        return (
          <IconButton
            key={dir}
            className="bs-shelf-arrow"
            aria-label={dir === 'prev' ? t('scrollPrev') : t('scrollNext')}
            onClick={() => page(dir === 'prev' ? -1 : 1)}
            tabIndex={-1}
            sx={{
              display: { xs: 'none', md: visible ? 'inline-flex' : 'none' },
              position: 'absolute',
              top: '50%',
              [dir === 'prev' ? 'insetInlineStart' : 'insetInlineEnd']: -20,
              transform: 'translateY(-60%)',
              width: 44,
              height: 44,
              zIndex: 2,
              opacity: 0.85,
              color: cssVars.textPrimary,
              background: cssVars.popoverBg,
              border: `1px solid ${cssVars.borderStrong}`,
              boxShadow: cssVars.popoverShadow,
              backdropFilter: 'blur(12px)',
              transition: 'opacity 160ms, transform 160ms',
              '&:hover': { background: cssVars.popoverBg, transform: 'translateY(-60%) scale(1.06)' },
            }}
          >
            {dir === 'prev' ? (
              <ChevronLeft size={20} className="bs-flip-rtl" />
            ) : (
              <ChevronRight size={20} className="bs-flip-rtl" />
            )}
          </IconButton>
        );
      })}
    </Box>
  );
}
