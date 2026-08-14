# LAACTIVA — Pitch Presentation

From Waste to the Worth — sustainable L(+)-Lactic Acid production in the Sultanate of Oman,
made by fermenting food waste.

An interactive, bilingual (Arabic / English) presentation site for the LAACTIVA project.

## What's in it

- Animated brand logo — the lactic acid skeleton draws itself bond by bond, then the wordmark traces in
- A 3D model of the 25 kg product container, built procedurally with a generated label, drag to rotate
- A 3D ball-and-stick model of the lactic acid molecule (C₃H₆O₃)
- Animated market and five-year financial charts
- Full Arabic (RTL) and English (LTR) versions, switchable from the header

## Running locally

Any static file server works:

```bash
npx serve .
```

## Stack

Vanilla HTML, CSS and JavaScript. Three.js (ES module from CDN) for the two 3D scenes.
No build step.
