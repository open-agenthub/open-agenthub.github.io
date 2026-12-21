// Crops the getting-started screenshots (1440x900 captures of the app) to the guide's content
// column and writes them as palette PNGs into docs-src/public/img/walkthrough/.
// The app sidebar and empty space are cut away because the walkthrough shows each image at
// roughly half its width; a full 1440 frame would shrink the guide's text to an unreadable size.
// Usage: node crop.mjs SHOTS_1_36_DIR OLDER_SHOTS_DIR GUIDE_SHOTS_DIR OUT_DIR   (sharp from a scratch dir)
// GUIDE_SHOTS_DIR holds guide-shots.mjs output: the 1.36 set has a glossary card open on those screens.
import sharp from 'sharp';
import path from 'node:path';

const [shots, older, guide, out] = process.argv.slice(2);
// [output name, source dir, light file, dark file or null, left, top, right, bottom]
const jobs = [
  ['choose-a-goal', shots, '011-light-1440-goal-top.png', '062-dark-1440-goal-top.png', 256, 72, 1210, 660],
  ['connect-your-ai-account', guide, 'connect-your-ai-account-light-1440.png', 'connect-your-ai-account-dark-1440.png', 256, 72, 1220, 450],
  ['demo-confirm', older, '023-light-1440-assistant-2-demo-confirm.png', null, 256, 72, 1080, 490],
  ['needs-you', older, '027-light-1440-assistant-2-home-needs-you.png', null, 248, 0, 1440, 530],
  ['first-task', shots, '023-light-1440-assistant-example-row.png', '074-dark-1440-assistant-example-row.png', 256, 72, 1240, 440],
  ['ready-made-task', shots, '004-light-1440-template-weekday-note.png', null, 256, 140, 1210, 890],
  ['make-it-regular', shots, '022-light-1440-schedule-answer.png', '073-dark-1440-schedule-answer.png', 256, 72, 1250, 640],
  ['answer-from-anywhere', guide, 'answer-from-anywhere-light-1440.png', 'answer-from-anywhere-dark-1440.png', 256, 72, 1200, 250],
  ['team', guide, 'team-light-1440.png', 'team-dark-1440.png', 256, 72, 1200, 600],
];

for (const [name, dir, light, dark, l, t, r, b] of jobs) {
  for (const [file, suffix] of [[light, ''], [dark, '-dark']]) {
    if (!file) continue;
    const dest = path.join(out, `${name}${suffix}.png`);
    await sharp(path.join(dir, file))
      .extract({ left: l, top: t, width: r - l, height: b - t })
      .png({ palette: true, colours: 96, compressionLevel: 9, effort: 10 })
      .toFile(dest);
    const meta = await sharp(dest).metadata();
    console.log(dest, meta.width, meta.height, meta.size);
  }
}
