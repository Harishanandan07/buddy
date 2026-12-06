<p align="center"><img src="public/icon.svg" width="96" alt="Bell Buddy logo: a pixel capybara with a yuzu on its head"/></p>

# Bell Buddy

Know when your next class is, and when you're free. A tiny timetable app for college students.

Part of the **Buddy series** of small apps that help with college life:
- [Bunk Buddy](../bunk-calculator): how many classes you can skip
- **Bell Buddy**: your next class and your free periods
- [Letter Buddy](../letter-buddy): leave, OD, ID card, complaint and bonafide letters

<!-- Add a screenshot and live demo link here once deployed -->

## Features
- One glance answer: **You're free until 1:30 PM**, **DBMS starts in 4 min**, **In class now: OS**, or **Classes are over**
- A pixel capybara that reacts: relaxing with its yuzu when you're free, one eye open when class is near, yuzu falling off when you're about to be late, soaking in a hot spring when the day is done
- Today's timeline with free periods worked out automatically (gaps under 15 minutes count as walking time)
- Simple editor: pick a day, type subject, start, end and room. The next class's times are pre-filled
- Warns about overlapping classes
- One-tap sample timetable to try it out
- Updates every 30 seconds, works offline and installs to your home screen (PWA)
- No login: your timetable stays in your browser

## Try any moment
Add `?day=1&time=13:27` to the URL to see the app as it would look on Monday at 1:27 PM. Handy for demos and screenshots.

## Tech stack
React 19 · Vite · vite-plugin-pwa · Vitest

## Run locally
```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for the timetable logic
npm run build    # production build in dist/
npm run icon     # regenerate the app icon from the pixel art in src/lib/capy.js
```

## Roadmap
- [ ] Notification a few minutes before each class
- [ ] Share or import a timetable with a link, so one class rep can set it up for the whole section
- [ ] Odd/even week timetables
