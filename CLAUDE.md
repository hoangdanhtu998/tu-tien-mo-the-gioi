# Project guide: open-world cultivation game (browser)

Decisions and open questions: `DECISIONS.md`. Talk to the owner in Vietnamese.

## Rules
- Engine: Three.js **0.187.0 pinned exactly**, Vite, plain JavaScript with ES modules.
- Target: mobile browsers (Chrome, Safari). The weakest phone sets the budget.
  Three quality tiers: Low, Medium, High.
- Everything visible or audible is made by code. No downloaded models, textures,
  images, sounds or fonts.
- Every moving thing reads one time value `t`. Same `t` gives the same picture (GPU rounding of up to 2/255 on under 0.1% of pixels is allowed, see `tests/run.mjs`).
  No `Date.now()`, no timers, no unseeded `Math.random()`.
- Adult characters. No close-ups of human faces.
- Never state a number (fps, size, time) you did not measure. Label how it was measured.
- Continue visual and functional refinement until the requested gates pass or a concrete blocker is documented. Keep the baseline, strongest candidate, before/after evidence, and a clear change log; there is no fixed round cap.
- Change nothing outside this folder. No network calls, no accounts, no servers.
- Ask the owner before adding anything online.

## House rules for anything visual
- Stills first: one finished frame per shot before anything new moves.
- Every timing lives in one file: `src/timing.js`.
- Look at your own frames before showing them. If it looks like plastic or a template, redo it.
- The owner writes headlines. Missing text is `[TEXT]`.
- Skill and spell effects are made with TsubuNova, not by hand.
- Small, fast previews while working. Full quality only at the end.

## How time works
- `src/render/clock.js` is the only file that touches the browser's frame clock
  (the `requestAnimationFrame` timestamp). Everything else receives `t` in seconds.
- `?t=<seconds>` draws exactly one frame and stops.

## Commands
- `npm run dev`, `npm run build`, `npm run preview`
- `npm test`: six stills into `proof/<pass>/` plus the determinism test
- `node tests/places.mjs [tier]`: every spot of every place can be stood on and reached on foot
- `node tests/feet.mjs`: the drawn ground matches the ground used for walking, on all tiers
- `node tests/place-stills.mjs [out] [query]`: one still per place (`?place=<id>` in the browser)
- `npm run phone`: builds, then serves the build to phones on the same Wi-Fi (the owner runs it; method in `docs/perf.md`)
- `node tests/travel.mjs [tier]`: all 56 journeys between the eight places and every seat, without a browser
- `node tests/follow.mjs [tier] [open]`: camera stays out of walls and ground; with `open` it must fail
- `node tests/play.mjs <desktop|touch>`: real keys, mouse and touches on the running game
- `node tests/tour.mjs [tier]`: walks the round of eight places in the browser and checks the render budget
- `node tests/replay.mjs [tier]`: the same walk twice gives the same picture
- `node tests/who.mjs <out> "<name>@who=<place>/<spot>&pose=stand|walk|run|seat&ph=0.1&yaw=1.5&reach=4"`: character stills
- `node tests/load.mjs <tier> <place> <degrees>`: what one view draws
- `python tests/same.py <dirA> <dirB>`: pixel comparison of two folders of stills
- `node tests/probe.mjs <t> <x> <y>`: which layer paints a pixel

## Character
- For any new or rebuilt person/creature, follow `docs/rules/05-nhan-vat-quai-qa.md`: stage from silhouette and clay through Blender, body-plan rig, motion, GLB reimport, and a Three.js gameplay preview. Do not force the human 17-bone rig onto a creature.
- Concept art can guide a design only when the owner authorizes it. It is not a shippable asset; preserve the project's code/Blender asset rule and licensing decisions.
- Report internal visual scores only with evidence per category. A score above 90 is a goal, not proof of AAA quality or device performance.
- Opening the page starts the walk. `?tour` shows the scenic camera path, `?t=` one scenic frame, `?place=` one place.
- `src/player/bones.js` the 17 bones (same table in `art/people/kit.py`); `person.js` one person from `public/people/<id>.*` (one draw); `soft.js` cloth and hair as points (fixed steps, no clock); `face.js` moods, blinking, speech; `face-store.js` faces kept in this browser. `gait.js` poses as pure functions, `mover.js` fixed ticks of 1/60 s
  (movement, sitting, following a route), `route.js` finds the way along the lanes, `follow.js` camera, `input.js` keys and touch, `player.js` ties them.
- `mover.js`, `route.js` and `gait.js` need no browser: the bot of step 8 drives `makeMover(...).go(spot)` and `tick(null)`.
- Speeds and camera easing are in `src/timing.js` (`GAIT`, `FOLLOW`).
- Tier is kept in `localStorage.quality`, default Medium, `?q=` overrides it. The fps counter is shown by F or the menu and written nowhere.
- `src/render/cull.js` leaves out what is outside the view. It must not change a picture: compare with `tests/same.py`.

## Cultivation data
- `src/data/realms.draft.json` is a draft (9 realms x 9 stages). **No code may read it until the owner approves it.** Readable copy: `docs/canh-gioi-ban-nhap.html`; after a change to the data, that copy must be made again.

## Places
- `src/world/place-list.js` is the only list of places, spots (`id`, `do`, position, facing) and stairs. Names are `[TEXT]` until the owner writes them.
- `src/world/place-build.js` draws them and records floors and blocks in the same calls.
- `src/world/walk.js`: `canStand`, `canWalk`, `groundAt` (rules, same on every device), `feetAt` (where to draw the feet). `spotAt(place, spot)` gives world position and facing.

## People, faces, cloth
- Build: `sh art/people/all.sh [ids]` (Blender writes `<id>.bin` and pictures, `pack.py` makes WebP). `build.py -- <id> 1024 <folder> show` gives Blender stills only. Never edit `public/people` by hand.
- The head has material 5: no eyes or mouth in the shared picture. They live in `<id>-face.webp`, a square seen from straight ahead (centre height 1.622 m, half size 0.100 m, bind pose before the head is enlarged). The shader bends that picture for moods, so a drawn face and a pasted photograph move alike. It needs to know where eyes, brows and mouth are: `wear({ texture, skin, eye, low, mouth })`.
- Workshop page: `nhan-vat.html` -> `src/studio/`. `warp.js` is pure maths. Pictures never leave the machine: no upload, no analytics, no face-finding model without the owner's yes. Test only with made-up faces, never a real person's photograph.
- Heaviest person allowed at Medium: 13,100 triangles full, 4,300 lite (cave, looking 60 degrees, is the tightest view).
- Tests: `node tests/soft.mjs` (cloth in numbers), `node tests/paste.mjs <picture>` (whole pasting flow with a mouse), `node tests/studio.mjs <out> <name@query>...` (stills), `node tests/strip.mjs <id> <pose> <from> <gap> <count>` (frames in a row), `node tests/tour.mjs <tier> <id>` (budget).
