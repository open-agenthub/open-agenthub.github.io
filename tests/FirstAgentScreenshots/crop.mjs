import sharp from 'sharp';
const [src, out] = process.argv.slice(2, 4);
const jobs = [
  ['003-light-1440-goal.png', 'choose-a-goal.png', 350],
  ['021-light-1440-assistant-1-connect-your-ai-account.png', 'connect-your-ai-account.png', 460],
  ['005-light-1440-build-2-connect-where-your-code-lives.png', 'connect-your-code.png', 280],
  ['016-light-1440-browser-3-what-an-agent-can-do-in-the-browser.png', 'browser-can-do.png', 245],
  ['023-light-1440-assistant-2-demo-confirm.png', 'demo-confirm.png', 490],
  ['027-light-1440-assistant-2-home-needs-you.png', 'needs-you.png', 540, 1440],
  ['031-light-1440-assistant-3-answer-from-anywhere.png', 'answer-from-anywhere.png', 245],
  ['017-light-1440-browser-4-make-it-regular.png', 'make-it-regular.png', 360],
  ['033-light-1440-assistant-5-your-first-real-task.png', 'first-task.png', 300],
  ['034-light-1440-assistant-6-later-a-team-of-agents.png', 'team-small.png', 520],
  ['035-light-1440-assistant-6-large-team.png', 'team-large.png', 268, 1200, 556],
];
for (const [f, o, h, w, t] of jobs) {
  const info = await sharp(`${src}/${f}`).extract({ left: 248, top: t || 0, width: (w || 1210) - 248, height: h })
    .png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(`${out}/${o}`);
  console.log(o, info.width, info.height, info.size);
}
