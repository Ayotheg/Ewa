# Ewà Redesign Plan: Duolingo-style, pink, premium

> **For the model running this plan:** go through the phases in order. Each phase has a
> **Status** line. Change it to `DONE` when you finish a phase, so the next agent knows where to pick up.
> This is a **vanilla JS app** (no framework, no build step). Files: `index.html`, `styles.css`,
> `app.js` (state + render functions that return HTML strings), `mascot.js` (SVG mascot + icons),
> `data.js` (copy, questions, dashboard data), `voice.js` (TTS/STT), `server.js` (static server + YarnGPT proxy).
> Run it with `node server.js` and open http://localhost:3000 (check the port at the bottom of `server.js`).
> Read `IDEA.md` first for the product concept.

---

## 0. Product north star (read this first)

Ewà ("beauty" in Yoruba) makes skincare **easy, light and trackable for everyone**. It should never feel like a
chore or a medical form. Take these from Duolingo:

| Duolingo pattern | Ewà version |
|---|---|
| Solid-colour splash with the mascot centred and the wordmark at the bottom | Pink (`#F23D7E`) splash, bubble mascot centred, thin `ewà` wordmark at the bottom |
| Chunky 3D buttons (flat colour, darker "lip" underneath, press moves them down) | `.duo-btn`: flat fill + `box-shadow: 0 4px 0 <lip>` that drops to `0 0 0` and `translateY(4px)` when pressed |
| ALL-CAPS, bold, letter-spaced button labels | Buttons use `text-transform: uppercase; letter-spacing: .06em; font-weight: 800` |
| Stat "result" cards (coloured header strip + white body + coloured border) | Celebration + home stat tiles: **Glow XP** (gold), **Streak** (flame orange), **Routine** (mint) |
| The learning path (zig-zag round nodes, current node bounces with a "START" bubble) | **Today's Glow Path**: one round 3D node per routine step (Cleanse → Treat → Moisturise → SPF) |
| Top stat bar (streak flame, gems, hearts) | Mobile top bar: flame + streak count, sparkle + XP, small avatar |
| Short, playful copy after every action | Toasts and mascot lines: "Flawless! Skin's thanking you ✨" |

**Do not** add a 6th colour family or new fonts without asking the user. Use the existing CSS variables at the top of `styles.css`.

### Typography (fonts already loaded in `index.html`)
- `--font-display` Bricolage Grotesque 800 → headings, numbers, button labels
- `--font-satoshi` Satoshi 500/700 → **everything the AI says** (onboarding transcript, mascot bubbles, Ask Ewà replies)
- `--font-body` Inter → body/UI text
- `--font-brand` Ojuju 300 → the `ewà` wordmark only
- (Optional, ask the user first: Duolingo uses a rounded typeface. "Nunito 800" from Google Fonts would be closest.)

### Colour tokens (already in `:root`)
pink `#F23D7E` / lip `#BD1955` · bright `#FF5C97` · soft `#FFEAF2` · gold `#FFB800` / lip `#D49300` ·
mint `#24C96B` / lip `#169C4F` · flame `#FF7828` · ink `#26131E` · page `#FFF7FA`.
Add a sky accent for "info" tiles only if needed: `--sky: #1CB0F6; --sky-lip: #1899D6;`.

### Motion rules
- Every tap gives feedback: a 3D press (80 ms), then a spring (`cubic-bezier(.34,1.56,.64,1)`, 260–420 ms).
- When the screen changes, play a short animation (fade + 12px rise, or the splash → auth zoom). Nothing should just pop in.
- Respect `prefers-reduced-motion` (there is already a block at the end of `styles.css`; add new animations to it).

---

## 1. Screen flow

```
splash (1.6s, pink) ──zoom──▶ auth_welcome ──▶ auth_form (create account | log in)
        ──▶ voice_intro  (PIXIE DUST, no buttons at the bottom)
        ──▶ quiz (3 visual steps: face zones → budget → product scan)
        ──▶ analyzing ──▶ celebration (Duolingo result cards) ──▶ home
```
`state.screen` values: `'splash' | 'auth_welcome' | 'auth_form' | 'voice_intro' | 'quiz' | 'analyzing' | 'celebration' | 'home'`.
Login is a **local mock**. Save `{name, email}` in `localStorage['ewa_user']`. If a user is already saved, the
splash goes straight to `home`. "Log out" in the profile modal clears it.

---

## Phase 1: Design tokens + Duolingo buttons
**Status: DONE**
- [x] Restyle `.duo-btn` as flat Duolingo 3D (solid fill, 4px lip, uppercase, pressed state, 56px tall, radius 16px).
- [x] Add `.duo-btn.ghost` (white with a grey 2px border and grey lip) for secondary buttons like "I ALREADY HAVE AN ACCOUNT".
- [x] Add the `--glass-*` tokens used by the navbar.

## Phase 2: Splash + Auth
**Status: DONE**
- `renderSplash()`: full-bleed `--pink` background, `Mascot.renderBubbleMascot('happy', 150)` centred, white
  `ewà` wordmark at the bottom (above the safe area). After 1.6 s the root gets `.is-leaving`: the mascot scales to 7× and
  the background fades to white over 0.5 s. Then `state.screen = 'auth_welcome'`. Tapping skips the wait.
- `renderAuthWelcome()`: white page, mascot with sparkles, headline "Skincare that's actually easy.", sub
  "Learn your skin in 2 minutes. Keep your glow streak going." Primary **GET STARTED** → `auth_form` (mode signup),
  ghost **I ALREADY HAVE AN ACCOUNT** → `auth_form` (mode login). The content zooms in from 0.92 scale.
- `renderAuthForm()`: back chevron top-left plus a progress-free header. Fields: (signup) name, email, password;
  (login) email, password. Big rounded inputs (56px, 2px border `#E5E5E5`, 16px radius, pink focus ring).
  **CONTINUE WITH GOOGLE** ghost button (mock). Primary **CREATE ACCOUNT** / **LOG IN**. Tiny legal line.
  On submit: save to localStorage, set `state.profile.name` and `state.voice.saved.name` (so the AI skips asking the name),
  then go to `voice_intro`.

## Phase 3: Pixie-dust AI onboarding (replaces the "Gemini Live" dark screen)
**Status: DONE (first pass)**
What the user wants: *no buttons underneath*, a dreamy **pink + white watery/3D gradient orb with pixie dust**,
and the AI's words **writing in at the top in Satoshi**.
- Background: white → `#FFF0F6` vertical gradient.
- Centre/bottom: the "pixie orb". It is made of 3–4 blurred radial-gradient blobs (`#FF5C97`, `#FFC2DA`, `#FFFFFF`, `#F23D7E`)
  inside a circle with `filter: url(#pixie-goo)` (an SVG `feTurbulence` + `feDisplacementMap` filter, animated
  `baseFrequency`) for the liquid look, plus a glossy highlight for 3D. A `<canvas>` sits on top with
  ~70 drifting white/pink sparkle particles ("pixie dust"). State classes change the motion:
  - `is-speaking`: the orb breathes faster (scale 1 ↔ 1.08) and particles speed up and burst out
  - `is-listening`: the orb shrinks slightly, a soft pulsing ring appears, particles get pulled toward the orb
  - `is-thinking`: the orb spins slowly and particles orbit
  - `is-happy`: a sparkle burst, then the screen hands off
- Top: small `×` (skip → home) on the left, mute icon on the right. Both are 40px glass circles, the only chrome on the screen.
- Transcript: `#live-satoshi-text` in Satoshi 700, 1.75rem (mobile) / 2.4rem (desktop), ink colour. Words fade/blur in one by one
  (`.live-word` → `.spoken`). The user's words appear below it in a muted italic quote.
- Status micro-label above the transcript ("Ewà is speaking", "Listening…").
- **No bottom buttons.** Interactions: tap the orb → pause/resume (same as the old Hold). If the mic is unavailable or
  blocked, a quiet text link "Prefer typing? Tap here" shows under the transcript and opens an inline glass input.
- Keep these ids/classes because `syncBubbleDom()` uses them: `.live-voice-screen`, `#live-status-label`,
  `#live-satoshi-text .live-word`, `#live-user-echo`.
- [ ] TODO (polish): drive orb scale from real mic amplitude with `AudioContext` + `AnalyserNode` while listening.

## Phase 4: Visual check-in steps (quiz)
**Status: TODO**
- Top: Duolingo-style `×` + a chunky progress bar (16px tall, grey track `#E5E5E5`, pink fill with a lighter
  top highlight stripe `inset 0 4px 0 rgba(255,255,255,.35)`), animated width.
- Mascot (small bubble, 64px) on the left with a Satoshi speech bubble giving one tip (already exists, so restyle
  `.duo-speech` with a 2px grey border + tail).
- Option cards (budget): 2px `#E5E5E5` border, 4px bottom lip, radius 16px. Selected = pink border + `--pink-soft` fill + pink lip.
- Footer: sticky bottom bar with a top border. Primary **CHECK** / **CONTINUE**, full width. When the step is valid, the footer turns
  `--mint-soft` with a "Nice!" line (Duolingo correct-answer bar).
- Capture boxes: dashed 2px pink border, camera icon in a soft pink circle, 3D press.

## Phase 5: Celebration (Duolingo "Flawless" screen)
**Status: TODO**
- White background, big happy mascot (176px) with 4–6 twinkling 4-point sparkles around it (reuse `.bb-sparkle` keyframes).
- Title in gold `#FFB800` Bricolage 800: "Glow plan ready!" Sub (Satoshi): "Your skin just got a best friend, {name}."
- Three result cards in a row (`.result-card.gold|.mint|.pink`): coloured header strip with an uppercase label
  (TOTAL XP / SKIN TYPE / STREAK) and a white inner body with an icon + value. Cards pop in with a 120 ms stagger.
- Primary **CLAIM XP** button (pink) → counts XP up (+50) in a toast → home.

## Phase 6: Mobile home ("Glow Path")
**Status: TODO** (the glass navbar part is DONE)
Order from top to bottom on mobile (< 860px):
1. **Sticky top stat bar** (glass, 56px): avatar circle (left) · flame + streak number (orange) · sparkle + XP (gold) · skin-type chip.
2. **Greeting** (Bricolage 800, 1.6rem): "Morning, Ayo ☀️" plus a one-line Satoshi subline from the mascot.
3. **Week strip** (keep `renderWeekStrip`): restyle the days as round chips, with done days as filled flame-orange circles with a check.
4. **Today's Glow Path** (new `renderGlowPath(dash)`): a vertical zig-zag of round 72px 3D nodes, one per
   `dash.routineSteps` (x offsets 0, +60, 0, −60…). Node states: done = gold with a check, current = pink with a bouncing
   white "START" tooltip above it, locked = grey `#E5E5E5` with lip `#CECECE`. Tapping a node fires the existing
   `toggle-routine-step` action. Between nodes, add 6px dotted connectors. A "chest" node at the end (gift icon) unlocks when all are done → confetti + "+10 XP".
5. **Daily tip card** (mascot + Satoshi speech bubble) with a speaker button and "Next tip".
6. **Products you're using**: horizontal snap-scroll carousel of pastel cards with a circular progress ring (days/target).
7. Bottom padding of 120px so content clears the floating navbar.

**Glass navbar (DONE):** a floating pill like iOS 26 / the Nubank screenshot. `position: fixed; bottom: calc(16px + safe-area)`,
centred, width `min(360px, calc(100% - 40px))`, height 64px, radius 999px,
`background: rgba(255,255,255,.62); backdrop-filter: blur(24px) saturate(180%)`, 1px border `rgba(255,255,255,.7)`,
inner top highlight, soft shadow `0 10px 40px rgba(38,19,30,.12)`. Four icon-only buttons (Home, My Skin, Products,
Ask Ewà). The active one sits in a pink-tinted 48px circle that slides between items (a `.nav-indicator` element translated by
index). Labels are visually hidden but kept for screen readers.

## Phase 7: Desktop (≥ 860px), the "broad view"
**Status: TODO**
Use a 3-column layout like Duolingo web:
- **Left sidebar (240px, sticky):** `ewà` wordmark, vertical nav items (icon + UPPERCASE label, 48px tall, radius 14px;
  active = pink-soft fill + 2px pink border), "Voice check-in" item, profile at the bottom.
- **Centre (max 640px):** greeting + Glow Path (larger nodes) + products grid.
- **Right rail (340px, sticky):** stat row (streak / XP / skin type) · monthly calendar card (existing `renderCalendarCard`) ·
  daily tip · "Ask Ewà" mini chat card that expands into the existing `ai-panel`.
- Desktop onboarding: same pixie screen, with the transcript centred, max-width 720px, and a bigger orb (420px).
- Auth on desktop: a split screen. Left is the pink panel with the mascot + tagline, right is the form card.

## Phase 8: Hackathon demo readiness
**Status: TODO**
- Add a `?demo=1` URL flag that skips the splash delay, auto-fills auth, and uses demo photos so a judge can click through in < 60 s.
- Make sure the app works with **no mic and no YarnGPT key** (browser TTS fallback plus the typing fallback).
- Write `PITCH.md`: problem (Nigerians guessing at skincare), solution, the Duolingo-style retention loop (streaks, XP, path),
  tech (vanilla JS, YarnGPT Nigerian voice, Web Speech), the "AI may not be 100% accurate" disclaimer, a 3-minute demo script, and what comes next.
- Test at 375×812 (iPhone), 390×844, and 1440×900. No horizontal scroll. Tap targets ≥ 44px.

## Phase 9: Cleanup
**Status: TODO**
- Delete the unused old Gemini-Live CSS (`.live-horizon-glow`, `.glow-lobe`, `.live-controls-row`, `.live-circle-btn`,
  `.live-ctrl-*`, `.live-type-*` if unused, `.mobile-tab-btn` old styles) and the old `.ai-fab` if the navbar covers it.
- Update `IDEA.md` → "Current Prototype Notes" to describe the new flow.
