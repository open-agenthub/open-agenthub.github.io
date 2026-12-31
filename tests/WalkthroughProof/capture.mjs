// Takes every picture of the getting-started guide and the Inbox for /walkthrough (light and dark)
// and /first-agent (light) in one run, cropped to the screen's own content. The screens are the
// frontend's code; the answers below are a stand-in hub without any account, so nothing private can
// end up in a picture.
//
// Serve the release's frontend (`npx vite` in its `frontend/`), then:
//   UI=http://127.0.0.1:5173 PLAYWRIGHT_FROM=<file next to node_modules> node capture.mjs docs-src/public/img
// Look at every picture afterwards, and correct width, height and alt text in the pages. The sizes
// are printed.
import { createRequire } from 'node:module'
import path from 'node:path'
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)('playwright')
const out = process.argv[2], UI = process.env.UI
const now = new Date(Date.now() - 60_000).toISOString()
const demo = { id: 'demo', title: 'Demo · Assistant', phase: 'Running', mode: 'Interactive', agent: 'Claude', authMode: 'Subscription', uiMode: 'terminal', accessRole: 'Owner', createdAt: now, lastActivityAt: now, repos: [] }
const question = { id: 'q1', sessionId: 'demo', sessionTitle: demo.title, status: 'pending', question: 'Which of these do you want first?', options: ['A short research summary', 'A draft e-mail', 'A weekly to-do list'], allowText: true, urgency: 'normal', canAnswer: true, createdAt: now }
const answers = inbox => ({
  config: { authority: '', authMode: 'oidc', version: '', gitEnabled: false, browserEnabled: true, telegramEnabled: false, signalEnabled: false, slackEnabled: false },
  sessions: inbox ? [demo] : [], 'sessions/shared': [], projects: [], 'needs-you': { decisions: inbox ? [question] : [], approvals: [] },
  'admin/access': { isAdmin: false }, 'agents/allowed': { agents: ['Claude', 'Codex'] }, 'credentials/accounts': {}, credentials: { anthropicApiKey: true },
  'git/providers': [], 'session-defaults': { autoApprove: true }, 'mcp-servers': [], 'session-organization/order': [], 'usage/summary': {}, 'usage/sessions': [] })
const browser = await chromium.launch()
async function open(theme, inbox = false) {
  const context = await browser.newContext({ viewport: { width: 1240, height: 2200 }, ignoreHTTPSErrors: true, colorScheme: theme, reducedMotion: 'reduce', timezoneId: 'Europe/Berlin', locale: 'en-GB' })
  await context.addInitScript(t => localStorage.setItem('agenthub.theme', t), theme)
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  const known = answers(inbox)
  // A saved state, or the guide would open over the Inbox: demo sessions do not count as own ones.
  let state = inbox ? { done: [], demos: [] } : null
  await page.route('**/api/**', route => {
    const name = new URL(route.request().url()).pathname.replace(/^\/api\//, '')
    if (name === 'me/onboarding') {
      if (route.request().method() === 'PUT') state = route.request().postDataJSON()
      return state ? route.fulfill({ json: state }) : route.fulfill({ status: 204 })
    }
    return name in known ? route.fulfill({ json: known[name] }) : route.fulfill({ json: [] })
  })
  await page.goto(UI + (inbox ? '/' : '/getting-started'))
  await page.waitForSelector(inbox ? '[data-needs-you]' : '[data-onboarding-guide]')
  await page.waitForTimeout(500)
  return page
}
// From the top of `from` to the bottom of `to`, with a little air, as wide as the guide's column.
async function shot(page, file, from, to, pad = 14) {
  await page.evaluate(() => { document.activeElement?.blur(); return document.fonts.ready.then(() => {}) })
  // An answer above in the wrong shape shows as a warning over the page, and would be in every picture.
  const warning = await page.locator('[data-toast]').allInnerTexts()
  if (warning.length) throw new Error(`${file}: the page shows a warning: ${warning.join(' ')}`)
  const first = await page.locator(from).first().boundingBox(), last = await page.locator(to).last().boundingBox()
  const clip = { x: Math.max(0, first.x - pad), y: Math.max(0, first.y - pad), width: Math.min(960, Math.max(first.width, last.width) + 2 * pad), height: last.y + last.height - first.y + 2 * pad }
  await page.screenshot({ path: path.join(out, file), clip })
  console.log(file, Math.round(clip.width), Math.round(clip.height))
}
const HEAD = '#guide-heading', END = '.guide-body > *:not(script)'
async function walk(page, goal, seen) {
  await page.locator(`[data-guide-path="${goal}"]`).click()
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(200)
    const title = await page.locator(HEAD).innerText()
    await seen(title)
    if (title.startsWith('Later')) return
    await page.locator('[data-guide-next]').click()
  }
}
try {
  await Promise.all(['light', 'dark'].map(async theme => {
    const suffix = theme === 'dark' ? '-dark' : '', light = theme === 'light'
    const save = async (page, name, start, from, to) => {
      await shot(page, `walkthrough/${name}${suffix}.png`, from, to)
      if (light && start) await shot(page, `start/${start}.png`, from, to)
    }
    let page = await open(theme)
    await save(page, 'choose-a-goal', null, HEAD, '.paths')
    await page.locator('[data-guide-template="personal"] [data-guide-template-weekday]').click()
    await page.waitForTimeout(300)
    await save(page, 'ready-made-task', null, '.templates', '.templates')
    await walk(page, 'assistant', async title => {
      if (title.startsWith('Connect your AI')) await save(page, 'connect-your-ai-account', 'connect-your-ai-account', HEAD, END)
      if (title.startsWith('Your AI assistant')) {
        await page.locator('[data-guide-demo="assistant"]').click()
        await page.waitForSelector('[data-guide-demo-confirm]')
        await save(page, 'demo-confirm', 'demo-confirm', HEAD, '[data-guide-demo-confirm]')
        await page.locator('[data-guide-demo-cancel]').click()
      }
      if (title.startsWith('Answer')) await save(page, 'answer-from-anywhere', 'answer-from-anywhere', HEAD, END)
      if (title.startsWith('Make it')) await save(page, 'make-it-regular', null, HEAD, END)
      if (title.startsWith('Your first')) await save(page, 'first-task', 'first-task', HEAD, END)
      if (title.startsWith('Later')) await save(page, 'team', 'team-small', HEAD, END)
    })
    if (light) {
      await page.locator('[data-guide-large-team]').click()
      await page.waitForTimeout(300)
      await shot(page, 'start/team-large.png', 'figure.team >> nth=1', 'figure.team >> nth=1', 0)
      page = await open(theme)
      await walk(page, 'browser', async title => {
        if (title.startsWith('What an agent')) await shot(page, 'start/browser-can-do.png', HEAD, END)
        if (title.startsWith('Make it')) await shot(page, 'start/make-it-regular.png', HEAD, END)
      })
      page = await open(theme)
      await walk(page, 'build', async title => { if (title.startsWith('Connect where')) await shot(page, 'start/connect-your-code.png', HEAD, END) })
    }
    page = await open(theme, true)
    await save(page, 'needs-you', 'needs-you', '[data-inbox-headline]', '[data-inbox-item]')
  }))
} finally { await browser.close() }
