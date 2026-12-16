# Safe

Practice umpire calls for Little League Baseball Majors regular-season games. This independent training aid has 18 animated plays across six topics. Each topic has three variations. The rulings link to Little League guidance. Check local rules for other divisions and tournaments.

## Run locally

Use Node 26 with npm.

```sh
npm ci
npm run dev
```

Run `npm run build` for GitHub Pages. After the build, open the project’s `index.html` directly, copy `dist/safe.html` for offline use, or run `npm run preview` for the production site. The app needs no backend, account or remote assets. Saved calls, attempts, bookmarks and preferences use local storage. Browsers may restrict storage for local files or private sessions. In that case the app keeps progress in memory for the visit.

## Teach a play

Pick a variation from the play library. Use the scrubber, expanded view and quarter-speed playback to isolate the decision. Each answer replays the scene with highlights. Reduced-motion mode starts on the deciding frame. Use **Save SVG** after a call to download a self-contained, looping illustration with the ruling. Open it in a browser or embed it as an image. Some slide apps only display a still frame.

The question bank lives in `src/plays.js`. Keep IDs stable because saved responses refer to them. Each ID selects a pose sequence in `src/art/sideline.js` or `src/art/diamond.js`. Both use the shared player artwork in `src/art/players.js`. Scene functions take a normalized time and an explanation flag and return SVG fragments. `src/art/scene.js` controls playback timing and camera framing.

## Verify and publish

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The workflow builds and tests PRs. Pushes to main, including merges, deploy the verified dist directory to GitHub Pages. Select **GitHub Actions** as the [Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Only the deployment job has Pages write permission.
