# Walkthrough proof (#104)

Scripts behind the images and screenshots of the "First steps at a glance" page
(`docs-src/walkthrough.md`, theme component in `docs-src/.vitepress/theme/`).

- `crop.mjs` — crops the 1440×900 app captures (onboarding screenshot set for 1.36.0) to the
  guide's content column and writes palette PNGs to `docs-src/public/img/walkthrough/`.
  Needs `sharp` installed in a scratch directory: `npm i sharp` there, copy the script next to it,
  `node crop.mjs SHOTS_1_36_DIR OLDER_SHOTS_DIR GUIDE_SHOTS_DIR docs-src/public/img/walkthrough`.
- `guide-fixture.cjs` + `guide-shots.mjs` — re-capture guide screens of a released frontend
  (`git worktree add --detach … vX.Y.Z`, `npm ci` and `npx vite --host 0.0.0.0` in its
  `frontend/`, the fixture on :8080) in the session browser without an open glossary card; the
  1.36.0 capture set opens one on purpose on Connect, Answer from anywhere and the team screen.
  The fixture is a stand-in API: it only decides badges (stored Claude API key, no Codex login,
  no chat apps); the screens themselves are the release's frontend code.
- `screens.mjs` — renders the built page in Chromium (CDP) at 1440 and 390 px, light and dark,
  and checks the enlarge dialog (opens on click, Escape closes it, focus returns to the image).

Generated screenshots and results are not committed; they go to the PR body and session Files.
