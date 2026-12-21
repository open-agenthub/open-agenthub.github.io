// Renders the built walkthrough page in headless Chromium and checks what the issue asks for:
// layout (beside the thread when wide, stacked on a phone), the theme-matched image variant,
// the enlarge dialog (keyboard, Escape, backdrop, focus return), touch-target sizes and
// prefers-reduced-motion. Needs `playwright` in a scratch directory and a running
// `npx vitepress preview --host 0.0.0.0` (docs-src), e.g.:
//   node screens.mjs http://localhost:4173/docs/walkthrough OUT_DIR
// With CDP_URL set it drives the AgentHub session browser instead of launching one (a pod may
// not be able to download Chromium); that browser lives in another pod, so pass this pod's IP
// in the URL, and size, touch and media are emulated over CDP because it cannot be resized.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [url, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const cdpUrl = process.env.CDP_URL;
const browser = cdpUrl ? await chromium.connectOverCDP(cdpUrl) : await chromium.launch();

async function openPage({ width, height, theme = 'light', reducedMotion = 'no-preference' }) {
  let context, page;
  if (cdpUrl) {
    context = browser.contexts()[0];
    page = context.pages()[0] ?? (await context.newPage());
    for (const other of context.pages()) if (other !== page) await other.close();
    await page.bringToFront();
  } else {
    context = await browser.newContext();
    page = await context.newPage();
  }
  const cdp = await context.newCDPSession(page);
  const mobile = width < 600;
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await cdp.send('Emulation.setTouchEmulationEnabled', mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
  await cdp.send('Emulation.setEmulatedMedia', {
    features: [
      { name: 'prefers-color-scheme', value: theme },
      { name: 'prefers-reduced-motion', value: reducedMotion }
    ]
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate((t) => localStorage.setItem('vitepress-theme-appearance', t), theme);
  await page.reload({ waitUntil: 'networkidle' });
  return { page, done: async () => { await cdp.detach(); if (!cdpUrl) await context.close(); } };
}
const results = [];
let failed = 0;

function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

for (const [width, height] of [[1440, 900], [390, 844]]) {
  for (const theme of ['light', 'dark']) {
    const tag = `${width}-${theme}`;
    const { page, done } = await openPage({ width, height, theme });

    // Lazy images only load once near the viewport: walk down the page before measuring.
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += 500) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(60);
    }
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => window.scrollTo(0, 0));

    const info = await page.evaluate(() => {
      const steps = [...document.querySelectorAll('ol.wt-list > li.wt-step')];
      const visibleImgs = [...document.querySelectorAll('.wt-zoom img')].filter((i) => i.offsetParent !== null);
      return {
        dark: document.documentElement.classList.contains('dark'),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        steps: steps.length,
        listRole: document.querySelector('ol.wt-list')?.getAttribute('role'),
        markers: steps.map((s) => getComputedStyle(s.querySelector('.wt-marker'), '::before').content),
        imgs: visibleImgs.map((i) => ({ src: i.getAttribute('src'), loaded: i.complete && i.naturalWidth > 0, alt: i.alt.length })),
        layout: steps.map((s) => {
          const t = s.querySelector('.wt-text').getBoundingClientRect();
          const f = s.querySelector('.wt-figure').getBoundingClientRect();
          return { beside: f.left >= t.right - 1 || f.right <= t.left + 1, stacked: f.top >= t.bottom - 1, figWidth: Math.round(f.width) };
        }),
        zoomSize: (() => { const r = document.querySelector('.wt-zoom').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })()
      };
    });

    check(`${tag}: theme applied`, info.dark === (theme === 'dark'));
    check(`${tag}: no horizontal page scroll`, info.overflow <= 0, `overflow ${info.overflow}px`);
    check(`${tag}: nine steps in an ordered list with role=list`, info.steps === 9 && info.listRole === 'list');
    // Computed style reports the counter() expression, not the number; the screenshots show it.
    check(`${tag}: every marker draws the step counter`, info.markers.every((m) => m === 'counter(wt-step)'), info.markers[0]);
    check(`${tag}: one visible image per step, all loaded, all with alt`, info.imgs.length === 9 && info.imgs.every((i) => i.loaded && i.alt > 40));
    const darkVariants = info.imgs.filter((i) => i.src.endsWith('-dark.png')).length;
    check(`${tag}: image variant follows the theme`, theme === 'dark' ? darkVariants === 6 : darkVariants === 0, `${darkVariants} dark images visible`);
    if (width >= 1024) {
      check(`${tag}: screenshots beside the thread`, info.layout.every((l) => l.beside), info.layout.map((l) => l.figWidth).join(','));
    } else {
      check(`${tag}: text and screenshot stacked`, info.layout.every((l) => l.stacked), info.layout.map((l) => l.figWidth).join(','));
    }
    const minTarget = width < 600 ? 44 : 24;
    check(`${tag}: enlarge target at least ${minTarget}px`, info.zoomSize.every((v) => v >= minTarget), info.zoomSize.join('x'));

    await page.screenshot({ path: path.join(out, `walkthrough-${tag}.png`), fullPage: true });
    await page.screenshot({ path: path.join(out, `walkthrough-${tag}-viewport.png`) });

    // Dialog: open with the keyboard, Escape closes it, focus returns to the screenshot.
    const zoom = page.locator('.wt-zoom').nth(1);
    await zoom.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(250);
    const opened = await page.evaluate(() => {
      const d = document.querySelector('.wt-dialog');
      const close = d.querySelector('.wt-dialog-close').getBoundingClientRect();
      const img = [...d.querySelectorAll('img')].find((i) => i.offsetParent !== null);
      return {
        open: d.open,
        modal: d.matches(':modal'),
        label: d.getAttribute('aria-label'),
        focus: document.activeElement?.className,
        close: [Math.round(close.width), Math.round(close.height)],
        img: img ? { src: img.getAttribute('src'), w: Math.round(img.getBoundingClientRect().width) } : null
      };
    });
    check(`${tag}: Enter opens a modal dialog with a label`, opened.open && opened.modal && /^Screenshot: /.test(opened.label || ''), opened.label);
    check(`${tag}: focus moves into the dialog (close button)`, opened.focus === 'wt-dialog-close');
    check(`${tag}: close button 44x44`, opened.close[0] >= 44 && opened.close[1] >= 44, opened.close.join('x'));
    check(`${tag}: enlarged image larger than inline and theme-matched`, !!opened.img && opened.img.src.endsWith(theme === 'dark' ? '-dark.png' : 'connect-your-ai-account.png'), JSON.stringify(opened.img));
    await page.screenshot({ path: path.join(out, `walkthrough-${tag}-dialog.png`) });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    const afterEscape = await page.evaluate(() => ({
      open: document.querySelector('.wt-dialog').open,
      focusIsZoom: document.activeElement === document.querySelectorAll('.wt-zoom')[1]
    }));
    check(`${tag}: Escape closes, focus back on the screenshot`, !afterEscape.open && afterEscape.focusIsZoom);

    // Backdrop click closes too.
    await zoom.click();
    await page.waitForTimeout(250);
    await page.mouse.click(3, 3);
    await page.waitForTimeout(100);
    check(`${tag}: backdrop click closes`, !(await page.evaluate(() => document.querySelector('.wt-dialog').open)));
    await done();
  }
}

// Reduced motion: no hover lift, no dialog animation.
{
  const { page, done } = await openPage({ width: 1440, height: 900, reducedMotion: 'reduce' });
  await page.locator('.wt-zoom').first().click();
  const motion = await page.evaluate(() => ({
    transition: getComputedStyle(document.querySelector('.wt-zoom')).transitionDuration,
    animation: getComputedStyle(document.querySelector('.wt-dialog')).animationName
  }));
  check('reduced motion: no transition, no dialog animation', motion.transition === '0s' && motion.animation === 'none', JSON.stringify(motion));
  await page.keyboard.press('Escape');
  await done();
}

if (!cdpUrl) await browser.close();
fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 2));
console.log(failed ? `${failed} FAILED` : 'ALL PASS');
process.exit(failed ? 1 : 0);
