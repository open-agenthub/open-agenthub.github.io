# Walkthrough proof (#104)

Scripts behind the images and screenshots of the "First steps at a glance" page
(`docs-src/walkthrough.md`, theme component in `docs-src/.vitepress/theme/`).

- `capture.mjs` — takes every picture of `/walkthrough` (light and dark) and `/first-agent` in one run
  from the release's frontend, already cropped. Its header has the command. The hub's answers are a
  stand-in without any account; the screens are the release's frontend code. It stops when the page
  shows a warning.
- `screens.mjs` — renders the built page in Chromium (CDP) at 1440 and 390 px, light and dark,
  and checks the enlarge dialog (opens on click, Escape closes it, focus returns to the image).

Generated screenshots and results are not committed; they go to the PR body and session Files.
