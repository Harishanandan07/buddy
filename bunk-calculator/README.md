<p align="center"><img src="public/icon.svg" width="96" alt="Bunk Buddy logo: a pixel doge in sunglasses"/></p>

# Bunk Buddy

Know exactly how many classes you can skip and still stay above your college's attendance requirement.

<!-- Add a screenshot and live demo link here once deployed -->

## Features
- One screen: enter classes attended and held, get the answer instantly
- A pixel-art doge mascot answers in a speech bubble and reacts: shades drop in when you're **ELIGIBLE**, an "!" when you're **ON THE LIMIT**, shades off and sweating at **SHORTAGE**
- Colour-coded result: **You can skip X classes**, **Don't skip the next class**, **You need to attend Y classes**
- One-tap required % (65 / 75 / 80 / 85)
- **I attended / I skipped** buttons to update after each class
- Large touch targets, simple language, works for anyone
- Works offline and installs to your home screen (PWA)
- No login: data stays in your browser

## The math
With `a` classes attended, `t` held and a threshold of `T`%:

| | Formula |
|---|---|
| Classes you can skip | `floor((100a − T·t) / T)` |
| Classes you must attend | `ceil((T·t − 100a) / (100 − T))` |

The math works in whole-number percentages, so it never runs into floating-point rounding errors. See `src/lib/attendance.js` and its tests.

## Tech stack
React 19 · Vite · Tailwind CSS v4 · vite-plugin-pwa · Vitest

## Run locally
```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for the attendance math
npm run build    # production build in dist/
node scripts/make-icon.mjs   # regenerate the app icon from the pixel art in src/lib/doge.js
```

## Roadmap
- [ ] Weekly timetable to answer "Can I skip Friday?"
- [ ] Projection: "Attend everything until the exams and you'll end at X%"
- [ ] Per-subject threshold (e.g. 80% for labs)
- [ ] Shareable stats card image
- [ ] Optional Firebase sync across devices
