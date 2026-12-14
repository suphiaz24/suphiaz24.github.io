---
name: Suphia Zhang · Mechanical Engineering
description: A black, editorial portfolio. A strobe multiple-exposure of the flapping-wing drive opens the site; every section below is a scannable spec table whose rows expand in place.
colors:
  ground: "#000000"
  panel: "#0a0a0a"
  ink: "#f2f2ee"
  ink-2: "#d4d4ce"
  muted: "#9a9a94"
  rule: "#252523"
  rule-strong: "#3a3a37"
  accent: "#ff4438"
  instrument-paper: "#ffffff"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(34px, 4.6vw, 68px)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(34px, 3.8vw, 54px)"
    fontWeight: 400
    lineHeight: 1
  title:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "21px"
    fontWeight: 400
    lineHeight: 1.2
  body:
    fontFamily: "Questrial, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Questrial, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    letterSpacing: "0.06em"
    textTransform: uppercase
  data:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "13px"
rounded:
  none: "0"
spacing:
  pad: "clamp(20px, 4.5vw, 64px)"
  section: "88px"
  max: "1320px"
---

# Design system

Decided with Suphia over five prototype rounds (Dec 2026; prototypes in `.impeccable/mocks/decision/r1`–`r5`).
The previous light "parts catalog" system lives in git history (commit 9f72566).

## World
- Black ground, always. No dot grids or textures.
- The work leads. The homepage opens on a strobe multiple-exposure of the flapping-wing drive CAD (`faav-wing-iso.jpg`, inverted and screen-blended). It fans out on load and drifts on scroll.
- Copy stays modest. The headline is "Learning mechanical design / one robot at a time." Don't claim finished, moving machines.

## Type
- **Playfair Display** for headings, titles and big numbers, always **upright**. Suphia rejected italics ("no cursive").
- **Questrial** for body and labels. Labels are 12px uppercase with **tight tracking (0.06em)**; wider tracking read as "too expanded".
- JetBrains Mono only inside the interactive instruments.

## Colour
- Ink `#f2f2ee` on black, with greys for secondary text.
- One accent, red `#ff4438`, used for:
  - the "Seeking a Summer 2027…" line (always red)
  - part numbers and labels
  - hover states
  - the Resume button outline
- Photos always stay in full colour; nothing is grey until hover.

## Layout and components
- **Top bar.** Plain uppercase links. The current page or section gets a 3px white underline, and on the homepage it follows the section in view. Projects and Experience drop down a list of their pages on hover or focus.
- **Spec tables.** Every homepage section is a table of rows. Columns:
  - Projects and Coursework: Project, My role, Tools used, Key result, Date.
  - Experience: the original table (Role, Organization, Location, Dates), followed by the Tools & skills table.
  - Writing: Post, Project, Date.
  - Drawings: Drawing, Tool, Completed. Nothing else.
- **Row behaviour.**
  - Each row is a link to its page, so it works without JS.
  - With JS, a row expands in place and fetches the page's subtitle, "In short" summary and first figures. Stats come from a `<template class="stats">` inside the row. Drawing rows open the image.
  - Titles slide forward 14px and turn red on hover.
- **Tools used.** Taken from the Tools & skills table's per-project links. Coursework uses the methods named on its own page.
- **Inner pages.** Keep their own markup: a sticky sidebar table of contents, the "In short" summary with a red left rule, two-column body and figures, spec tables and photo pins.
- **About** follows the "Minimal" layout:
  - left column: portrait, bio, red seeking line
  - right column: facts list, then Awards, Coursework and Skills chips
- **Drawings** has its own page, with a grid of drawings captioned title · tool · date.
- **Instruments.** The load-cell and four-bar widgets keep their light "paper" panels (`.lab`, `.lc`), because their canvases draw dark-on-white.

## Motion
- Rows tilt in and settle with a stagger.
- Sections fade up as they scroll into view.
- The expanding panel opens by animating `grid-template-rows`.
- Every motion is turned off under `prefers-reduced-motion`.
