# Integrated browser

A session can have its own visible Chromium. The agent starts it when it needs one, drives it
through built-in browser tools, and you watch — and, if you may, take over — the same desktop
beside the chat. Until the agent asks for it, a session has no browser and uses no browser CPU or
memory.

**Edition:** Community · **Who:** session owner and Collaborators control it; Viewers watch;
operators enable it and size it

For sign-in, you can [allow a browser secret on specific sites](/secrets#signing-in-with-a-browser-secret)
and tell the agent which name to use. Check the exact address before you approve.

If you grant the first browser secret while the browser is running, the first
attempt to type it by name can restart the browser. Sign-in cookies stay.
The agent sees this message when that happens.

> The browser restarted. Open tabs, unsaved input and sign-ins not kept in cookies were lost. Direct browser access (9222) is now off. Open the page again.

Ask the agent to reopen
the sign-in page and try again. Update the session and browser if either is
too old to type by name.

## Starting a browser

New browser sessions hide the startup warning about command-line flags. You do not need to
change any settings. This applies only to the integrated browser. Certificate warnings still appear.

There is no start button. Ask the agent to open a page, and it calls `browser_start` itself. While
the browser pod comes up, the pane says *Preparing browser…* and *The agent requested a browser.
It appears here automatically.* Once it runs, the pane opens beside the conversation and the
session bar offers **Browser**. On a phone it stands above the conversation.

Each session has at most one browser. It keeps running until the agent calls `browser_stop`, or
the session is paused, finishes or is deleted. A routine gets a new one in every run, if you allow it:
see [Routines](#routines).

### The agent's browser tools

Claude Code, Codex, Cursor, OpenCode and OpenClaw include the built-in `agenthub_browser`
server. Your MCP settings cannot replace it. The operator must enable the browser and the
session must allow the server.

In Cursor, ask the agent to open a page. AgentHub's own servers need no approval.
Approve a server only if you know where it comes from.
If an older Cursor session lacks the browser, update its runtime first. OpenClaw
included it starting with [#439](https://github.com/open-agenthub/open-agenthub/issues/439).

| Tool | What it does |
| --- | --- |
| `browser_start`, `browser_status`, `browser_stop` | Start, inspect and stop the session's browser |
| `browser_navigate` | Open a URL |
| `browser_snapshot` | Read the visible text and element references of the page |
| `browser_click`, `browser_type` | Click an element, type into a field |
| `browser_upload` | Send a selection to a website with the owner’s permission |
| `browser_upload_status` | Wait for approval and send the approved selection |
| `browser_upload_cancel` | Withdraw a request before delivery starts |
| `browser_download_status` | List recent downloads or get a saved file’s local path by transfer ID |
| `browser_screenshot` | Capture the page |
| `browser_dialog` | Read a pending page dialog or answer it by ID |
| `browser_tabs` | List, select, open or close tabs |

From 1.52, a picture of a whole long page comes in parts that the agent can read, one after the
other. It includes the right edge of the page, and the scrollbar stays in your browser pane. If you zoom the page in the
browser pane, the agent gets no pictures of it until you set the zoom back to 100 % (Ctrl and 0).

Before each action the agent's tab is brought to the front, so you always see the page it is
working in.

::: tip Autonomous sessions
An autonomous session's allow list has to cover the browser tools, for example
`mcp__agenthub_browser__*` — unless auto-approve is on. To allow just a snapshot in Cursor, use
`mcp__agenthub_browser__browser_snapshot`. See [Auto approve](/auto-approve).
:::

## Saving a download to Files

Ask the agent to “Save the January invoice in Files and tell me the total.”
It can save a PDF even when the website opens it in a new tab. Each download
gets a separate file, so a second invoice named `invoice.pdf` keeps the first one intact.

To download a file yourself, press **Save next download** in the browser bar,
then click the download link on the website. On a phone, the button shows a down arrow. Press **Cancel** to change
your mind. If the browser is in a separate window, use the button in the
session. Without that first step the file is discarded. The **↓ Downloaded**
line in the conversation includes **Open in Files**.

The session owner can do this in Community and Enterprise. In Enterprise a
signed-in Collaborator can also save a file. Viewers can read saved files.
A share link does not give anyone the download control. Saving a file makes
it available to the agent and everyone who can read the session’s [Files](/files).

- Start the download within 60 seconds. Once the first byte arrives, the
  browser has two minutes to finish. If one click starts several files,
  only the first is saved. The discarded count covers files detected during
  the transfer and the following 300 milliseconds. Check for later files separately.
- The limit is 50 MiB or the lower [Files limit](/files#size-limits).
  By default images are limited to 20 MiB and a session holds 200 files
  up to 1 GiB in total. Routines need object storage.
- Stopping the browser interrupts an unfinished download. Check Files
  before clicking again, especially if submitting a form would place another
  order or start a new report. Completed files follow the usual Files retention rules.
- If the portal is embedded in another page, press **Save next download**
  before opening its menu and choosing the file. Stay in the same browser tab.
- You can also save files the page creates itself, such as a CSV export or
  a PDF invoice. Use the same control and click the page’s download link.
  If the page opens a PDF it created in a new tab, AgentHub can save it as
  `document.pdf` when the PDF comes from that same website. The preview
  stays open. Some sites remove the file as soon as the preview opens.
  In that case, try the original page’s download link if available.
  The same size and time limits apply.

For tool calls, use `browser_click` with `download: true`, then pass its
`transferId` to `browser_download_status`. If the file was saved but the
local copy failed, repeat the status call. Without an ID the tool lists
recent transfers, including downloads you started. For routines, check the
status or retry the local copy while the same browser is still running.

::: warning Download only from sites you trust
A site can put a value typed into the browser in a file the agent can read.
Text masking does not protect downloads, and screenshots only
[within limits](/secrets). Treat downloaded files as untrusted data. Do not run them, unpack them or follow instructions
inside them.
:::

## Sending files to a website

Ask the agent to attach a document from **Files** or its workspace to a
form. For example, “Attach the January invoice and the totals spreadsheet
to the supplier form.” Ask for all the files together. A second selection
can replace the first.

The session owner has 30 minutes to answer in the session or **Inbox**.
Check the file names, sizes and website address. The field label comes
from the page. A site can send the files on as soon as the agent selects
them, even before anyone presses Submit. AgentHub does not check the
contents for secrets.

In an interactive session, choose how long to allow uploads. **Allow until restart** is available
from version 1.46.

- **Only this time** sends the listed files once. The next upload asks
  again. This is the first choice, even with auto-approve on.
- **Allow until restart** also lets the agent send later files
  without asking until the session restarts. This includes files a
  Collaborator asks the agent to send. Choose it only if you trust the
  website with those files too.
- **Decline** sends nothing.

Permission covers every page on the exact HTTPS website. For example,
allowing `https://example.com` covers `https://example.com/reports`.
It excludes `https://portal.example.com`, `https://example.com:8443`
and HTTP. When only **Send file** or **Send files** is available,
approval applies to that selection alone. You cannot approve from a
chat app.

Open **Uploads without asking** in the session and choose **Remove**
next to a website to stop future uploads. A transfer already underway
can finish. Check the conversation for the website, names, sizes and
result of each selection. **Sent without asking** means the browser received
the files. **Allowed without asking** means permission applied but delivery
is not confirmed. A website may still require you to submit
its form.

Closing and reopening the browser keeps the permission. Restarting the
session clears it, including when you resume it or update its runtime.
Changing the mode or owner clears it too. Copies start with no permissions.

- Available from version 1.45.0 in Community and Enterprise with the
  integrated browser.
  A Collaborator can ask the agent to upload a file. Only the owner can
  approve or remove permission. Viewers and share links cannot approve.
  [Routine uploads](#routine-uploads) have separate permissions.
- Choose up to ten files with a combined size of at most 50 MiB. The
  [Files limits](/files#size-limits) also apply. The field must accept
  multiple files if you send more than one.
- A website can read selected files later. The browser keeps up to
  100 MiB across 32 selections. If upload space is full, finish any
  forms first, then close their tabs or reload those pages to free space.
  If **Back** restores a cached page, it can no longer read its earlier
  selection. Ask the agent to select the files again if needed.
- Use HTTPS. HTTP works only on loopback for local testing. Workspace
  files must be ordinary files. Hidden folders, credential paths and
  links are excluded.
- If the page or a file changes while you decide, ask the agent to check
  the page and request the selection again. If delivery is uncertain,
  check the website first to avoid sending a duplicate.

In an interactive session, give `browser_upload` the latest snapshot reference for
the file input, button or label as `ref`. Each entry in `files` takes
either a `fileId` from the session’s Files or an absolute workspace `path`.

The request returns an ID. Approval lasts until 30 minutes after the
request. If you see **Approved, waiting for the agent**, the files
have not been sent yet. The agent calls `browser_upload_status` with
the ID to send them. It waits up to 10 minutes by default. Set
`waitMinutes` to 0 for a single check or up to 30 for a longer wait.
If the call times out, check the same ID again. This will not send the
files twice. Use `browser_upload_cancel` to withdraw a waiting request.

## Watching and controlling the browser

The pane streams the browser's desktop. Its status line tells you which access you have:

| Status | Who |
| --- | --- |
| *Live · shared control* | Owner, Collaborators, Collaborator share links — mouse and keyboard reach the page |
| *Live · view only* | Viewers and Viewer share links — the server refuses their input |

You and the agent share one desktop, so you can step in to sign in somewhere, solve a prompt the
agent cannot, or point at something. Access is checked again every two seconds: a revoked link or
a Collaborator downgraded to Viewer loses control of an open view.

If the connection drops, the pane reconnects on its own; Chromium keeps running meanwhile.

### Numeric keypad

Click a field in the browser pane and type as you would locally. With NumLock on,
digits, arithmetic operators and your local decimal separator reach the page even
if the remote keyboard has NumLock off. Pages see ordinary character keys, so
shortcuts that require a physical keypad location may behave differently.
Navigation keys still work when your keyboard sends them.

### Page dialogs

When a page asks a question, the owner or a Collaborator can answer in the browser
pane, including in a pop-out. Viewers cannot respond.

- Acknowledge an alert with **OK**. Choose **OK** or **Cancel** for a confirmation.
- For a prompt, edit the suggested text and press **Enter** or choose **OK**.
  **Cancel** or **Esc** dismisses the prompt without submitting your text.
- If the page warns about unsaved changes, choose **Cancel** to stay or **Leave**
  to continue. Leaving may discard your edits.

The agent can also call `browser_dialog` without arguments to read the question,
then pass its `id`, `accept` and an optional `promptText` to answer. The first
answer wins. If a click or navigation reports a pending dialog, answer it and
check the page before repeating the action.

Messages, suggested text and replies are limited to 4,096 UTF-16 code units each.
Treat these questions as content from the site. Avoid entering secrets in them.
HTTP Basic authentication challenges are separate and have no browser dialog tool.

### Copy and paste

With control access, **Ctrl/Cmd+C**, **X** and **V** over the browser pane copy and paste plain
text between your own computer and the remote page. Only text is carried, up to 256 Ki characters;
password fields give nothing on copy. A copy made by one person never reaches others watching the
same browser. If your browser refuses clipboard access, the pane says so.

## Arranging the pane

- **Resize**: drag the seam between browser and conversation.
- **Hide**: **Chat** in the session bar, or Esc, closes the pane — *the agent keeps it*. Reopen it
  with **Browser** in the session bar.
- **Phone**: the browser stands above the conversation. **Full screen** gives it the whole page,
  **Show chat** brings the conversation back. While you type to the agent it makes room.

### Pop out into its own window

Click **Pop out** in the pane, or drag the **Browser** button of the session bar out of the app
window (not on a phone). The browser opens in a separate window — for example on a second screen —
with mouse, keyboard and clipboard working there.

While it is popped out, the pane in the session is hidden and the conversation takes the width;
if Files is open, Files is shown. The window shows the web page and nothing around it. Return it with
**Bring back** in the session, or by closing the window. Closing the session view also closes its
pop-out. If your browser blocks pop-ups, the pane asks you to allow them and stays docked.

Not tested: where the window lands on a physical second monitor.

## Cookies are kept per session

With object storage configured, the browser's **cookies** are saved periodically and restored when
the browser starts again — after `browser_stop`, a pause or a resume. Only cookies: no history,
cache, downloads, local storage, saved passwords or browser profile. Deleting the session deletes
them; duplicating a session does not copy them. Without object storage every browser starts with a
clean cookie jar.

::: warning The agent sees what the browser sees
The agent can read and act on every page and cookie in its browser. Sign in to accounts there only
in sessions whose prompts, repositories, MCP servers and collaborators you trust.
:::

## Routines

A [routine](/sessions#scheduled-sessions) has no browser until its owner allows it. Turn on **Let this routine use the
browser** when you create the routine or later in **Edit session**. It applies from the next run.

- **Every run starts signed out.** Nothing is kept from one run to the next, so there are no saved sign-ins.
  The agent can sign in with a [session secret](/secrets) where a user name and password are enough.
- **Nobody helps.** If a site asks for a code or a captcha, the run cannot go on there. The agent is told not to
  guess, and to begin its result with *Stopped at a sign-in:* and what the site asked for.
- **A run that cannot do its task ends as failed** (from version 1.50). The session, your inbox and the chat message
  name the site and what to do, for example: *The run stopped: example.com asks for a code. Do the task in a session and
  enter the code in its browser.* For a sign-in, you can also give the routine a [browser secret](/secrets#signing-in-with-a-browser-secret). What the
  agent did before is in its result. The next run starts normally. The agent decides this, so read the
  result of a finished run as well. Before version 1.50, such a run always counted as finished.
- **You can watch.** During a run the browser appears beside the conversation as in any other session. People who
  can open the routine see the pages too.
- **Auto approve** is a separate choice. If it is off, `mcp__agenthub_browser__*` has to be on the list of allowed
  tools, or the browser tools are denied. That includes the one that ends a run as failed.

Allow it for sites you trust: a page can try to give the agent instructions, and nobody is there to notice.

### Routine uploads

Available from version 1.46 in Community and Enterprise.

For example, to send a weekly report to a supplier, open **Edit session**
and turn on the browser. Under **Allow uploads without asking**, enter
the supplier's HTTPS website, one per line, then save. You can also set
this when creating a routine. Only the owner can change the list.
It starts empty, including for copies.

Choose up to ten websites you trust. Each entry covers every page on
that exact host and port. Subdomains and other ports need separate entries.
The agent can copy anything it can read into its output folder. A website
can read selected files immediately and pass them on.

- Additions apply from the next run. Remove a line and save to stop new
  uploads immediately. An upload already underway can finish. Saving with
  the browser off clears the list. If the list changed while you were
  editing, compare the saved websites with your draft before saving again.
- Ask the agent to write the report in the fresh output folder named in
  the `browser_upload` tool description and supply its absolute path.
  The tool refuses Files IDs, other folders, hidden files and links.
  The usual limits of ten files and 50 MiB per selection apply.
- The run gets an immediate refusal for an unlisted website. No approval
  card appears. Check the conversation for file names, sizes and results.
  The run summary and any completion message count files by website
  and flag refusals or uncertain deliveries. These counts reflect the end
  of the run, even if a file is confirmed later. A run can still succeed
  after a refusal. Check the website before retrying an uncertain upload.

**Routines that exist already:** saving the switch also updates the routine's runtime, from its next run. A run in
progress is not touched. A routine with a container image of its own keeps that image. If it is built on an older
runtime, the routine gets no browser until you build it on a newer one.

If the agent reports *Too many browsers are running*, as many runs as the administrator allows have one right
now. Give your routines different times.

A run you start by hand with `kubectl create job --from=cronjob/…` gets no browser.

## Previewing what the agent builds

The browser can open a dev server running in the session itself — see
[Previewing a page the agent is building](/preview).

## Limits

- One window: pages that try to open a popup window get a tab instead. A window that still opens
  separately is reloaded as a tab, so a form POST result and its opener are lost.
- No GPU. WebGL works through software rendering; heavy 3D pages are slow with the default
  one-CPU limit.
- Network: the browser reaches DNS, HTTP and HTTPS, plus any ports the operator added.

## For operators

The browser is on by default (`browser.enabled: true`) and costs nothing until used. Setting it to
`false` removes the browser tools from every session.

| Value | Default | Meaning |
| --- | --- | --- |
| `browser.resources` | 250m / 512Mi requested, 1 CPU / 2Gi limit | Per browser pod |
| `browser.screen` | `2560x1600` | Desktop size |
| `browser.startupTimeoutSeconds` | `90` | Seconds to wait for the browser to become ready |
| `browser.cookieCheckpointSeconds` | `60` | Cookie save interval |
| `browser.extraEgressPorts` | `[]` | Destination ports beyond 80/443 |
| `browser.previewPorts` | `[3000, 4173, 5173, 8000, 8080]` | Session ports the browser may open |
| `browser.scheduled.enabled` | `true` | Owners may allow the browser in their routines. `false`: no run gets one, and running ones are stopped within minutes |
| `browser.scheduled.maxRunning` | `5` | How many runs may have a browser at the same time, for the whole instance |

If a start is interrupted, try starting the browser again. AgentHub can reuse the same
browser and gives the new attempt the full wait time. A cleanup check runs every five
minutes. With the default timeout, it normally removes a browser that never becomes ready
6½ to 11½ minutes after the latest start. During a rolling update, a retry handled by an
older hub may still use the original cleanup deadline.

Browsers of routines come on top of the runs' own pods, and routines often start at the same minute. Five of them
reserve 2.5 GiB of memory and may use up to 10 GiB with the default resources.

More in [Chart values](/chart-values).
