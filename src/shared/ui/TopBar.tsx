'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Box, Stack } from '@mui/material';
import { Search } from 'lucide-react';
import { SearchPalette } from '@/features/catalog/components/SearchPalette';
import { useSearchSheet } from '@/features/catalog/stores/searchSheetStore';
import { LocaleSwitcher } from '@/features/auth/components/LocaleSwitcher';
import { ThemeSwitcher } from '@/features/auth/components/ThemeSwitcher';
import { AuthMenu } from '@/features/auth/components/AuthMenu';
import { BrandMark } from './BrandMark';
import { accent, cssVars, radii } from '@/shared/theme/tokens';
import { appPath } from '@/shared/lib/seo/paths';
import type { Locale } from '@/shared/lib/i18n/config';

/**
 * Sticky app header.
 *  - Desktop: inline instant-search palette (⌘K / `/`) + theme, language, account.
 *  - Mobile: brand + a full-width search pill that opens the full-screen
 *    search sheet. Account lives in the bottom nav, so it is not repeated here.
 */
export function TopBar() {
  const locale = useLocale() as Locale;
  const t = useTranslations('search');
  const openSheet = useSearchSheet((s) => s.openSheet);

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 5,
        paddingX: { xs: 1.5, md: 4 },
        paddingTop: { xs: 'calc(env(safe-area-inset-top, 0px) + 10px)', md: 2 },
        paddingBottom: { xs: 1.25, md: 2 },
        background: cssVars.topBarFade,
        backdropFilter: 'blur(14px) saturate(140%)',
        WebkitBackdropFilter: 'blur(14px) saturate(140%)',
        borderBottom: `1px solid ${cssVars.borderSubtle}`,
      }}
    >
      <Stack direction="row" sx={{ alignItems: 'center', gap: { xs: 1, md: 2 } }}>
        <Box
          component={Link}
          href={appPath(locale)}
          aria-label="BahaiSongs"
          sx={{ display: { xs: 'flex', md: 'none' }, flexShrink: 0, p: 0.5 }}
        >
          <BrandMark showWordmark={false} size={30} />
        </Box>

        {/* Mobile search trigger */}
        <Box
          component="button"
          type="button"
          onClick={() => openSheet()}
          aria-label={t('title')}
          aria-haspopup="dialog"
          sx={{
            display: { xs: 'flex', md: 'none' },
            flex: 1,
            minWidth: 0,
            alignItems: 'center',
            gap: 1.25,
            height: 46,
            px: 2,
            borderRadius: `${radii.pill}px`,
            border: `1px solid ${cssVars.borderStrong}`,
            background: cssVars.bgElevated,
            color: cssVars.textMuted,
            fontFamily: 'inherit',
            fontSize: '0.95rem',
            fontWeight: 500,
            textAlign: 'start',
            cursor: 'pointer',
            boxShadow: `0 1px 0 ${cssVars.borderSubtle}, 0 8px 24px -12px ${accent.electric}55`,
            transition: 'transform 120ms, border-color 160ms',
            '&:active': { transform: 'scale(0.985)' },
          }}
        >
          <Search size={18} aria-hidden style={{ color: accent.electric, flexShrink: 0 }} />
          <Box
            component="span"
            sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          >
            {t('mobileTrigger')}
          </Box>
        </Box>

        {/* Desktop inline palette */}
        <Box sx={{ display: { xs: 'none', md: 'block' }, flex: 1, minWidth: 0, maxWidth: 560 }}>
          <SearchPalette />
        </Box>

        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', flexShrink: 0, ml: { md: 'auto' } }}
        >
          <ThemeSwitcher />
          <LocaleSwitcher />
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <AuthMenu />
          </Box>
        </Stack>
      </Stack>
    </Box>
  );
}
