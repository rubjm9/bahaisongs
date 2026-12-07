'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Typography, Stack, Box, InputBase } from '@mui/material';
import { ArrowRight, Search } from 'lucide-react';
import { GlowButton } from '@/shared/ui/GlowButton';
import { accent, cssVars, radii } from '@/shared/theme/tokens';
import { gsap, useGSAP, MOTION_OK, EASE_OUT_EXPO } from '@/shared/ui/motion/gsap';
import { useSearchSheet } from '@/features/catalog/stores/searchSheetStore';

interface QuickLink {
  href: string;
  label: string;
}

interface Props {
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  ctaSuggest: string;
  ctaHref: string;
  ctaSuggestHref: string;
  heroStatCount?: number;
  heroStatLabel?: string;
  searchLabel: string;
  searchPlaceholder: string;
  quickLinks?: QuickLink[];
}

/** How many trailing words of the headline get the electric gradient. */
const ACCENT_WORDS = 2;

export function HeroAtmosphere({
  eyebrow,
  title,
  subtitle,
  cta,
  ctaSuggest,
  ctaHref,
  ctaSuggestHref,
  heroStatCount,
  heroStatLabel,
  searchLabel,
  searchPlaceholder,
  quickLinks = [],
}: Props) {
  const scope = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const openSheet = useSearchSheet((s) => s.openSheet);
  const [q, setQ] = useState('');

  const words = title.split(/\s+/).filter(Boolean);
  const accentFrom = words.length > ACCENT_WORDS + 1 ? words.length - ACCENT_WORDS : words.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({ defaults: { ease: EASE_OUT_EXPO } });
        tl.from('[data-hero="meta"]', { y: 12, autoAlpha: 0, duration: 0.6 })
          .from('[data-hero-word]', { yPercent: 110, duration: 0.9, stagger: 0.035 }, '-=0.45')
          .from('[data-hero="sub"]', { y: 16, autoAlpha: 0, duration: 0.7 }, '-=0.7')
          .from('[data-hero="search"]', { y: 16, autoAlpha: 0, duration: 0.7 }, '-=0.55')
          .from('[data-hero="chip"]', { y: 8, autoAlpha: 0, duration: 0.5, stagger: 0.04 }, '-=0.5')
          .from('[data-hero="cta"]', { y: 8, autoAlpha: 0, duration: 0.5 }, '-=0.4');

        // Orbital rings: slow rotation + scroll parallax.
        gsap.to('[data-hero="rings"]', { rotate: 360, duration: 140, repeat: -1, ease: 'none' });
        gsap.to('[data-hero="orb"]', {
          yPercent: 30,
          ease: 'none',
          scrollTrigger: { trigger: scope.current, start: 'top top', end: 'bottom top', scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope },
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    router.push(term ? `${ctaHref}?q=${encodeURIComponent(term)}` : ctaHref);
  };

  return (
    <Box
      ref={scope}
      component="section"
      sx={{
        position: 'relative',
        isolation: 'isolate',
        pt: { xs: 1.5, md: 6 },
        pb: { xs: 1, md: 4 },
      }}
    >
      {/* Decorative orb + rings */}
      <Box
        aria-hidden
        data-hero="orb"
        sx={{
          position: 'absolute',
          zIndex: -1,
          top: { xs: -190, md: -200 },
          insetInlineEnd: { xs: -220, md: -160 },
          '@media (max-width: 899.95px)': { '& .bs-hero-dots': { display: 'none' } },
          width: { xs: 440, md: 720 },
          aspectRatio: '1',
          pointerEvents: 'none',
          // Soft radial fade instead of a hard clip, so no box edges ever show.
          WebkitMaskImage: 'radial-gradient(closest-side, #000 55%, transparent 100%)',
          maskImage: 'radial-gradient(closest-side, #000 55%, transparent 100%)',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: '18%',
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 35%, ${accent.cyan}66 0%, ${accent.electric}55 35%, ${accent.indigo}22 60%, transparent 72%)`,
            filter: 'blur(40px)',
            opacity: 0.9,
          }}
        />
        <Box
          component="svg"
          data-hero="rings"
          viewBox="0 0 400 400"
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.9 }}
        >
          {[190, 150, 112, 76].map((r, i) => (
            <circle
              key={r}
              cx="200"
              cy="200"
              r={r}
              fill="none"
              stroke={cssVars.borderStrong}
              strokeWidth={i === 1 ? 1.2 : 0.8}
              strokeDasharray={i % 2 ? '2 6' : undefined}
            />
          ))}
          {/* Orbiting dots: desktop only — on phones they crossed the eyebrow text. */}
          <g className="bs-hero-dots">
            <circle cx="200" cy="10" r="4" fill={accent.cyan} />
            <circle cx="350" cy="200" r="3" fill={accent.electric} />
            <circle cx="124" cy="200" r="2.5" fill={accent.glow} />
          </g>
        </Box>
      </Box>

      <Stack spacing={{ xs: 2.5, md: 3.5 }} sx={{ maxWidth: 860 }}>
        <Box
          data-hero="meta"
          sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}
        >
          {heroStatCount != null && heroStatLabel ? (
            <Box
              component="p"
              role="status"
              sx={{
                m: 0,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                pl: 0.75,
                pr: 1.5,
                py: 0.5,
                borderRadius: radii.pill,
                background: cssVars.bgGlass,
                border: `1px solid ${cssVars.borderStrong}`,
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
              }}
            >
              <Box
                component="span"
                sx={{
                  px: 1,
                  py: 0.25,
                  borderRadius: radii.pill,
                  background: `linear-gradient(135deg, ${accent.electric}, ${accent.cyan})`,
                  color: cssVars.onAccent,
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {heroStatCount.toLocaleString()}
              </Box>
              <Box component="span" sx={{ color: cssVars.textPrimary, fontSize: '0.8rem', fontWeight: 500 }}>
                {heroStatLabel}
              </Box>
            </Box>
          ) : null}
          <Typography
            component="p"
            sx={{
              color: cssVars.textMuted,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              fontSize: '0.72rem',
              fontWeight: 600,
              m: 0,
            }}
          >
            {eyebrow}
          </Typography>
        </Box>

        <Typography
          component="h1"
          variant="h1"
          aria-label={title}
          sx={{
            fontSize: { xs: 'clamp(2.1rem, 9vw, 2.8rem)', md: 'clamp(3rem, 4.6vw, 5.25rem)' },
            lineHeight: { xs: 1.04, md: 0.98 },
            letterSpacing: '-0.035em',
            fontWeight: 700,
            m: 0,
            color: cssVars.textPrimary,
          }}
        >
          {words.map((w, i) => (
            <Box
              key={`${w}-${i}`}
              component="span"
              aria-hidden
              sx={{
                display: 'inline-block',
                overflow: 'hidden',
                verticalAlign: 'top',
                // Room for descenders/accents inside the mask.
                pb: '0.1em',
                mb: '-0.1em',
                marginInlineEnd: i < words.length - 1 ? '0.24em' : 0,
              }}
            >
              <Box
                component="span"
                data-hero-word
                sx={{
                  display: 'inline-block',
                  ...(i >= accentFrom
                    ? {
                        backgroundImage: 'var(--bs-ink-gradient)',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        color: 'transparent',
                      }
                    : {}),
                }}
              >
                {w}
              </Box>
            </Box>
          ))}
        </Typography>

        <Typography
          data-hero="sub"
          component="p"
          sx={{
            color: cssVars.textMuted,
            fontSize: { xs: '1.02rem', md: '1.2rem' },
            maxWidth: 640,
            lineHeight: 1.6,
            m: 0,
          }}
        >
          {subtitle}
        </Typography>

        {/* Primary action: find a song */}
        <Box data-hero="search" sx={{ maxWidth: 640, pt: { xs: 0.5, md: 1 } }}>
          {/* Mobile: opens the full-screen search sheet */}
          <Box
            component="button"
            type="button"
            onClick={() => openSheet()}
            aria-haspopup="dialog"
            sx={{
              display: { xs: 'flex', md: 'none' },
              width: '100%',
              alignItems: 'center',
              gap: 1.5,
              height: 60,
              pl: 2.25,
              pr: 0.75,
              borderRadius: `${radii.pill}px`,
              border: `1.5px solid ${cssVars.borderStrong}`,
              background: cssVars.bgElevated,
              color: cssVars.textMuted,
              fontFamily: 'inherit',
              fontSize: '1.02rem',
              fontWeight: 500,
              textAlign: 'start',
              cursor: 'pointer',
              boxShadow: `0 18px 40px -18px ${accent.electric}88`,
              '&:active': { transform: 'scale(0.985)' },
            }}
          >
            <Search size={20} aria-hidden style={{ color: accent.electric, flexShrink: 0 }} />
            <Box component="span" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {searchPlaceholder}
            </Box>
            <Box
              component="span"
              aria-hidden
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 46,
                height: 46,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${accent.electric}, ${accent.cyan})`,
                color: cssVars.onAccent,
                flexShrink: 0,
              }}
            >
              <ArrowRight size={20} className="bs-flip-rtl" />
            </Box>
          </Box>

          {/* Desktop: real field → /discover?q= */}
          <Box
            component="form"
            role="search"
            onSubmit={submit}
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              gap: 1.5,
              height: 64,
              pl: 2.5,
              pr: 0.875,
              borderRadius: `${radii.pill}px`,
              border: `1.5px solid ${cssVars.borderStrong}`,
              background: cssVars.bgElevated,
              boxShadow: `0 24px 60px -24px ${accent.electric}99`,
              transition: 'border-color 160ms, box-shadow 160ms',
              '&:focus-within': {
                borderColor: accent.electric,
                boxShadow: `0 0 0 4px ${accent.electric}26, 0 24px 60px -24px ${accent.electric}`,
              },
            }}
          >
            <Search size={22} aria-hidden style={{ color: accent.electric, flexShrink: 0 }} />
            <InputBase
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={searchPlaceholder}
              type="search"
              autoComplete="off"
              inputProps={{ 'aria-label': searchLabel, enterKeyHint: 'search' }}
              sx={{
                flex: 1,
                fontSize: '1.1rem',
                fontWeight: 500,
                color: cssVars.textPrimary,
                '& ::placeholder': { color: cssVars.textMuted, opacity: 1 },
                '& input[type=search]::-webkit-search-cancel-button': { display: 'none' },
              }}
            />
            <GlowButton type="submit" tone="solid" sx={{ height: 48, px: 3, fontWeight: 700 }}>
              {searchLabel}
            </GlowButton>
          </Box>
        </Box>

        {quickLinks.length > 0 ? (
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1, mt: { xs: -0.5, md: 0 } }}>
            {quickLinks.map((l) => (
              <Box
                key={l.href}
                component={Link}
                href={l.href}
                data-hero="chip"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  minHeight: 40,
                  px: 1.75,
                  borderRadius: `${radii.pill}px`,
                  border: `1px solid ${cssVars.borderSubtle}`,
                  background: cssVars.bgGlass,
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                  color: cssVars.textPrimary,
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  transition: 'border-color 160ms, background-color 160ms, transform 160ms',
                  '&:hover': {
                    borderColor: cssVars.borderStrong,
                    background: cssVars.navActiveBg,
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                {l.label}
              </Box>
            ))}
          </Stack>
        ) : null}

        <Stack
          data-hero="cta"
          direction="row"
          sx={{ gap: 1.5, flexWrap: 'wrap', pt: { xs: 1, md: 1.5 } }}
        >
          <Link href={ctaHref} style={{ textDecoration: 'none' }}>
            <GlowButton tone="glass" endIcon={<ArrowRight size={16} className="bs-flip-rtl" />} sx={{ minHeight: 44 }}>
              {cta}
            </GlowButton>
          </Link>
          <Link href={ctaSuggestHref} style={{ textDecoration: 'none' }}>
            <GlowButton tone="ghost" sx={{ minHeight: 44, color: cssVars.textMuted }}>
              {ctaSuggest}
            </GlowButton>
          </Link>
        </Stack>
      </Stack>
    </Box>
  );
}
