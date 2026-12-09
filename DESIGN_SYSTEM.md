# BEYORI — Brand Identity & Design System Foundation

**Brand:** BEYORI  
**Tagline:** *Become more. Go further.*

This directory establishes the reusable visual identity, design tokens, logo architecture, and accessible frontend component primitives shared across both the **public website** and **authenticated learner application**.

---

## 1. Architecture & Usage

Import the base stylesheet once in your app entry point:

```ts
import './design-system/styles.css';
```

Import tokens, logo components, and UI primitives from the single barrel entry:

```ts
import {
  BeyoriLogo,
  BeyoriMark,
  Button,
  Card,
  CardBody,
  Input,
  TopNav,
  SideNav,
  tokens,
} from './design-system';
```

---

## 2. Colour Tokens & WCAG AA Rules

| Token | Hex | Interface Role |
|---|---|---|
| `--by-brand-deep-forest` | `#151D1A` | Primary text, dark surfaces, primary button fill |
| `--by-brand-electric-lime` | `#D8F36A` | Accent button fill, active highlights (with Deep Forest text) |
| `--by-brand-soft-chalk` | `#F7F7F2` | Main application background, inverse text |
| `--by-brand-sage` | `#8DAD9B` | Selective accent surface (Deep Forest text only) |
| `--by-brand-warm-tangerine` | `#F2A65A` | Selective accent surface (Deep Forest text only) |
| `--by-brand-mist` | `#E8EBE5` | Secondary surfaces, subtle containers |
| `--by-border` | `#D9DED7` | Restrained container and control borders |
| `--by-text-muted` | `#647067` | Muted text on White (`5.18:1`) and Soft Chalk (`4.82:1`) |
| `--by-text-muted-on-mist` | `#4F5B53` | Muted text on Mist surfaces (`5.91:1`) |
| `--by-color-success` | `#207A52` | Positive confirmation & completion states |
| `--by-color-warning` | `#8A5600` | Caution & advisory states |
| `--by-color-error` | `#B42318` | Validation & failure alerts |
| `--by-color-info` | `#176B87` | Informational banners & sync indicators |

Run the automated contrast audit at any time:

```bash
npm run audit:contrast
```

**Strict guardrails:**
- Never use Sage (`#8DAD9B`), Warm Tangerine (`#F2A65A`), or Electric Lime (`#D8F36A`) as small text on light backgrounds.
- On Mist (`#E8EBE5`) surfaces, use `--by-text-muted-on-mist` (`#4F5B53`) instead of `#647067` to maintain >= 4.5:1 WCAG AA contrast.

---

## 3. Logo Assets

Static SVG files are exported in `public/brand/` and `public/favicon.svg`:

- `public/brand/beyori-logo-primary-dark.svg`
- `public/brand/beyori-logo-primary-light.svg`
- `public/brand/beyori-logo-monochrome-dark.svg`
- `public/brand/beyori-logo-monochrome-light.svg`
- `public/brand/beyori-icon.svg`
- `public/favicon.svg`

React components: `<BeyoriLogo />` and `<BeyoriMark />` in `src/design-system/brand/BeyoriLogo.tsx`.

---

## 4. Component Foundations

All 14 core component groups plus a low-bandwidth image wrapper live under `src/design-system/components/`:

1. `Button` & `IconButton`
2. `Input` & `SearchField`
3. `Select` & `DropdownMenu`
4. `Card` (`CardHeader`, `CardBody`, `CardFooter`)
5. `Badge`
6. `Tabs`
7. `Navigation` (`TopNav`, `SideNav`, `Breadcrumbs`)
8. `ProgressBar`
9. `Modal`
10. `Toast` (`ToastProvider`, `useToast`, `Toast`)
11. `Tooltip`
12. `EmptyState`
13. `Skeleton` (`Skeleton`, `SkeletonText`, `SkeletonCard`)
14. `ErrorState`
15. `OptimizedImage`
