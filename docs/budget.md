# Render budget per frame

Proposed targets, not measurements. They count everything drawn in one frame, including the
river reflection and the shadow pass (`renderer.info`). To be corrected after a real phone test.

| Tier | Triangles | Draw calls | Pixel ratio | Reflection | Shadow map |
|---|---|---|---|---|---|
| Low | 150,000 | 50 | 1.0 | sky only | none |
| Medium | 450,000 | 110 | up to 1.5 | half size | 1024 |
| High | 1,200,000 | 160 | up to 2.0 | full size | 2048 |

Approved by the assistant under the owner's standing permission for local, reversible choices.

## Measured with the character, 25 December 2026 (step 6)

`node tests/tour.mjs <tier>`: one round of the eight places, a frame every 5 s of walking and twelve directions at each stop.
Same PC and size as below. Draw calls fell because the ground is now sent in long runs and unseen parts are left out.

| Tier | Most triangles | Most draw calls |
|---|---|---|
| Low | 144,926 | 22 |
| Medium | 432,730 | 41 |
| High | 925,730 | 41 |

## Measured before the character, 25 December 2026 (pass-06)

`renderer.info` on the owner's PC (RTX 3060 Ti, Edge, 1280x720), highest of the six stills and eight place stills.
No phone has been tested, and no frame rate is claimed. See `proof/wip/` logs for each frame.

| Tier | Most triangles | Most draw calls |
|---|---|---|
| Low | 136,946 | 50 |
| Medium | 438,412 | 106 |
| High (six stills only) | 869,580 | 106 |
