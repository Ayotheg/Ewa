# Ewa Beauty

> "Ewa" means beauty in Yoruba.

A fun, Duolingo-style skincare app that analyzes your skin and the products you already use, then gives you a simple, low-budget routine you can actually stick to.

## The problem
Many Nigerians don't know their skin type, which products suit them, or how to treat their skin properly. People often pick products based on hearsay, ads or what a friend used, and some of those products make things worse.

## The idea
Use a Duolingo-style, illustration-heavy onboarding and friendly guided flow. Ewà learns your skin through a short, approachable check-in, checks the products you already own, suggests gentle and affordable options, and keeps you consistent with streaks and visible progress.

## Who it's for
Everyone: men and women. The look is pink and friendly, but written and illustrated to feel welcoming to all.

## Look and feel
- Duolingo-style, new-gen screens: illustrations, playful copy, rewarding moments
- Pink as the main color
- Friendly, illustration-heavy Duolingo-style onboarding that feels light and approachable, not like a medical form

## Features

### 1. Fun onboarding questionnaire
- Mobile-first 4-step guided check-in (where users can snap live photos):
  1. What's your skin type? (with a dedicated quick midday skin-type test if unsure)
  2. Separate Face Zone snaps/uploads (Forehead, Cheeks, Jawline)
  3. Comfortable budget (₦)
  4. Scan current products (Front & Back) right after budget before suggesting anything new
- Top-left mascot companion shares one chat-bubble skin fact or tip per onboarding screen

### 2. Scan your current products
- Upload photos of the front and back of the skincare you already use
- Ewa checks the ingredients for anything that may be behind acne, hyperpigmentation and other skin issues
- Results are phrased carefully: "may clog pores" or "may irritate", never a diagnosis

### 3. Face check
- Upload photos of your forehead, cheeks and jawline
- Get a simple read of what your skin is showing and what to do about it

### 4. Progress tracking
- Upload photos 2 to 3 times a week
- Your progress is saved and shown as a streak
- At the end of each month, a notification with your before and after

### 5. Daily routine check-ins
- Mark each step as done and build your streak (Day 1, Day 2, ...)
- A simple routine built around the user's skin, kept gentle and low-budget

### 6. Affordable product suggestions
- Recommendations that fit a small budget
- Checks whether a product is available, and suggests a substitute when it isn't
- Prices shown as approximate
- A small note under every recommendation: "Ewa uses AI and may not be 100% accurate."

### 7. Dashboard tips
- A daily skin tip, for example:
  - Don't touch your face
  - The skin around your lips is thin, so avoid applying products there
- More tips and features to be added over time

## Ideas to consider later
- Shareable before/after card
- Reminders for each routine step
- A mascot for tips and streak celebrations

## First screen to design
The onboarding screen: the first impression, and where the questionnaire lives.

---

## Current Prototype Notes
- **Visual Direction (Duolingo-Style Pink Interactive App):**
  - Tactile 3D chunky pink buttons & rounded cards (`#F23D7E` / `#FF5C97` with deep rose 3D lips), sunburst gold XP badges (`#FFB800`), emerald mint check-ins (`#24C96B`), and a playful animated **Pink Magic Bubble Mascot** (`renderBubbleMascot` with `idle`, `speaking`, `listening`, `thinking`, and `happy` moods + twinkling sparkles).
- **Live Audio AI Intro (`server.js` + `voice.js` + `voice_intro`):**
  - Opens directly onto a **Gemini Live–inspired Pink Live Voice screen** (sleek obsidian dark backdrop, luminous animated pink horizon glow rising from the bottom, subtle floating pink magic bubble, live **Satoshi**-font transcription at the top, and minimal Hold/End bottom controls — no quick-option buttons at the bottom).
  - Streams a local **Nigerian female voice via YarnGPT** (`POST /api/v1/tts/prepare` → `GET /api/v1/tts/stream/{ticket}`, dynamic female voices via `GET /api/v1/voices` such as *Idera*, *Adaora*, *Zainab*, *Chinenye*, *Regina*, *Wura*) proxied securely through `server.js` (configured via `.env` `YARNGPT_API_KEY` or the in-app **YarnGPT Nigerian Voice** modal, with automatic browser `en-NG` fallback).
  - Speaks automatically on entry: *"Hey there, I'm Ewà! What should I call you?"*, listens hands-free for the user's name and skin description (`Data.parseName`, `Data.parseSkinDescription`), then smoothly hands into the 3-step Duolingo-style visual check-in (`Face Zone Snaps` → `Budget (₦)` → `Front & Back Product Scan`) and `+50 Glow XP` Celebration.
- **Structured Home Dashboard (Desktop & Mobile):**
  - Tabbed Home (`Overview`, `My Skin`, `Products`, docked voice-ready **`Ask Ewà`** AI panel on Desktop, frosted bottom bar on Mobile) with the animated Pink Magic Bubble perched at the top (`Daily skin tip` + voice playback), 7-day check-in strip, tactile `Today’s Routine`, pastel **Products You’re Using** progress tracker, Monthly Streak Calendar + Dark Streak Milestone modal, and live AI dashboard updates.
- **Typography:** **`Bricolage Grotesque`** (`700/800`) paired with **`Inter`**, plus standalone thin **`Ewà`** wordmark (`Ojuju` Light weight `300`).
