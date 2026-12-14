# Test report — Last Drift 1.0.0 (2026-12-10)

Environment: headless Chromium 1243 (Playwright) on Linux, serving the built `dist/www` from the virtual origin `https://appassets.androidplatform.net/`
(the same origin the Android shell uses), phone user-agent, touch enabled, viewports 851x393 / 640x360 / 800x450 / 960x360 (+2x DPR for screenshots).

## Summary
| Suite | Result |
|---|---|
| gameplay.mjs (systems) | 69/69 passed |
| ui-flow.mjs (layout, input, compat, errors) | 40/40 passed |
| ui-stations.mjs (every station + menus, real clicks) | 30/30 passed |
| bot.mjs (tutorial path playthrough) | BOT PASS: tutorial path completed in 124 game-seconds |
| APK | built, signed (v2+v3 verified, zipalign verified, v1 META-INF files present), Owner CN=Hamid Yarali, not debuggable, no permissions, minSdk 24 / targetSdk 34, versionCode 10000 |

## What was implemented
All 44 systems from the brief exist in some working form (see README). Notable limits: no player sprite-sheet animations for every state (procedural poses are used),
no second raft level, "Large Ocean Fish"/fish tiers are table-based, audio is synthesized (no recorded files).

## What was NOT tested (honest)
- **Not installed or run on a real Android phone or emulator.** The APK was built and structurally inspected (apktool decode, dex parsed with androguard, signature verifier) only.
- The hand-written smali shell was never executed by ART; a mistake there would only show on a device.
- Real WebView 64–90 behaviour was **simulated** (modern APIs deleted before boot.js + CSS compat transform), not run on an old engine.
- No FPS/battery/memory measurements on devices. No audio listening test. No touch-gesture test on a real touchscreen (pointer events were driven with mouse/pointer input).
- Gradle project and GitHub workflow were written but not executed. Cafe Bazaar acceptance cannot be tested here.

## Gameplay / systems tests
- PASS — inventory :: starts with hook+2 wood+1 plastic
- PASS — inventory :: stacking merges up to stack size
- PASS — inventory :: removeItem fails without enough
- PASS — inventory :: full inventory returns leftover
- PASS — inventory :: no duplication when removing across stacks
- PASS — crafting :: hammer craft refused without resources
- PASS — crafting :: insufficient resources detected
- PASS — crafting :: craft deducts exact ingredients
- PASS — crafting :: craft output arrives after duration
- PASS — crafting :: locked recipe is refused (level gate)
- PASS — crafting :: table-only recipe needs table
- PASS — building :: floor valid next to raft
- PASS — building :: floor invalid when disconnected
- PASS — building :: floor invalid when occupied
- PASS — building :: placing consumes item and grows raft
- PASS — building :: placement refused without hammer
- PASS — building :: object needs floor + empty cell and snaps
- PASS — building :: salvage returns the item
- PASS — building :: floor removal keeps raft connected
- PASS — building :: max raft size is 21x21
- PASS — building :: damage + repair with hammer & wood
- PASS — survival :: hunger decreases
- PASS — survival :: thirst decreases
- PASS — survival :: cooked fish restores hunger
- PASS — survival :: clean water restores thirst
- PASS — survival :: dirty water can poison
- PASS — survival :: starvation damages health
- PASS — survival :: health falls when starving
- PASS — survival :: health recovers when fed (medkit)
- PASS — hook & floating resources :: hook enters flying state
- PASS — hook & floating resources :: hook reels item to inventory
- PASS — hook & floating resources :: hook respects range
- PASS — hook & floating resources :: floating objects spawn over time
- PASS — hook & floating resources :: spawner creates floats
- PASS — water purifier & cooking :: purifier and grill placed
- PASS — water purifier & cooking :: purifier converts dirty->clean
- PASS — water purifier & cooking :: grill cooks raw fish to cooked output
- PASS — water purifier & cooking :: rain collector fills in rain
- PASS — fishing :: fishing: wait -> bite -> catch yields fish
- PASS — fishing :: missed bite makes fish escape
- PASS — shark :: shark spawns
- PASS — shark :: shark damages raft or targets it
- PASS — shark :: player can hit shark with spear
- PASS — shark :: shark retreats/leaves after being hit
- PASS — weather & time :: day/night advances
- PASS — weather & time :: night factor 1 at 23h, 0 at 12h
- PASS — weather & time :: weather changes smoothly toward target
- PASS — islands :: island spawns in the ocean flow
- PASS — islands :: first island is the small tropical template
- PASS — islands :: island generation deterministic
- PASS — islands :: 7 island types generate with content
- PASS — islands :: player lands on island
- PASS — islands :: chopping tree yields wood and counts
- PASS — islands :: mining rock yields stone
- PASS — islands :: radio-parts chest on abandoned island
- PASS — islands :: chest opens once and is remembered
- PASS — islands :: leave island returns to raft
- PASS — missions & progression :: mission 1 progresses with collection
- PASS — missions & progression :: xp levels up
- PASS — missions & progression :: level capped at 30
- PASS — missions & progression :: 40 missions defined (>=30)
- PASS — missions & progression :: mission completes and rewards
- PASS — save / load :: reload + Continue restores everything
- PASS — save / load :: purifier/grill structures restored
- PASS — save / load :: corrupted save falls back to backup
- PASS — save / load :: fully corrupted save rejected safely
- PASS — save / load :: invalid structure data rejected by validator
- PASS — runtime :: no external network requests
- PASS — runtime :: no JS errors

## UI / input / compatibility tests
- PASS — HUD no overlap/clipping fa 851x393
- PASS — no errors fa 851x393
- PASS — HUD no overlap/clipping fa 640x360
- PASS — no errors fa 640x360
- PASS — HUD no overlap/clipping fa 800x450
- PASS — no errors fa 800x450
- PASS — HUD no overlap/clipping fa 960x360
- PASS — no errors fa 960x360
- PASS — HUD no overlap/clipping en 851x393
- PASS — no errors en 851x393
- PASS — HUD no overlap/clipping en 640x360
- PASS — no errors en 640x360
- PASS — HUD no overlap/clipping en 800x450
- PASS — no errors en 800x450
- PASS — HUD no overlap/clipping en 960x360
- PASS — no errors en 960x360
- PASS — virtual joystick (pointer drag) moves player
- PASS — joystick releases to zero
- PASS — floating item present for tap test
- PASS — tap path casts hook (fly)
- PASS — plastic reeled in via real-time loop
- PASS — UI: hammer crafted via panel
- PASS — build mode shows valid (green) ghost
- PASS — UI: confirm places the floor
- PASS — build mode cancels
- PASS — inventory drag & drop moves/swaps a slot
- PASS — Back with no panel opens pause -> "game"
- PASS — Back closes pause -> "game"
- PASS — Back on main menu returns "exit"
- PASS — going to background saves progress
- PASS — no external requests / errors
- PASS — old-engine: modern APIs really removed before boot.js
- PASS — old-engine: boot.js polyfills restore APIs
- PASS — old-engine: game starts & runs
- PASS — old-engine: no errors
- PASS — boot error page shows stage, error, WebView version, WebGL2, size
- PASS — main menu has buttons fa
- PASS — dir attr fa
- PASS — main menu has buttons en
- PASS — dir attr en

## Station and menu UI tests
- PASS — all 15 structure kinds placed
- PASS — purifier panel opens
- PASS — purifier accepts dirty water
- PASS — purifier output collected
- PASS — grill panel opens
- PASS — grill queues raw fish
- PASS — grill output collected + counted as cook
- PASS — storage opens two-grid panel
- PASS — tap moves stack inventory -> box
- PASS — tap moves back box -> inventory (no duplication)
- PASS — planter: plant seed
- PASS — planter: harvest gives veg
- PASS — helm changes heading
- PASS — motor: add fuel and start -> speed up
- PASS — anchor stops drifting (speed drops)
- PASS — sail increases speed above base
- PASS — radio sends distress signal with power+antenna
- PASS — bed refuses during the day
- PASS — bed at night skips to morning & heals
- PASS — crafting table opens crafting panel
- PASS — navigation table opens map
- PASS — missions panel lists >=30 missions
- PASS — settings: switch to Persian (RTL)
- PASS — Land button appears near an island
- PASS — Land button enters island scene
- PASS — Leave button visible at the dock
- PASS — Leave returns to the raft
- PASS — load menu shows 3 slots (slot 1 used)
- PASS — delete asks confirmation then removes the save
- PASS — no JS errors / external requests

## Known problems / limitations
- Floating objects are not saved. Only portrait-free landscape layout is supported (screenOrientation = sensorLandscape).
- Playwright could not run the 12-second stall detector against a real slow device; the error-page test used a deliberate exception.
- English store name is shortened to "Last Drift" (colon avoided because of the market's no-symbol rule).
