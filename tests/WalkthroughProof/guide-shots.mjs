// Captures guide screens of a released frontend (run with guide-fixture.cjs + `npx vite --host
// 0.0.0.0` in that release's frontend/) in the session browser, with no glossary card open.
// The 1.36.0 capture set opened a glossary card on purpose on these screens to test it; on a
// docs page that card covers the very text the step explains.
//   CDP_URL=<browser_start cdpEndpoint> node guide-shots.mjs http://<pod-ip>:5173 OUT_DIR
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [appUrl, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.connectOverCDP(process.env.CDP_URL);
const context = browser.contexts()[0];
const page = context.pages()[0];
for (const other of context.pages()) if (other !== page) await other.close();
await page.bringToFront();
const cdp = await context.newCDPSession(page);
await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await cdp.send('Emulation.setTimezoneOverride', { timezoneId: 'Europe/Berlin' });

const wanted = {
  'Connect your AI account': 'connect-your-ai-account',
  'Answer from anywhere': 'answer-from-anywhere',
  'Later: a team of agents': 'team'
};
let failed = 0;

for (const theme of ['light', 'dark']) {
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }] });
  await page.goto(appUrl + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => fetch('/api/me/onboarding', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: 'null' }));
  await page.goto(appUrl + '/getting-started', { waitUntil: 'networkidle' });
  // Chrome of this stand-in setup, outside the guide: the dev-mode warning (a real instance with
  // sign-in has none) and refresh toasts (the stand-in serves no event WebSocket).
  await page.addStyleTag({ content: '[data-insecure-dev-banner],[data-toast-host]{display:none!important}' });
  await page.click('[data-guide-path="assistant"]');
  for (let i = 0; i < 8; i++) {
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400);
    const heading = (await page.textContent('#guide-heading'))?.trim();
    if (wanted[heading]) {
      await page.mouse.move(1430, 890);
      await page.evaluate(() => document.activeElement?.blur());
      await page.waitForTimeout(300);
      const state = await page.evaluate(() => ({
        pops: [...document.querySelectorAll('[data-glossary-pop]')].filter((e) => e.offsetParent !== null).length,
        dark: getComputedStyle(document.body).backgroundColor
      }));
      const file = path.join(out, `${wanted[heading]}-${theme}-1440.png`);
      await page.screenshot({ path: file });
      const ok = state.pops === 0;
      if (!ok) failed++;
      console.log(`${ok ? 'PASS' : 'FAIL'} ${theme} "${heading}": open glossary cards ${state.pops}, body ${state.dark} → ${file}`);
    }
    if (heading === 'Later: a team of agents') break;
    await page.click('[data-guide-next]');
  }
}
await cdp.detach();
console.log(failed ? `${failed} FAILED` : 'ALL PASS');
process.exit(failed ? 1 : 0);
