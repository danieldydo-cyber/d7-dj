# Cosmos Bandit D7 Studio DJ · v2.3.0

Final S D7 build of the Holo7 studio. Live path stays `/holo7/`.

## What it is
A browser DJ / visualisation studio: 20-track sequencer, 20 loop slots with a 20-fader mixer and A/B crossfader, 77 loop styles (11 genres × 7 variants), 77 procedural WebGL visual generators (11 families × 7 parameter variants), Pioneer-style Color FX and Beat FX (original implementation, generic names), a DragonMoon Minimal Set arranger (7 parts), the **Real DJ Club Set · Special Magic** (8-phase evolving club set), live REC (canvas + audio → WebM, plus audio-only WAV), MAGIC / FULL MAGIC macros, PWA (service worker scoped to `/holo7/`), Pro Multitool D, and a self-check / auto-repair panel (Naprawy).

Seven rule-based agents can auto-rotate the booth. This is a rules engine, not a real AI model.

## v2.3.0 — graphics, club grooves, Special Magic
- Mobile overlap fix: the active scene label lives inside the visual frame (`#scenelabel` in `.vizbox`, `overflow: hidden`). Toasts moved to the top so they no longer sit on variant tiles. Bounding-box tests confirm zero overlap on 390×844 and desktop.
- Pro 3D polish: tighter lighting (contrast, specular, rim), smoother camera easing, beat-reactive club spectrum bars and orbital ring overlay, richer glow.
- Real club grooves: velocity accents (not flat 1/0), swing + groove controls, four-on-the-floor / offbeat hats / syncopated perc / ghost snares, rolling basslines locked to the active scale/key, chord stabs, automatic 4-bar and 8-bar drum fills, noise/filter risers before drops. Tighter kick/bass punch and snappier sidechain pump.
- **Real DJ Club Set · Special Magic**: Warm-Up → Groove → Tension/Build → Main Drop → Peak → Breakdown (filter sweep + reverb) → Mega Drop 2 → Outro (96 bars). Auto FX/filter, fills, and 3D visual/palette shifts per phase. Live phase chip + bar counter, **NEXT PHASE** and **DROP NOW!** buttons.

## Honest limits
- All sound is synthesized in the browser (Web Audio). No samples from YouTube, SpaceX, NASA, Roland, Pioneer, or films. “Space X” is a studio sound pack name, not a SpaceX product.
- Visuals are original shaders, not SpaceX or NASA footage.
- Color FX / Beat FX are original and only loosely inspired by typical DJ color/beat effects.
- Club Set / DragonMoon / agents are rule-based arrangers, not a real AI model and not a recorded club DJ set.
- REC of canvas+audio needs a modern Chromium-based browser. Always also writes a WAV from a PCM tap. Headless WebM duration is often reported as Infinity; use the WAV duration.
- Auto-repair can resume a suspended AudioContext and rebuild WebGL / the analyser. It cannot start audio without a user gesture.
- MIDI clock/notes are optional and fail soft when no device is present.
- Service worker scope is `/holo7/` only.
- Studio presets live in `localStorage` on this origin; export JSON if you want a portable copy.

## Files
- `index.html`, `holo7.css`
- `js/app.js` UI
- `js/engine.js` Web Audio engine (club grooves, fills, risers, punch/pump)
- `js/data.js` tracks, styles, agents, scales, `CLUB_GROOVES` (`VERSION = 2.3.0`)
- `js/styles77.js` 77 loop-style templates
- `js/vis.js` 77 visual generators + palettes + overlay
- `js/scenes.js` Kosmos Magic Scenes
- `js/clubset.js` Real DJ Club Set · Special Magic
- `js/setgen.js` DragonMoon 7-part set
- `js/repair.js` Naprawy panel
- `js/kosmos-sounds.js` PWA-local Kosmos/Launch pack
- `manifest.webmanifest`, `sw.js` (cache `cosmos-bandit-v2.3.0`)

## Cache
Update the PWA by loading `/holo7/` once after this release; the service worker drops older `cosmos-bandit-v2.2.0` (and earlier) caches on activate.

## v2.2.0
- Pro 3D raymarch, Kosmos Magic Scenes, new procedural Launch voices, Pro Multitool D, PWA cache `cosmos-bandit-v2.2.0`.
- Drive zip (left in place): https://drive.google.com/file/d/1s1VCDXdDzNg5nR4gtLUf3td3t6tCM05N/view?usp=drivesdk

## v2.3.0 tests (2026-11-26, Europe/Warsaw)
- Live path stays `/holo7/`. Current tunnel (changes): https://castle-voting-their-commander.trycloudflare.com/holo7/
- Drive zip (new file, previous zips left in place): https://drive.google.com/file/d/1WQxr4UeTvVIvY8oZRd-fKvrpnMrEfsEx/view?usp=drivesdk
- Tests: `node --check` all JS OK; HTTP 200 local and live; headless v2.3 suite 27/27 (WebGL + overlay, zero scene-label/tile overlap on desktop and 390×844 by bounding boxes, Club Set 8 phases + NEXT PHASE + DROP NOW!, swing/groove/ghosts/fills, offline 4 s peak 0.971 / −0.26 dBFS, RMS 0.161 / −15.86 dBFS, no clip, 0 console errors); Studio 7 49/49.
- Screenshots: `/workspace/shots-holo7/v23-desktop.png`, `v23-vis.png`, `v23-mobile.png`.
- Backup: `/workspace/saved/holo7-v23-20261126-115447/`.

Version 2.3.0 · Cosmos Bandit D7 Studio DJ
