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

The four illustrated views in `src/art/` cover the sideline, diamond, pitches, and overhead plate details. Each provides a static SVG backdrop and a function of play ID, normalized time and explanation mode. The sideline uses the shared player parts in `players.js` and joint, stride and ball flight functions in `motion.js`. Each clip is deterministic so instructors can step backward and forward. `scene.js` selects the view and shares situation labels, replay timing and framing between practice and SVG downloads.

## Verify and publish

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The workflow builds and tests PRs. Pushes to main, including merges, deploy the verified dist directory to GitHub Pages. Select **GitHub Actions** as the [Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Only the deployment job has Pages write permission.
