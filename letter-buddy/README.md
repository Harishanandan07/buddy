<p align="center"><img src="public/icon.svg" width="96" alt="Letter Buddy logo: a pixel carrier pigeon holding a sealed letter"/></p>

# Letter Buddy

Formal college letters, ready in a minute. Pick the letter you need, type a few details, and copy, share or print a properly formatted letter. No AI, no login.

Part of the **Buddy series** of small apps that help with college life:
- [Bunk Buddy](../bunk-calculator): how many classes you can skip
- [Bell Buddy](../bell-buddy): your next class and your free periods
- **Letter Buddy**: leave, OD, ID card, complaint and bonafide letters

<!-- Add a screenshot and live demo link here once deployed -->

## Features
- Six letters students write all the time: leave, medical leave, On Duty (OD), duplicate ID card, complaint and bonafide certificate
- The letter builds live as you type. Anything still missing shows as a yellow blank; click it to jump to that field
- Classic Indian college format: From and To blocks, date, subject, "Respected Sir/Madam", "Thanking you, Yours sincerely"
- Small grammar rules instead of AI: "Fever" becomes "due to fever", "to attend my cousin's wedding" becomes "as I have to attend my cousin's wedding", and the letter switches to the past tense when the dates are already over
- One-tap suggestions for common reasons, illnesses and complaints
- Send it to your Class Advisor, HOD, Principal, Warden or Librarian, and address them as Sir, Madam or Sir/Madam
- A pixel carrier pigeon that reacts: waiting with a blank envelope while you type, holding a sealed letter when it's ready, and flying it off when you copy, share or print. The stamp on the letter gets postmarked once nothing is missing
- Copy, share (on phones) or print / save as PDF. Printing gives a clean A4 page with space to sign
- Your details are saved once and reused for every letter. Works offline and installs to your home screen (PWA)
- No login: everything stays in your browser

## Try any date
Add `?today=2026-12-06` to the URL to see the app as it would behave on that day (handy for past-tense letters, demos and screenshots).

## Tech stack
React 19 · Vite · vite-plugin-pwa · Vitest

## Run locally
```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for the letter templates and grammar rules
npm run build    # production build in dist/
npm run icon     # regenerate the app icon from the pixel art in src/lib/pigeon.js
```

## Roadmap
- [ ] More letters: fee payment extension, hostel outing permission, lab or hall booking
- [ ] Tamil and Hindi versions of each letter
- [ ] Download as a Word file
