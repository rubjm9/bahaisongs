'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Dialog, IconButton, InputBase, Skeleton, Slide, Stack, type SlideProps } from '@mui/material';
import { ArrowLeft, ArrowUpRight, Clock, Search, X } from 'lucide-react';
import { forwardRef, type ReactElement, type Ref } from 'react';
import { SearchResultItem } from './SearchResultItem';
import { useSearch } from '../hooks/useSearch';
import { useSearchHistory } from '../hooks/useSearchHistory';
import { useSearchSheet } from '../stores/searchSheetStore';
import { categoryLabel } from '../lib/category-labels';
import { track } from '@/shared/lib/analytics/track';
import { accent, cssVars, radii } from '@/shared/theme/tokens';
import { appPath } from '@/shared/lib/seo/paths';
import type { Locale } from '@/shared/lib/i18n/config';

const MAX_RESULTS = 12;
const QUICK_CATEGORIES = ['con-acordes', 'con-audio', 'oracion', 'tranquila', 'texto-sagrado'] as const;

const SlideUp = forwardRef(function SlideUp(
  props: Omit<SlideProps, 'direction'> & { children: ReactElement },
  ref: Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

/**
 * Full-screen search for small screens. Replaces the cramped topbar input on
 * mobile: one large 17px field (no iOS zoom), thumb-friendly 48px targets,
 * recent searches and category shortcuts before typing, live results after.
 */
export function MobileSearchSheet() {
  const t = useTranslations('search');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const { open, initialQuery, closeSheet } = useSearchSheet();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');

  const { results, loading } = useSearch(query, { limit: MAX_RESULTS });
  const { history, addEntry, clearHistory } = useSearchHistory();
  const trimmed = query.trim();

  useEffect(() => {
    if (open) setQuery(initialQuery);
  }, [open, initialQuery]);

  const submit = () => {
    if (!trimmed) return;
    addEntry(query);
    if (trimmed.length >= 2) track('search', { search_term: trimmed });
    closeSheet();
    router.push(`${appPath(locale, 'discover')}?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <Dialog
      fullScreen
      open={open}
      onClose={closeSheet}
      slots={{ transition: SlideUp }}
      slotProps={{
        transition: { onEntered: () => inputRef.current?.focus() },
        paper: {
          sx: {
            background: cssVars.bgPrimary,
            backgroundImage: `radial-gradient(120% 60% at 50% -10%, ${accent.electric}22 0%, transparent 60%)`,
          },
        },
      }}
      aria-label={t('title')}
    >
      {/* Header: back + big input */}
      <Box
        component="form"
        role="search"
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          submit();
        }}
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 1.5,
          pt: 'calc(env(safe-area-inset-top, 0px) + 12px)',
          pb: 1.5,
          background: cssVars.topBarFade,
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: `1px solid ${cssVars.borderSubtle}`,
        }}
      >
        <IconButton
          aria-label={t('close')}
          onClick={closeSheet}
          sx={{ width: 44, height: 44, color: cssVars.textPrimary, flexShrink: 0 }}
        >
          <ArrowLeft size={22} className="bs-flip-rtl" />
        </IconButton>
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            height: 52,
            pl: 2,
            pr: 0.5,
            borderRadius: `${radii.pill}px`,
            background: cssVars.bgElevated,
            border: `1.5px solid ${accent.electric}`,
            boxShadow: `0 0 0 4px ${accent.electric}22`,
            color: cssVars.textMuted,
          }}
        >
          <Search size={20} aria-hidden style={{ flexShrink: 0, color: accent.electric }} />
          <InputBase
            inputRef={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('mobileTrigger')}
            type="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            inputProps={{ enterKeyHint: 'search', 'aria-label': t('title') }}
            sx={{
              flex: 1,
              minWidth: 0,
              color: cssVars.textPrimary,
              // ≥16px prevents iOS Safari from zooming the page on focus.
              fontSize: '1.0625rem',
              fontWeight: 500,
              '& input': { p: 0, textOverflow: 'ellipsis' },
              '& ::placeholder': { color: cssVars.textMuted, opacity: 1 },
              '& input[type=search]::-webkit-search-cancel-button': { display: 'none' },
            }}
          />
          {query ? (
            <IconButton
              aria-label={t('clear')}
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              sx={{ width: 40, height: 40, color: cssVars.textMuted }}
            >
              <X size={18} />
            </IconButton>
          ) : null}
        </Box>
      </Box>

      <Box sx={{ px: 2, pt: 2, pb: 'calc(env(safe-area-inset-bottom, 0px) + 32px)' }}>
        {trimmed.length === 0 ? (
          <Stack spacing={4}>
            {history.length > 0 ? (
              <Box>
                <SectionLabel
                  action={
                    <Box
                      component="button"
                      type="button"
                      onClick={clearHistory}
                      sx={{
                        border: 'none',
                        background: 'transparent',
                        color: accent.electric,
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        minHeight: 44,
                        px: 1,
                      }}
                    >
                      {t('clearHistory')}
                    </Box>
                  }
                >
                  {t('recent')}
                </SectionLabel>
                <Stack>
                  {history.map((entry) => (
                    <Box
                      key={entry}
                      component="button"
                      type="button"
                      onClick={() => setQuery(entry)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        minHeight: 52,
                        px: 1,
                        border: 'none',
                        borderBottom: `1px solid ${cssVars.borderSubtle}`,
                        background: 'transparent',
                        color: cssVars.textPrimary,
                        fontSize: '1rem',
                        textAlign: 'start',
                        cursor: 'pointer',
                      }}
                    >
                      <Clock size={18} style={{ color: cssVars.textMuted, flexShrink: 0 }} />
                      <Box component="span" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {entry}
                      </Box>
                      <ArrowUpRight size={18} style={{ color: cssVars.textMuted }} />
                    </Box>
                  ))}
                </Stack>
              </Box>
            ) : null}

            <Box>
              <SectionLabel>{t('browse')}</SectionLabel>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.25 }}>
                {QUICK_CATEGORIES.map((slug, i) => (
                  <Link
                    key={slug}
                    href={appPath(locale, `category/${slug}`)}
                    onClick={closeSheet}
                    style={{ textDecoration: 'none' }}
                  >
                    <Box
                      sx={{
                        position: 'relative',
                        overflow: 'hidden',
                        minHeight: 72,
                        p: 1.75,
                        display: 'flex',
                        alignItems: 'flex-end',
                        borderRadius: `${radii.lg}px`,
                        border: `1px solid ${cssVars.borderStrong}`,
                        boxShadow: cssVars.shadowCard,
                        background: `linear-gradient(140deg, ${
                          [accent.electric, accent.indigo, accent.cyan, accent.glow, accent.electric][i]
                        }33 0%, ${cssVars.bgElevated} 75%)`,
                        color: cssVars.textPrimary,
                        fontWeight: 700,
                        fontSize: '0.95rem',
                        lineHeight: 1.2,
                        '&:active': { transform: 'scale(0.98)' },
                        transition: 'transform 120ms',
                      }}
                    >
                      {categoryLabel(slug, locale)}
                    </Box>
                  </Link>
                ))}
              </Box>
            </Box>
          </Stack>
        ) : loading ? (
          <Stack spacing={1}>
            {[0, 1, 2, 3].map((i) => (
              <Stack key={i} direction="row" spacing={1.5} sx={{ alignItems: 'center', py: 1 }}>
                <Skeleton variant="rounded" width={44} height={44} sx={{ borderRadius: '10px' }} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width="70%" height={22} />
                  <Skeleton variant="text" width="40%" height={16} />
                </Box>
              </Stack>
            ))}
          </Stack>
        ) : results.length === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Box sx={{ color: cssVars.textPrimary, fontWeight: 700, fontSize: '1.1rem' }}>
              {t('emptyTitle', { query: trimmed })}
            </Box>
            <Box sx={{ color: cssVars.textMuted, fontSize: '0.95rem', mt: 1, maxWidth: 320, mx: 'auto' }}>
              {t('emptyBody')}
            </Box>
          </Box>
        ) : (
          <Stack spacing={0.5}>
            <Box sx={{ color: cssVars.textMuted, fontSize: '0.8rem', fontWeight: 600, px: 0.5, pb: 0.5 }}>
              {t('resultsCount', { count: results.length })}
            </Box>
            {results.slice(0, MAX_RESULTS).map((r) => (
              <SearchResultItem
                key={r.entry.slug}
                result={r}
                locale={locale}
                onSelect={() => {
                  addEntry(query);
                  closeSheet();
                }}
              />
            ))}
            <Box
              component="button"
              type="button"
              onClick={submit}
              sx={{
                mt: 1.5,
                minHeight: 52,
                borderRadius: `${radii.pill}px`,
                border: `1px solid ${cssVars.borderStrong}`,
                background: cssVars.bgElevated,
                color: cssVars.textPrimary,
                fontSize: '0.95rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {t('seeAll', { query: trimmed })}
            </Box>
          </Stack>
        )}
      </Box>
    </Dialog>
  );
}

function SectionLabel({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
      <Box
        component="h2"
        sx={{
          m: 0,
          fontSize: '0.75rem',
          fontWeight: 700,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: cssVars.textMuted,
        }}
      >
        {children}
      </Box>
      {action}
    </Stack>
  );
}
