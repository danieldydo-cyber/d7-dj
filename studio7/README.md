# Super Studio AI SI DJ 7 · Super G Magic Sound Engine — v1.0.0 (2026-11-25)

Web/PWA minimal techno studio (D7 DJ · DJ DaX). Czysty HTML + ES modules + Web Audio + WebMIDI + WebGL. Bez bibliotek, bez sampli zewnętrznych.

Start: otwórz `/studio7/` → **▶ GRAJ** (preset HMTechni Minimal, 125 BPM). Spacja = play/stop, 1-8 = pady, Z…M = Jupiter.

## Pliki
- `index.html`, `studio7.css`, `manifest.webmanifest`, `sw.js` (offline, scope /studio7/)
- `js/app.js` UI · `js/engine.js` audio/sekwencer/32 decki · `js/midi.js` WebMIDI + Circuit Rhythm · `js/jupiter.js` Jupiter x7
- `js/gen7.js` 7 generatorów · `js/voices.js` syntetyczne one-shoty · `js/gfx.js` 7 trybów WebGL · `js/presets.js` · `js/params.js`

## Mapa MIDI — Novation Circuit Rhythm (auto przy nazwie „Circuit Rhythm”, działa też z każdym wejściem)
Kanał 1-8 = tor 1-8 (1 Kick, 2 Hats, 3 Perc, 4 Bass, 5 Dub Stab, 6 Pad, 7 Noise FX, 8 Jupiter x7). Kanały 9-16 = Jupiter.

| CC | Parametr toru | Zakres |
|----|---------------|--------|
| 21 | Tune | ±12 półtonów (64 = 0) |
| 22 | Start | 0-90% sampla |
| 23 | Length | 3-100% |
| 24 | Slope | <64 krótsze wybrzmienie, >64 miękki atak |
| 25 | Distortion | 0-100% |
| 26 | HPF | 20 Hz-8 kHz |
| 27 | LPF | 150 Hz-20 kHz |
| 28 | Resonance | Q 0.5-17.5 |
| 29 | Mikser: poziom toru | 0-127 |
| 30 | Mikser: pan | 64 = środek |
| 31 | Mikser: wysyłka reverb | 0-127 |
| 32 | Mikser: wysyłka dub delay | 0-127 |

CC29-32 = mikser **per tor** (wg SuperStudio_DJ7_config.json z Dysku: level/pan/reverb/delay). Inne CC → MIDI Learn (przycisk 🎯, klik suwak, rusz gałkę).
Zegar: MIDI IN (Start/Stop/Continue + BPM z 24 PPQN), MIDI OUT (F8/FA/FC do wybranego wyjścia, domyślnie Circuit Rhythm).

## Uczciwie
- Jupiter x7 = własna synteza inspirowana Jupiterem, nie emulacja Rolanda.
- „7 core” = 7 trybów/generatorów, nie rdzenie CPU/GPU. „AI SI” = generatywne wzory z seedem, nie model AI.
- WebMIDI: Chrome/Edge (PC/Mac/Android). iPhone Safari — brak WebMIDI (studio gra bez MIDI).
- Testy headless (49/49): mapowanie MIDI symulowanymi wiadomościami i mockiem urządzenia. Nie testowano z prawdziwym Circuit Rhythm.

## Kosmos · Hybrid Magic (2026-11-25)
Oryginalny generator WebAudio (`/js/kosmos-sounds.js`): dźwięki przestrzeni + paczka **Launch** (countdown, zapłon, ryk, separacja, huk, wiatr marsjański, radio) — wszystko syntezowane, bez YouTube i bez plików SpaceX (ich media nie są domeną publiczną). Hybrid Magic to silnik regułowy (nie model AI): AUTO, energia, styl, ewolucja co N taktów, zsynchronizowane z BPM studia.
