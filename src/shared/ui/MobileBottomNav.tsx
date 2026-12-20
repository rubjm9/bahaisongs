'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { Box, Stack } from '@mui/material';
import { Compass, Home, Library, Search, UserCircle } from 'lucide-react';
import { cssVars, radii } from '@/shared/theme/tokens';
import { useSearchSheet } from '@/features/catalog/stores/searchSheetStore';
import { MOBILE_NAV_HEIGHT } from './shellLayout';
import type { Locale } from '@/shared/lib/i18n/config';
import { appPath, isAppPathActive } from '@/shared/lib/seo/paths';
import { useUser } from '@/features/auth/hooks/useUser';
import { LoginModal } from '@/features/auth/components/LoginModal';
import { UserAvatar } from '@/features/auth/components/UserAvatar';

type NavItem =
  | { kind: 'link'; href: string; labelKey: 'home' | 'discover' | 'library'; Icon: typeof Home }
  | { kind: 'search'; labelKey: 'search'; Icon: typeof Search }
  | { kind: 'auth'; labelKey: 'profile'; Icon: typeof UserCircle };

const NAV_ITEMS: NavItem[] = [
  { kind: 'link', href: '', labelKey: 'home', Icon: Home },
  { kind: 'link', href: 'discover', labelKey: 'discover', Icon: Compass },
  { kind: 'search', labelKey: 'search', Icon: Search },
  { kind: 'link', href: 'library', labelKey: 'library', Icon: Library },
  { kind: 'auth', labelKey: 'profile', Icon: UserCircle },
];

/** Fixed 5-item bottom navigation bar for mobile. Replaces the nav embedded in PlayerBar. */
export function MobileBottomNav() {
  const tNav = useTranslations('nav');
  const tAuth = useTranslations('auth');
  const locale = useLocale() as Locale;
  const pathname = usePathname() ?? appPath(locale);
  const [loginOpen, setLoginOpen] = useState(false);
  const { user, profile } = useUser();
  const sheetOpen = useSearchSheet((s) => s.open);
  const openSheet = useSearchSheet((s) => s.openSheet);

  return (
    <>
      <Box
        component="nav"
        aria-label="Primary"
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 9,
          height: `calc(${MOBILE_NAV_HEIGHT} + env(safe-area-inset-bottom, 0px))`,
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          background: cssVars.popoverBg,
          backdropFilter: 'blur(24px) saturate(160%)',
          WebkitBackdropFilter: 'blur(24px) saturate(160%)',
          borderTop: `1px solid ${cssVars.borderSubtle}`,
          display: { xs: 'flex', md: 'none' },
          alignItems: 'center',
        }}
      >
        <Stack
          direction="row"
          sx={{ width: '100%', height: MOBILE_NAV_HEIGHT, alignItems: 'stretch', px: 0.5 }}
        >
          {NAV_ITEMS.map((item) => {
            if (item.kind === 'search') {
              return (
                <Box
                  key="search"
                  component="button"
                  type="button"
                  onClick={() => openSheet()}
                  aria-haspopup="dialog"
                  aria-expanded={sheetOpen}
                  sx={navButtonSx}
                >
                  <NavItemContent Icon={item.Icon} label={tNav('search')} isActive={sheetOpen} />
                </Box>
              );
            }

            if (item.kind === 'auth') {
              return (
                <Box
                  key="auth"
                  component="button"
                  type="button"
                  onClick={() => { if (!user) setLoginOpen(true); }}
                  aria-label={user ? tAuth('profile') : tAuth('signIn')}
                  sx={navButtonSx}
                >
                  {user ? (
                    <UserAvatar profile={profile} />
                  ) : (
                    <NavItemContent Icon={item.Icon} label={tAuth('signIn')} isActive={false} />
                  )}
                </Box>
              );
            }

            const fullHref = appPath(locale, item.href);
            const isActive = isAppPathActive(locale, item.href, pathname);
            return (
              <Link
                key={item.labelKey}
                href={fullHref}
                aria-label={tNav(item.labelKey)}
                aria-current={isActive ? 'page' : undefined}
                style={{ flex: 1, textDecoration: 'none', display: 'flex' }}
              >
                <NavItemContent
                  Icon={item.Icon}
                  label={tNav(item.labelKey)}
                  isActive={isActive}
                />
              </Link>
            );
          })}
        </Stack>
      </Box>
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
}

const navButtonSx = {
  flex: 1,
  display: 'flex',
  alignItems: 'stretch',
  justifyContent: 'center',
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  padding: 0,
  fontFamily: 'inherit',
  color: cssVars.textMuted,
  WebkitTapHighlightColor: 'transparent',
} as const;

function NavItemContent({
  Icon,
  label,
  isActive,
}: {
  Icon: React.ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean }>;
  label: string;
  isActive: boolean;
}) {
  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.5,
        color: isActive ? cssVars.textPrimary : cssVars.textMuted,
        transition: 'color 160ms',
        '&:active .bs-nav-pill': { transform: 'scale(0.92)' },
      }}
    >
      <Box
        className="bs-nav-pill"
        sx={{
          display: 'grid',
          placeItems: 'center',
          width: 56,
          height: 30,
          borderRadius: `${radii.pill}px`,
          color: isActive ? cssVars.accentInk : 'inherit',
          background: isActive ? cssVars.navActiveBg : 'transparent',
          boxShadow: isActive ? `inset 0 0 0 1px ${cssVars.borderStrong}` : 'none',
          transition: 'background-color 200ms, transform 120ms',
        }}
      >
        <Icon size={21} strokeWidth={isActive ? 2.4 : 2} aria-hidden />
      </Box>
      <Box
        component="span"
        sx={{
          fontSize: '0.7rem',
          fontWeight: isActive ? 700 : 500,
          lineHeight: 1,
          letterSpacing: '0.01em',
          maxWidth: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </Box>
    </Box>
  );
}
