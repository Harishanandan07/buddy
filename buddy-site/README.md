# Buddy

**Little tools. Big relief.**

Buddy is the home of a family of tiny web apps for college students. Each one fixes one annoying everyday problem. This site introduces the brand and its mascot BUD, and gives every Buddy its own page.

| Buddy | Job | Mascot | Status |
| --- | --- | --- | --- |
| Bunk Buddy | How many classes you can skip | Shiba in sunglasses | Live |
| Bell Buddy | Next class and free periods | Capybara with a yuzu | Live |
| Letter Buddy | Formal college letters | Carrier pigeon | Live |
| Viva Buddy | Lab viva practice with AI | Polly the cockatiel | Built in (`/viva`) |
| Grade, Deadline, Budget, Exam, Notes, Group Buddy | | Secret crate | Coming soon |

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
npm run icon     # regenerate public/icon.svg and public/viva-icon.svg from the pixels
```

## When a tool goes online

Put its address in the `url` field in `src/data/products.js`. Its page then shows a working "Open" button.

## Design system

**One brand. Many little Buddies.**

- **Parent brand (Buddy):**
  - Colours: off-white `#F7F7F2`, charcoal `#20231F` and soft grey `#E9EAE4`.
  - Acid lime `#C5F36A` is used only for BUD, primary buttons and small highlights.
  - Corners are squarer (6px) than in the child apps.
- **BUD** (`src/mascots/bud.js`):
  - A lopsided lime blob with one stubby arm up, eyes at different heights, a smirk with a buck tooth, and two tiny feet.
  - The body is defined as a silhouette. The outline, shading and shine are worked out from it, so you can tweak the shape in one place.
  - It reads as an app icon, a sticker and a favicon.
- **Child Buddies:**
  - Each has its own animal, tint and accent colour (`tint` / `accent` in `products.js`).
  - They share the same frame: Bricolage Grotesque headings, Figtree text, 2px charcoal lines and hard offset shadows.
- The child mascots in `src/mascots/` are copies of the pixel data each app uses. If a mascot changes in its app, copy the file again.
- **Motion:**
  - BUD blinks now and then.
  - BUD squishes when you hover over it or tap it.
  - A mascot hops when you hover over its card.
  - All motion turns off for people who prefer reduced motion.

## Viva Buddy

Viva Buddy lives inside this site at `/viva`. Its code is in `src/viva/`, and its AI runs on the server in `server/viva-core.js`.

- **AI features:** Professor Mode, Explain Simply, questions from a lab manual, and notes for experiments that aren't built in.
  - They call Claude (`claude-opus-5-5`) through `/api/viva`.
  - The Vercel function is `api/viva.js`. In development, `vite.config.js` serves the same code.
  - Server-side fallbacks are on (`fallbacks: "default"`). If Claude's safety checks decline a request, the API retries it on a fallback model in the same call.
  - Each IP gets 30 requests per 10 minutes. The count is kept in memory per server instance.
- **Without AI:** Rapid Fire and Last Minute use the hand-written bank in `src/viva/bank.js`: 5 subjects, 3 experiments each. No AI is needed.
- **No key, no fake answers:** without a key, the AI screens say the AI isn't set up. They never show made-up replies.
- **Storage:**
  - History, settings and the uploaded manual's text are saved in the browser (`localStorage`).
  - The PDF is read in the browser with pdf.js. Only the parts needed for a request are sent to the AI.
- **Mascot:** Polly is in `src/viva/polly.js`. The crest goes up when Polly is happy and flat when worried.

### Turning the AI on

Viva Buddy needs an Anthropic API key on the server:

- **Local:** copy `.env.example` to `.env.local`, set `ANTHROPIC_API_KEY`, then restart `npm run dev`.
- **Vercel:** add `ANTHROPIC_API_KEY` under Project Settings, then Environment Variables.

The key is never bundled into the browser code.
