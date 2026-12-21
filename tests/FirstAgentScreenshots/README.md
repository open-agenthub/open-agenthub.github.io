# Screenshots for "Your first agent, step by step"

The images in `docs-src/public/img/start/` are crops of the in-app getting-started guide,
recorded on the real backend rig of open-agenthub/open-agenthub#697 (light theme, 1440×900,
synthetic user, demo sessions in "Starting"). `crop.mjs` cuts away the app sidebar and the empty
space below each screen, so the text stays readable at the docs column width (about 690 px).

To redo them after the guide changes, take new 1440×900 light screenshots with the same file
names and run:

```bash
npm i sharp@0.33.5          # in a scratch directory, not in this repository
node crop.mjs <dir-with-screenshots> <repo>/docs-src/public/img/start
```

Then rebuild (`cd docs-src && npm run build`) and run `node scripts/check-docs-links.mjs`, which
fails on a missing image.
