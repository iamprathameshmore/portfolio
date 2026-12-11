# Strix Website Design System

This document records the shared visual foundations used by the Astro website. The implementation source of truth is `src/styles/global.css`; this document describes how to use those tokens.

## Brand palette

| Token | Value | Intended use |
| --- | --- | --- |
| `--strix-orange` | `#F7931E` | Primary accent, links, focus indicators, key actions |
| `--strix-gold` | `#D4AF75` | Secondary brand accent and restrained details |
| `--strix-brown` | `#2A1E17` | Primary brand ink and dark surfaces |
| `--strix-warm-white` | `#FAF8F3` | Warm light-theme canvas |

Do not introduce a second portfolio accent. Portfolio-specific selectors must use the semantic aliases defined in the global stylesheet.

## Semantic colour tokens

| Token | Light theme | Dark theme |
| --- | --- | --- |
| `--background` | `#FAF8F3` | `#151412` |
| `--foreground` | `#2A1E17` | `#FAF8F3` |
| `--card` / `--surface` | `#FFFFFF` | `#201E1A` |
| `--surface-warm` | `#F1EEE8` | `#24211D` |
| `--muted` | `#F5F4F1` | `#22211F` |
| `--muted-foreground` | `#66645F` | `#AAA39A` |
| `--primary` | `#F7931E` | `#F7931E` |
| `--border` | `#E7E3DC` | `#39352F` |

Use semantic tokens in components. Avoid hard-coding page-level background, foreground, muted, border, and primary colours.

## Typography

| Role | Token | Family |
| --- | --- | --- |
| Body and UI | `--font-body` | Inter Variable |
| Editorial/display | `--font-display` | Instrument Serif |
| Technical metadata | `--font-code` | Geist Mono |

The shared layout explicitly loads Instrument Serif and Geist Mono. Inter Variable is bundled locally through Fontsource.

Use the global type utilities for display and heading sizes:
- `.type-display-xl`
- `.type-display-lg`
- `.type-heading-1`
- `.type-heading-2`
- `.body-large`
- `.eyebrow` / `.editorial-meta`

Use `.font-display` or `.editorial-serif` when an editorial serif treatment is appropriate. Do not apply display typography indiscriminately to dense UI or technical content.

## Layout and spacing

| Token | Purpose |
| --- | --- |
| `--container-width` | General page content width |
| `--container-narrow` | Long-form reading width |
| `--portfolio-container` | Editorial portfolio content width |
| `--space-section` | Shared responsive section spacing |

Use `.strix-container`, `.strix-container-narrow`, and `.section-space` before creating new page-level container utilities.

## Component foundations

| Token | Purpose |
| --- | --- |
| `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-pill` | Standard corner radii |
| `--shadow-card` | Restrained card elevation |
| `--transition-fast`, `--transition-standard` | Consistent interaction timing |

Use visible focus indicators, preserve keyboard interaction, and respect `prefers-reduced-motion`. Component-specific styling is allowed where it expresses a deliberate visual distinction, but should derive its colours and surfaces from semantic tokens.

## Theme behaviour

The `html.dark` class changes semantic tokens. Components should consume semantic tokens rather than define a separate dark palette. Theme preference is initialized by `BaseLayout.astro` before first paint and is controlled by the shared theme toggle.

## Responsive conventions

Current layout breakpoints used by the portfolio styles:
- `900px`: tablet/navigation layout transition.
- `680px`: compact mobile layout.

Prefer fluid sizing with `clamp()` and responsive grid definitions. Add a new breakpoint only when a real layout transition requires it.

## Change policy

1. Add or modify a semantic token in `src/styles/global.css`.
2. Update this document when the token's purpose or value changes.
3. Prefer semantic tokens over new raw colour values.
4. Keep portfolio aliases mapped to the shared token system.
5. Verify light and dark themes at mobile, tablet, and desktop widths before release.
