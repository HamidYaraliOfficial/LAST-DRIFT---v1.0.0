# Last Drift - The Last Sailor (آخرین دریانورد)

Offline raft-survival, crafting and exploration game for Android. Created by **Hamid Yarali** (حمید یارعلی).
Package `com.hamidyarali.lastdrift` · version 1.0.0 · Android 7.0+ · landscape · Persian (RTL) + English.

> Original game: all art, sound and levels are generated in code. No third-party game assets are used.

## Gameplay
You wake up on a 3x3 wooden raft in an endless ocean. Hook floating resources, craft tools, grow the raft on a grid (up to 21x21),
purify water, fish and cook, land on islands, fight off sharks, survive storms and repair a radio to send a distress signal.

## Features
Grid raft construction with green/red preview, repair and salvage · hook casting and reeling · 36-slot backpack + 6 quick slots + storage boxes ·
40 recipes in 10 categories · health/hunger/thirst/stamina · rain collector, purifier, auto water system · grill and cooking station · planter ·
fishing (rod/net/advanced) with 6 fish types · 7 island types with trees, ore, chests and wildlife · shark AI (6 states) · weather (5 types) and day/night ·
sail/anchor/steering/motor/fuel/nav table + map · solar and wind power · radio story: 6 chapters, 39 missions, 30 levels, 13-step tutorial ·
3 save slots + autosave + corrupted-save recovery · synthesized music/SFX/ambience with 3 volume sliders · Low/Medium/High graphics.

## Technology
HTML5 canvas game (vanilla JS) bundled with esbuild (IIFE, ES2018, target chrome61) inside a tiny Android WebView shell.
Content is served from `assets/www` through `https://appassets.androidplatform.net/` (secure context, no network, no permissions).
`boot.js` (ES5) polyfills newer APIs and shows an on-screen diagnostics page if the game fails to start on an old WebView.
Supported WebView target: Chrome/Android System WebView 64+.

## Build
Requirements: Node 18+ (22 tested), JDK 11+ (21 tested).
```bash
npm ci
npm test                      # build + 4 automated suites (Playwright/Chromium)
node scripts/make-keystore.mjs   # once: creates ../Keystore (release key). KEEP IT SAFE.
npm run build:apk             # -> ../APK/lastdrift-<version>-release.apk (signed, v2+v3, zipaligned)
```
Option A (offline, no Android SDK): `scripts/build-apk.mjs` - packs the web payload into the decoded WebView shell (`android/apktool-template`) with
apktool 2.11.1 and signs with uber-apk-signer 1.3.0 (both downloaded from GitHub Releases and **SHA-256 pinned**).
Option B (GitHub Actions): `.github/workflows/android.yml` (Java 17, Gradle 8.9, AGP 8.7.3) - needs secrets `ANDROID_KEYSTORE_BASE64`,
`ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. **Written but not executed.**
Option C (Android Studio): open `android/gradle-project`. Same shell in Java; refuses release builds without a release key. **Written but not executed; no gradlew wrapper included.**

## Controls
Floating joystick (left half) · Hook button then tap a floating object (or just tap it) · Use/Interact · Fish · Attack (shark) ·
top-right: Backpack, Crafting, Build, Missions, Map, Pause · bottom: 6 quick slots. Keyboard (testing): WASD/arrows, Space/E, F, H, Q, Shift.
Back button: closes panels, opens the pause menu, exits only from the main menu.

## Save system
Local storage, versioned format (v1), validated on load. Each save keeps a `.bak` of the previous save; a damaged save falls back to it.
Autosave every 20 s and after crafting, building, missions, landing and when the app goes to the background.

## Offline / privacy
No permissions, no INTERNET, no ads, no analytics. Tests verify that no external request is made.

## Project structure
```
src/        game (game.js systems, render.js, gfx.js procedural art, ui.js, audio.js, data.js balance/items/recipes, i18n.js strings)
public/     index.html, style.css, boot.js (ES5), fonts (Vazirmatn, OFL), logo
scripts/    build-web, css-compat, build-apk, download-tools, make-keystore
tools/      make-icons, make-screens
tests/      gameplay, ui-flow, ui-stations, bot (+ harness)
android/    apktool-template (WebView shell as smali + res) and gradle-project (same shell in Java)
```
## Credits & license
Code: MIT (see LICENSE). Font: Vazirmatn - SIL Open Font License 1.1 (`public/fonts/OFL-Vazirmatn.txt`). Tools: apktool (Apache-2.0), uber-apk-signer (MIT).
