# Safe

Practice umpire calls for Little League Baseball Majors regular-season games. This independent training aid has 54 animated plays across 18 topics. Each topic has three variations. The rulings link to Little League guidance. Check local rules for other divisions and tournaments.

Choose a round or topic from **All topics**. Each round has 18 plays, with a new situation on every turn through the six topics.

| Round | Lessons |
| --- | --- |
| 1 · Fundamentals | Plays at first, tags at second, fair or foul, catches, uncaught third strikes, infield flies |
| 2 · Game situations | Tagging up, force plays, scoring runs, strike zone, hit by pitch, two-strike contact |
| 3 · At home plate | Batted balls off the plate, tags at home, batter’s box, missed-plate appeals, securing strike three, catcher’s interference |

The force play examples and the force exception for scoring use the official Spanish edition of the Little League Baseball rulebook. All lesson text is in English.

## Run locally

Use Node 26 with npm.

```sh
npm ci
npm run dev
```

Run `npm run build` for GitHub Pages. After the build, open the project’s `index.html` directly, copy `dist/safe.html` for offline use, or run `npm run preview` for the production site. The app needs no backend, account or remote assets. Saved calls, attempts, bookmarks and preferences use local storage. Browsers may restrict storage for local files or private sessions. In that case the app keeps progress in memory for the visit.

## Teach a play

Pick a variation from the play library. Use the scrubber, expanded view and quarter-speed playback to isolate the decision. Each answer replays the scene with highlights. Reduced-motion mode starts on the deciding frame. Use **Save SVG** after a call to download a self-contained, looping illustration with the ruling. Open it in a browser or embed it as an image. Some slide apps only display a still frame.

The question bank in `src/plays.js` groups the original plays with the three `*-lessons.js` modules. Keep IDs stable because saved responses refer to them. Browsers with a complete original session resume at the first new round. Individual topic sessions keep their place.

## 3D plays

The default view uses Three.js and WebGL 2. Turn on **Use illustrated diagrams** in practice settings to use the lighter SVG view. Playback switches to diagrams if the browser cannot create a context, loses it, or cannot decode the field textures. The library thumbnails and downloadable clips use the original illustrated views in `src/art/` for portability.

The 3D player and equipment meshes are built from custom geometry, with procedural body poses and two-bone inverse kinematics. The photoreal field backdrops and infield surface are original AI-generated textures embedded in the build. Players remain modeled game characters. The animation uses authored timing, without motion capture.

- `src/three/world.js` builds the scene, camera, lighting and replay marks. Each play can be sampled directly with `frame(normalizedTime, explained)`. Release its meshes with `dispose()` when changing plays.
- `athlete.js`, `uniform.js`, `face.js` and `equipment.js` build a reusable rig. All distances are in meters. Positive Y is up, positive Z is the player’s neutral forward direction. Poses use right and left joint targets in that order.
- `sidelines.js`, `pitches.js`, `diamond.js` and `overhead.js` set the poses and camera for each play. The replay clock slows approaching contact. Positions depend on elapsed time, so seeking and changing playback speed preserve the call.
- `physics.js` integrates gravity, quadratic drag and a spin-dependent lift term at steps no longer than 1/240 second. The launch velocity is solved against the scripted reception point and arrival time. Short free falls, ground rebounds, transfers and slides have separate phases. Contact times, coefficients, and catch outcomes are teaching assumptions. This is not a calibrated measurement system.

The diamond uses the [Little League field dimensions](https://www.littleleague.org/league-officials/field-specifications/). Flight modeling draws on [Nathan’s simplified drag model](https://baseball.physics.illinois.edu/DragTPTMay2014.pdf).

## Inspect the players outside the browser

Run `npm run render:rig` to draw nine sample poses and grip details to `test-results/rig.png`. The Node script rasterizes the game's posed Three.js triangles on the CPU. It isolates a player under neutral lighting so you can see the joints and equipment without a backdrop or replay graphics. It needs no graphics driver, browser or network after installation.

To compare the same grip from two angles and examine the catcher’s transfer, run

```sh
npm run render:rig -- test-results/grips.png tip-1:batter:.53:0:bat tip-1:batter:.53:-90:bat drop-2:catcher:.823:0:right
```

Each view uses `play:role:time:yaw:focus:tilt`. Time is the normalized scene time passed to `frame` before playback retiming. Angles are in degrees. Focus defaults to `body` and also accepts `bat`, `left`, `right` or `mitt`. The optional `SIZE` and `COLS` environment variables set the panel width in pixels and the number of columns.

The rig keeps bone lengths fixed. The pelvis moves to accommodate foot placement, the shoulder follows an extended arm, and the elbow skin and jersey deform as the joints turn. The hands use separate grip and relaxed shapes. Test new poses with `npm test` to check for unreachable targets, then inspect the release and the frames on either side.

## Verify and publish

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The workflow builds and tests PRs. Pushes to main, including merges, deploy the verified dist directory to GitHub Pages. Select **GitHub Actions** as the [Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Only the deployment job has Pages write permission.
