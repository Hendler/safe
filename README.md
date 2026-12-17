# Safe

Practice umpire calls for Little League Baseball Majors regular-season games. This independent training aid has 180 animated plays across 60 topics. Each topic has three variations. The rulings link to Little League guidance. Check local rules for other divisions and tournaments.

Choose a round or topic from **All topics**. Each round has 18 plays, with a new situation on every turn through the six topics.

Open **Play library → Courses** to see all ten rounds and your scorecard progress. Expand one round or use **Expand all** to browse all 60 topics. Tap a topic to practice it, a number to open a particular variation, or the round button to pick up at the first unanswered play. Browsing courses keeps your existing calls.

| Round | Lessons |
| --- | --- |
| 1 · Fundamentals | Plays at first, tags at second, fair or foul, catches, uncaught third strikes, infield flies |
| 2 · Game situations | Tagging up, force plays, scoring runs, strike zone, hit by pitch, two-strike contact |
| 3 · At home plate | Batted balls off the plate, tags at home, batter’s box, missed-plate appeals, securing strike three, catcher’s interference |
| 4 · Interference and obstruction | Runner hit by ball, blocked plate, batter interference, running lane, umpire interference, obstruction |
| 5 · Majors rules | Early departures, headfirst slides, illegal deliveries, pitch limits, mandatory play, equipment |
| 6 · Ball status | Overthrows, wild pitches, umpire contact, detached equipment, spectators, time |
| 7 · Plate decisions | Checked swings, bunts, strike height, double contact, batted ball hitting batter, unusual catches |
| 8 · Baserunning | Shared bases, passing, abandonment, path deviations, missed bases, rundowns |
| 9 · Game management | Lineup order, counts, disputes, conduct, weather and injury, pregame |
| 10 · Mechanics | Plate and base positioning, angles, signals, partner communication, timing |

Several references marked ES open a specific page of the 2022 official Spanish baseball rulebook. Lessons are written in English. Check the [current rulebooks and updates](https://www.littleleague.org/playing-rules/) for the season and division in use.

## Exams and field practice

**Exams** keeps separate browser records for three activities. The 25-call assessment samples every round, allows one replay per call and gives immediate feedback. Pass with 20 correct. The 60-call final samples each topic once, includes critical safety questions and holds feedback until submission. Passing requires 54 correct, at least 5 of 6 in every round and no safety misses. Afterward, review the rulings and the annotated plays.

The six-inning game follows one decision in each half inning, with the other action summarized. The correct result updates the score regardless of the learner’s answer. The last play ties together an uncaught third strike, a force and an apparent winning run. After passing the final, completing the game and recording on-field practice with a mentor, learners can download a personalized SVG record. The name is used only in the download.

These are SAFE's own training goals. This client-only self-assessment has no proctor or identity check. Answers and results can be inspected or changed locally. See [Little League umpire training](https://www.littleleague.org/help-center/what-is-the-criteria-for-becoming-a-certified-little-league-umpire/) and [local volunteer requirements](https://www.littleleague.org/volunteer/).

## Run locally

Use Node 26 with npm.

```sh
npm ci
npm run dev
```

Run `npm run build` for GitHub Pages. After the build, open the project’s `index.html` directly, copy `dist/safe.html` for offline use, or run `npm run preview` for the production site. The app needs no backend, account or remote assets. Saved calls, attempts, bookmarks and preferences use local storage. Browsers may restrict storage for local files or private sessions. In that case the app keeps progress in memory for the visit.

## Optional Stripe support

Choose **Donate to SAFE** in the footer of any screen for a one-time $5, $10 or $20 tip or sponsorship of $50 or more. The options open in place and checkout opens in a new tab. Dismissing the invitation after a full round or course hides that invitation in this browser. The footer and **Progress → Support SAFE** remain available. No donation controls appear unless the full set of links is configured. No Stripe scripts, secret keys, webhooks or app accounts are needed on Pages.

The Hendler/safe Pages build uses only the four [reviewed checkout URLs](.github/stripe-links.json). Set the GitHub Actions repository variable `SAFE_STRIPE_LINKS` to `off` and rebuild to hide support. Clearing it restores the approved links. Pages ignores other values. Local builds and forks have no checkout by default. Deactivate retired links in Stripe to stop payments from downloaded copies.

If you need to create a new set of links, follow these steps.

1. With the [Stripe CLI](https://docs.stripe.com/stripe-cli), run `stripe login` and check the receiving account with `stripe whoami`. Run `node scripts/setup-stripe.js` for an offline preview. The helper uses the CLI’s login. Keep Stripe API keys out of this repository and GitHub Actions.
2. Run `node scripts/setup-stripe.js --test` to create or reuse sandbox links. To inspect them locally, run `SAFE_STRIPE_LINKS="$(node scripts/setup-stripe.js --test)" npm run dev -- --mode stripe-test`. Use **Progress** to check each destination, the sponsor minimum and the two optional fields. The production build rejects test links.
3. Run `node scripts/setup-stripe.js --live` to create or reuse live [Payment Links](https://docs.stripe.com/payment-links/create). Verify the recipient in Stripe and open each checkout without paying. Check that the button says **Pay**, all amounts are one-time USD amounts, quantity is fixed at one, and sponsorship starts at $50 with a $50 minimum. Disable currency conversion if it changes the displayed currency.
4. Leave optional phone, address, shipping, saved payment details and marketing collection off. On the sponsorship form, keep both fields optional and display “Please leave out children’s information.” Check existing forms too. The setup helper reuses existing links without editing their text.
5. Open a pull request to change the four public `https://buy.stripe.com/` URLs in `.github/stripe-links.json` and the approved IDs in `tests/support.test.js`. Check the tier order during review. CI verifies the IDs in both packaged pages before upload. Merging to main deploys the change.

### Sponsor credits

The $50+ checkout lets a sponsor choose a higher one-time amount. Check successful payments and their [custom fields](https://docs.stripe.com/payment-links/customize) in the Stripe Dashboard. For a paid sponsorship of at least US$50, review the optional `feature` request. Implementation is not guaranteed. When `recognition` is `contact`, confirm the desired public name by email before adding it as a string to `src/sponsors.json` and redeploying. Blank or anonymous selections stay private. Never commit payment records, email addresses, request text or billing names. This manual step keeps payment verification off the client.

Accept removal requests by reply to the confirmation email. Remove the name from `src/sponsors.json` and redeploy. Explain before publication that older downloads and public Git history may retain it. If someone submits a child's information, keep it out of public issues, delete or redact it in private notes and messages, and request redaction through Stripe Support for records you cannot edit.

## Teach a play

Pick a variation from the play library. Use the scrubber, expanded view and quarter-speed playback to isolate the decision. Each answer replays the scene with highlights. Reduced-motion mode starts on the deciding frame. Use **Save SVG** after a call to download a self-contained, looping illustration with the ruling. Open it in a browser or embed it as an image. Some slide apps only display a still frame.

The question bank in `src/plays.js` groups the original plays and three `*-lessons.js` modules with the lesson banks in `src/academy/`. Keep IDs stable because saved responses refer to them. Browsers with a complete original session resume at the first new round. Individual topic sessions keep their place.

## Photo replays

Each of the 180 plays opens with a six-second sequence of AI-generated baseball stills. The players change pose at cuts. Canvas draws the baseball along timed paths, moves the camera and adds review highlights after an answer. Scenarios reuse views of the same action. Compare the score, contact order and ball position across variations. No game footage, video generation service or account is required.

The first 54 plays contain 492 shots. Each of the other 126 plays uses three photographs followed by an animated decision diagram, with six photographs for the checked low pitch and the interrupted delivery. The 1,002 shots use 70 WebP sheets. Each original transition has two intermediate frames. The photos establish context and can be shared across variations. The written situation and diagram specify the exact sequence for the ruling. Field routes, pitch locations, contact points and event sequences are drawn by the same code in the player and exported SVGs. The web player fetches the sheets needed for the current play. The standalone file embeds all of them. A photo load failure switches to 3D or a diagram.

### Ball size and motion

The photo player renders the ball separately. Its modeled 37 mm radius corresponds to a [regulation baseball](https://static.wbsc.org/uploads/federations/279/documents/82e59137-638c-0f0f-73d7-bd0870f25534.pdf#page=13). The ball has shaded leather, a continuous seam, 108 stitch pairs and a contact shadow near the dirt. The seam rotation follows distance traveled, so scrubbing and pausing give the same result as playback.

In `src/film/motion.js`, image position and apparent radius at release and contact define a flight through a virtual camera. The 3D solver uses gravity, drag and [spin-dependent lift](https://baseball.physics.illinois.edu/trackman/spinaxis.pdf#page=1). A separate teaching clock stretches each play to six seconds. Rolls, hand transfers and uncalibrated views use timed image coordinates. The photographs are generated and the camera, flight durations and contact locations are estimated. Expect some changes in pose or framing across cuts.

### Review the stills

Open **Scenes** to start with the current practice play, or go directly to a shot using a fragment like `#scenes/first-1/3`. Pick a play or a thumbnail. **Start** and **End** show the clean images on either side of the selected shot. Drag the slider to check the ball path, or use **Save PNG** for the displayed frame. **Next shot** continues through the whole course.

Mark each shot **Pending**, **Needs work** or **Ready** and add notes. The counters let you revisit pending or flagged shots. Reviews stay in this browser, separate from practice progress. **Export review** downloads the decisions, notes, timestamps and filenames for all 180 plays as JSON. No action in this screen generates video or sends images or notes to a service.

After replacing a WebP sheet, run `node scripts/photo-versions.js` to refresh its fingerprint. Changing a photograph, shot definition or cut time returns affected reviews to Pending and keeps their notes.

### Export frames for editing

```sh
npm run export:frames
# Or export just the plays you want
npm run export:frames -- first-1 first-2 first-3
```

Open `test-results/frames/index.html` to review the shots side by side. Each pair links to full 768 × 512 PNGs with the ball in place. A full export writes 2,004 PNGs. It keeps the decision diagrams and removes the review marks. PNG metadata carries the content credit. Each run replaces the gallery and manifest for the selected plays. Copy anything you want to keep before running Playwright, which clears its results directory.

`test-results/frames/manifest.json` records each play ID, situation, cue, first and last frame paths and an ordered shot list. Each shot has a start time, end time and both frame paths. Use the exit and entry frames to inspect the contact order across cuts, especially between home and second on a time play. This command runs locally and sends nothing to an external service.

`src/film/story.js` selects the sequence for a play. The `at` value places the shot on the normalized six-second clock. The `cell` index counts from zero across each row of a photo sheet. A ball key is `[shotTime, x, y, radius]` in the 768 × 512 frame. A review ring is `[x, y, radius, shotTime]`. The player and the exporter share the drawing code in `src/film/render.js`. The `mid-*.js` modules supply two intermediate shots per cut. Unless a shot specifies a new track for a different angle, `timeline.js` keeps its ball, zoom and highlights on the original shot clock.

## 3D plays

For rounds 1–3, choose **Practice settings → 3D motion** for continuous movement with Three.js and WebGL 2. **Diagram** selects the lightweight SVG view. Playback switches to diagrams if WebGL cannot create a context, loses it or cannot decode the field textures. Downloadable teaching clips always use the illustrations in `src/art/`.

Rounds 4–10 use their photo sequences when 3D is selected, and fall back directly to the matching diagram if a sheet fails.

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

The workflow builds and tests PRs. Pushes to main, including merges, deploy the verified dist directory to GitHub Pages. Select **GitHub Actions** as the [Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Only the deployment job has Pages write permission. After deployment, a mobile Chrome check visits the public URL, verifies the revision and exercises an answer, replay and scene preview.


## Licenses

The software uses [GNU AGPL version 3 only](LICENSE). The original educational content, visual assets and [terms of use](TERMS.md) are offered under [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/), to the extent the contributors hold rights. Share unchanged materials noncommercially with credit. These content conditions do not apply to code. The app is free to use and supplied without warranty. Third-party works retain their own licenses. Little League names and linked publications belong to their owners.

The build includes both license notices. On GitHub Actions, the footer source link is pinned to the built revision. If you deploy a modification, publish its complete corresponding source and update the source link in `src/terms.js`.
