'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Box, Stack, Chip, Tooltip } from '@mui/material';
import { Music, BookOpen } from 'lucide-react';
import { TrackPlaceholder } from './TrackPlaceholder';
import { PlayButton } from '@/features/player/components/PlayButton';
import { TrackAddToPlaylistSlot } from '@/features/playlists/components/TrackAddToPlaylistSlot';
import { TrackLikeSlot } from '@/features/favorites/components/TrackLikeSlot';
import { cssVars, radii } from '@/shared/theme/tokens';
import type { Locale } from '@/shared/lib/i18n/config';
import { trackPath } from '@/shared/lib/seo/paths';
import type { PlayableTrack } from '@/features/player/lib/types';
import {
  isTrackLanguage,
  trackLanguageLabels,
} from '@/features/catalog/lib/track-languages';

interface Props {
  track: PlayableTrack & {
    snippet?: string;
    hasChords?: boolean;
    hasAudio?: boolean;
  };
  locale: Locale;
  /** Optional queue context — when present, click on play uses it. */
  queue?: readonly PlayableTrack[];
  queueIndex?: number;
  /** Optional 1-based position label on the left. */
  position?: number;
  /** Analytics source for play actions. */
  playSource?: string;
}

/**
 * Horizontal list row. Outer wrapper is a Link → song page; the PlayButton is
 * the only client island and stops propagation so a click on it doesn't
 * navigate.
 */
export function TrackRow({ track, locale: _locale, queue, queueIndex, position, playSource = 'discover' }: Props) {
  const t = useTranslations('catalog.tooltips');
  const href = trackPath(track.slug);
  const languageLabel =
    isTrackLanguage(track.language) ? trackLanguageLabels[track.language] : track.language;
  return (
    <Box sx={{ position: 'relative' }}>
      <Link href={href} style={{ textDecoration: 'none', display: 'block' }}>
        <Stack
          direction="row"
          useFlexGap
          sx={{
            gap: { xs: 1.25, sm: 2 },
            alignItems: 'center',
            paddingX: { xs: 0.75, sm: 1.25 },
            paddingY: 1,
            minHeight: 60,
            borderRadius: `${radii.md}px`,
            border: '1px solid transparent',
            transition: 'background-color 160ms, border-color 160ms',
            '&:hover': {
              background: cssVars.hoverSubtle,
              borderColor: cssVars.borderSubtle,
            },
            '&:hover .bs-row-play': { opacity: 1 },
            '&:hover .bs-row-add-playlist': { opacity: 1 },
          }}
        >
          {position !== undefined ? (
            <Box
              sx={{
                // The index adds little on phones and steals title width.
                display: { xs: 'none', sm: 'block' },
                width: 28,
                flexShrink: 0,
                color: cssVars.textMuted,
                fontSize: '0.85rem',
                fontWeight: 500,
                textAlign: 'right',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {position}
            </Box>
          ) : null}

          <TrackPlaceholder title={track.title} size={44} />

          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Box
              sx={{
                color: cssVars.textPrimary,
                fontWeight: 600,
                fontSize: { xs: '1rem', sm: '0.95rem' },
                lineHeight: 1.3,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {track.title}
            </Box>
            <Box
              sx={{
                color: cssVars.textMuted,
                fontSize: '0.8rem',
                mt: 0.25,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {track.snippet ?? track.artist}
            </Box>
          </Box>

          <Box
            className="bs-row-play"
            sx={{ opacity: { xs: 1, md: 0 }, transition: 'opacity 160ms' }}
          >
            <PlayButton
              track={track}
              {...(queue ? { queue } : {})}
              {...(typeof queueIndex === 'number' ? { queueIndex } : {})}
              source={playSource}
              size={40}
              variant="ghost"
            />
          </Box>

          <Stack direction="row" useFlexGap sx={{ gap: 0.75, alignItems: 'center', flexShrink: 0 }}>
            <TrackLikeSlot trackSlug={track.slug} size={18} />
            <Tooltip title={t('language', { language: languageLabel })} arrow placement="top">
              <Chip
                size="small"
                label={track.language.toUpperCase()}
                sx={{
                  display: { xs: 'none', sm: 'inline-flex' },
                  height: 22,
                  fontSize: '0.65rem',
                  fontWeight: 600,
                  background: cssVars.hoverSubtle,
                  color: cssVars.textMuted,
                  border: `1px solid ${cssVars.borderSubtle}`,
                }}
              />
            </Tooltip>
            {track.hasAudio ? (
              <Tooltip title={t('audio')} arrow placement="top">
                <Box
                  component="span"
                  aria-label={t('audio')}
                  sx={{ display: { xs: 'none', sm: 'inline-flex' }, color: cssVars.accentInk }}
                >
                  <Music size={14} />
                </Box>
              </Tooltip>
            ) : null}
            {track.hasChords ? (
              <Tooltip title={t('chords')} arrow placement="top">
                <Box
                  component="span"
                  aria-label={t('chords')}
                  sx={{ display: 'inline-flex', color: cssVars.accentInk }}
                >
                  <BookOpen size={14} />
                </Box>
              </Tooltip>
            ) : null}
            <TrackAddToPlaylistSlot
              trackSlug={track.slug}
              className="bs-row-add-playlist"
              sx={{
                display: { xs: 'none', sm: 'inline-flex' },
                opacity: { xs: 1, md: 0 },
                transition: 'opacity 160ms',
              }}
            />
          </Stack>
        </Stack>
      </Link>
    </Box>
  );
}
