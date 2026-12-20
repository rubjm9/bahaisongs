import Link from 'next/link';
import { Box, Stack, Typography } from '@mui/material';
import { ArrowRight } from 'lucide-react';
import { TrackCard } from './TrackCard';
import { ShelfScroller } from './ShelfScroller';
import { toPlayableList } from '@/features/player/lib/playable';
import { cssVars } from '@/shared/theme/tokens';
import type { Locale } from '@/shared/lib/i18n/config';
import type { CatalogTrack } from '@/server/data/catalog';

interface Props {
  title: string;
  eyebrow?: string;
  description?: string;
  tracks: readonly CatalogTrack[];
  locale: Locale;
  seeAllHref?: string;
  seeAllLabel?: string;
}

/**
 * Horizontal track shelf. Projects the CatalogTrack list down to a
 * PlayableTrack queue once on the server, then renders cards. Clicking a
 * card's Play button starts that shelf as the active queue.
 */
export function TrackSection({
  title,
  eyebrow,
  description,
  tracks,
  locale,
  seeAllHref,
  seeAllLabel,
}: Props) {
  if (tracks.length === 0) return null;
  const queue = toPlayableList(tracks);

  return (
    <Box component="section" data-reveal sx={{ width: '100%' }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, mb: 2 }}
      >
        <Box>
          {eyebrow ? (
            <Typography
              sx={{
                color: cssVars.accentInk,
                textTransform: 'uppercase',
                fontSize: '0.65rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                mb: 0.5,
              }}
            >
              {eyebrow}
            </Typography>
          ) : null}
          <Typography
            variant="h2"
            sx={{
              fontWeight: 700,
              fontSize: { xs: '1.5rem', md: '2rem' },
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
            }}
          >
            {title}
          </Typography>
          {description ? (
            <Typography sx={{ color: cssVars.textMuted, fontSize: { xs: '0.9rem', md: '0.95rem' }, mt: 0.75 }}>
              {description}
            </Typography>
          ) : null}
        </Box>

        {seeAllHref && seeAllLabel ? (
          <Link href={seeAllHref} style={{ textDecoration: 'none', flexShrink: 0 }}>
            <Stack
              direction="row"
              spacing={0.5}
              sx={{
                alignItems: 'center',
                minHeight: 40,
                px: 1.75,
                borderRadius: 999,
                border: `1px solid ${cssVars.borderSubtle}`,
                color: cssVars.textPrimary,
                fontSize: '0.85rem',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                transition: 'border-color 160ms, background-color 160ms',
                '&:hover': { borderColor: cssVars.borderStrong, background: cssVars.hoverSubtle },
              }}
            >
              <span>{seeAllLabel}</span>
              <ArrowRight size={14} className="bs-flip-rtl" />
            </Stack>
          </Link>
        ) : null}
      </Stack>

      <ShelfScroller label={title}>
        {tracks.map((t, idx) => (
          <TrackCard
            key={t.slug}
            track={{
              ...queue[idx]!,
              hasAudio: t.hasAudio,
              hasChords: t.hasChords,
            }}
            locale={locale}
            queue={queue}
            queueIndex={idx}
          />
        ))}
      </ShelfScroller>
    </Box>
  );
}
