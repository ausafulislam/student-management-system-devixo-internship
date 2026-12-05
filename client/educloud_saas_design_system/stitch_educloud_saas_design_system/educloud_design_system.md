---
name: "EduCloud — Academic SaaS Design System"
description: "A minimal, light-only sage-and-white design system for EduCloud, a centralized student management and institutional analytics platform."
---

## Overview

EduCloud is a modern, light-only SaaS platform designed for school and university administrators to manage student records, admissions, academic performance, and institutional analytics. The visual language balances clinical clarity with approachable warmth: a soft sage-green canvas (`#F3FBF4`) frames crisp white content cards (`#FFFFFF`) separated by subtle sage-tinted borders (`#EAF0EB`) and anchored by a vibrant, trustworthy emerald-green primary accent (`#3EA03F`).

The aesthetic is **Corporate / Modern Minimalism**—restrained, organized, and high-craft. It avoids dark dashboard panels, heavy drop shadows, glassmorphism, decorative gradients, and cluttered chrome in favor of generous whitespace, tabular numerical precision, and clear typographic hierarchy.

## Colors

EduCloud uses a strict light-only palette anchored in natural sage neutrals and clear emerald greens.

- **Brand & Interactive:** `primary` (`#3EA03F`) drives primary actions, active navigation indicators, and key data series. `secondary-green` (`#74B876`) supports secondary chart series and subtle accents. `light-green-highlight` (`#AFFBB0`) marks selected highlights, active badges, and positive trend pills.
- **Surfaces & Canvas:** `background` (`#F3FBF4`) forms the soft sage outer application canvas. `surface` (`#FFFFFF`) is used for the fixed sidebar, top navbar, and all dashboard cards, modals, and tables. `surface-variant` (`#EAF0EB`) serves as the subtle secondary surface for input fills, hover states, table headers, and structural borders.
- **Typography & Ink:** `on-surface` (`#0D170F`) is the primary ink for headings, metrics, and table data. `on-surface-variant` (`#5A605A`) provides accessible contrast for secondary descriptions, metadata, and form labels, while `muted` (`#919790`) is reserved for placeholders, timestamps, and subtle icons.
- **Semantic Status:** `success` (`#24892B`), `warning` (`#B45309`), and `error` (`#BA1A1A`) are used strictly for status badges, validation, and trend indicators—never for decoration.

```yaml
colors:
  primary: "#3EA03F"
  on-primary: "#0D170F"
  primary-hover: "#24892B"
  primary-container: "#AFFBB0"
  on-primary-container: "#002203"
  secondary: "#74B876"
  on-secondary: "#0D170F"
  secondary-container: "#EAF0EB"
  on-secondary-container: "#0D170F"
  background: "#F3FBF4"
  on-background: "#0D170F"
  surface: "#FFFFFF"
  on-surface: "#0D170F"
  surface-variant: "#EAF0EB"
  on-surface-variant: "#5A605A"
  outline: "#EAF0EB"
  outline-strong: "#C2C8C0"
  muted: "#919790"
  success: "#24892B"
  on-success: "#060606"
  success-container: "#DDFCE0"
  on-success-container: "#003907"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFEDEA"
  on-error-container: "#690005"
```

## Typography

EduCloud uses **Inter** across all headings, UI controls, body copy, and data tables. Statistical figures, KPIs, student IDs, dates, and percentages use `tabular-nums` (`font-variant-numeric: tabular-nums`) so columns and metric cards align cleanly.

```yaml
typography:
  display-md:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.3px
  headline-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
```

## Layout & Spacing

EduCloud uses a **Fluid SaaS App Shell** on desktop (`1280px+`) with a fixed `245px` left sidebar (`#FFFFFF`), a `68px` top navigation bar, and a flexible main content area over the `#F3FBF4` canvas. On tablet (`768px–1023px`), the sidebar collapses to a compact rail or drawer, and multi-column grids step down from 4 columns to 2 columns. On mobile (`<768px`), the sidebar moves into a hamburger-triggered slide-over drawer, grids stack to a single column, and data tables adapt with horizontal scroll or compact cards.

Spacing follows a strict `4px` / `8px` grid rhythm. Cards use `20px–24px` internal padding (`gutter-lg`), while grid gaps between cards use `16px–20px` (`gutter-md` / `gutter-lg`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 24px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is achieved through **Tonal Contrast & Crisp 1px Borders** (`#EAF0EB`) rather than heavy shadows. Primary cards sit as `#FFFFFF` surfaces on the `#F3FBF4` canvas with a `1px solid #EAF0EB` border and an ultra-subtle ambient shadow (`0 1px 2px rgba(13, 23, 15, 0.03)`). Interactive hover states gently tint the surface (`#F3FBF4` or `#EAF0EB`) or deepen the border slightly without dramatic elevation jumps.

## Shapes

Corners are softly rounded to feel modern, friendly, and approachable without becoming pill-heavy.

- **Cards & Containers:** `16px` (`lg`) for primary dashboard cards, auth panels, and form containers; `12px` (`md`) for nested metric tiles, quick-action buttons, and dropdown menus.
- **Inputs & Buttons:** `10px` (`DEFAULT`) for inputs, selects, and standard action buttons.
- **Badges & Avatars:** `9999px` (`full`) for status pills, notification dots, and user/student avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp, immediate, and understated. Hover and focus transitions resolve in `120ms` using `ease-out` on color, border, and opacity properties. Drawers, dropdowns, and modal dialogs enter in `200ms` with a decelerating curve and exit in `150ms`. No continuous looping animations or layout-shifting transitions are used.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Clear, calm, and institutional-grade—helpful without being chatty or robotic. Avoid buzzwords ("Seamlessly", "Elevate", "Next-gen").
- **Capitalisation:** Sentence case for page descriptions, helper text, and toast messages; Title Case for navigation items, page headings, table headers, and primary action buttons (`Add Student`, `Save Changes`, `View All Students`).
- **Terminology:** Consistently use **Student** (not "Learner" or "Pupil"), **Course** (not "Class" or "Track"), **Student ID** (e.g., `STU-2026-0142`), and **Registration Date**.
- **Action Labels:** Always use clear verb-noun pairs (`Add Student`, `Edit Student`, `Delete Student`, `Export CSV`, `Generate Report`).
- **Numbers & Dates:** Format counts with commas (`1,284`), percentages with one decimal or whole number (`+12.4%`), and dates as `MMM DD, YYYY` (e.g., `Nov 24, 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
