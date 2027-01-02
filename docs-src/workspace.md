# The Workspace view

The Workspace shows an interactive session's conversation as a chat: what you asked, what the
agent answered, and a compact log of the tools it used. Next to it you can open the session's
files, the changes to your repositories, the integrated browser and the agent's own terminal.

**Edition:** Community · **Who:** the session owner. A Collaborator on a
[shared session](/sharing) (Enterprise) can read and write messages too; a Viewer can only read.

## One view, with panes beside it

One pane at a time opens next to the conversation: **Browser**, **Files** or **Changes**. **Terminal**
takes the conversation's place instead, because it shows the same work in the agent's own console. The
buttons are in the session bar; the same button or **Chat** leads back to the conversation, and so does Esc while the focus
is in the pane but not in the console itself. Switching does not restart or disconnect the agent.

Under **Settings → Interface** you choose whether your sessions open with the conversation alone or
with the terminal. **Interface** on New task sets it for one session.

A pane needs room. In a window too narrow for both, the pane covers the conversation and the bar
switches between them. While a pane or the terminal covers the conversation, **Chat** carries a **!** when an answer is waiting there.

## The session bar

The session's controls are in one slim bar at the **bottom** of the page, under the conversation
and the message field. The bar shows:

- the session's name with its mark, and on a wide window its status,
- the views: **Chat**, **Browser** (while the agent's browser runs), **Files**, **Changes** (with a
  repository) and **Terminal**,
- the connection to the agent, only while it is not working: **Connecting…** or
  **Disconnected** with an icon (a healthy connection shows nothing),
- **Read-only** when you can only watch the session; behind a share link also your role and who
  shared it (*Viewer · shared by alice*),
- the magnifier for **Find in conversation**,
- **Pause** or **Resume**, and **Share** (owner),
- **⚠** with a count when the session has problems (see below),
- the **⋯** menu.

The **⋯** menu (*Session details and actions*) opens upwards. It starts with the session's details — title, status, mode, agent
and sign-in, repository, schedule, when it expires, and who shared it — followed by:

| Entry | Who sees it |
| --- | --- |
| **Account** — the login the session runs on; see [Provider logins](/provider-login#several-accounts-per-provider) | Owner, subscription sessions with several logins |
| **Switch provider…** — see [Switch provider](/provider-switching) | Owner |
| **Message queue** — what waits for the agent; see [Messages that wait](#messages-that-wait) | Everyone; only the owner also sees what waits at the hub |
| **✉ Messages** — from other sessions | Owner |
| **Secrets (n)** — read-only: name, delivery, origin; change them in **Edit session** | Owner |
| **Secret requests (n)** — which secrets the agent asked for before, who answered and when; see [Secrets](/secrets#when-an-agent-asks-for-a-secret) | Owner, Collaborator, Viewer; once there are any |
| **Edit session**, **Continue locally** (Claude) | Owner |
| **Update now**, when the session runs an outdated runtime image | Owner |

A dot on the **⋯** button means something inside wants attention: open messages, an outdated
image, or a provider switch in progress. On narrow windows the buttons show only their icon; their
names stay available as tooltips and to screen readers. On a phone **Pause**, **Resume**, **Share**
and **Find in conversation** move into the **⋯** menu; the views stay in the bar.

With the keyboard, Tab reaches the conversation, then the composer, then the bar. The **⋯** menu,
**Share** and the other panels that open from the bar take the focus, keep Tab inside, and close
with Esc, which returns the focus to the button that opened them. In the **⋯** menu the arrow
keys move between its entries.

A Viewer, and anyone opening a share link, sees the views, a **Read-only** mark and the **⋯** menu
with the session's details.

### Session problems

A warning triangle (**⚠** with a count) in the bottom bar shows how many problems are current. Select it to
read them, or press Enter while it has focus; Esc returns to the bar.

- **State not saved** appears only for people who can manage the session. A privacy check
  found sign-in data or could not finish. Keep the session running until the warning clears.
  If you pause, restart, update, change the account, convert or move the session while this
  warning is active, you're asked to confirm. **Cancel** leaves the session alone; the other
  button is named after the action (for example **Pause anyway**) and may lose progress since the
  last successful save. Live model changes need no confirmation.
- **Provider replacement pending** means input is waiting for the handover. The owner
  can select **View replacement** to check progress.
- **Context handover delayed** means the new conversation has yet to receive the previous
  context. Select **Check agent terminal** to see what the agent is waiting for.
- **Session has failed** (**Session cannot start** while Open AgentHub still tries) shows the full
  reason (a failed clone, the memory limit reached, an image that cannot be
  pulled, …) with **Copy** (owner; people a session is shared with see that it stopped, not
  why). When the session is
  stopped, **View failure details** in the bottom notice opens it.
- **Restart to apply secret changes** (owner): a changed secret variable reaches the agent only at
  its next start. **Restart now** asks once more, then restarts; the conversation continues.
- **Secrets withdrawn** and **Schedule has old secrets** (owner): an update could not be written.
  **Write secrets again** or **Update schedule** retries it; see [Secrets](/secrets).
- **GitLab sign-in expired** (owner, per provider the session's repositories use): select **Sign
  in to … again**. The running session picks up the new sign-in without a restart.

None of these take a line above the conversation; the result of an action appears as a short
message at the top right.

The warning indicator is available in Community and Enterprise. On a shared session,
Viewers and Collaborators can see input and handover problems without gaining management
controls. Save warnings depend on the session status received in this browser tab.

### The sidebar

At the top is **New task** with the search button next to it (Ctrl+K / ⌘K). Below are
[**Inbox**](/needs-you) with the number of questions for you, **All sessions**,
[**Routines**](/sessions#scheduled-sessions), [**Usage & cost**](/usage) and **Getting started**, then your
sessions, grouped by project. At the bottom, your name opens a menu with your profile and
**Sign out**; the button next to it opens **Settings**, with [**Connections**](/connections) first. Drag the sidebar's
edge to resize it, or collapse it to a narrow rail with the same entries as icons.

A small mark in front of each session shows its state: a green dot while it runs, orange when it waits
for you, an outline when nothing is running, and a cross when it failed. The words are next to it, for a running session with
its agent: **Running · Claude**.

In both editions, hover over a session you own or Tab to its title. Press Enter or Space on
the title to open it. **Pause** or **Resume** appears beside the title when available. Choose
**⋯ More session actions** to organize, duplicate, edit, share or delete the session. Use the
arrow keys or Tab to move through the actions. Esc closes the menu and returns focus to **⋯**.
Viewers and collaborators can open a shared session but cannot manage it from the sidebar.

### On a phone

The session's name has a row of its own at the top. Tap it to open the sidebar over the page; tap
beside it, press Esc or pick something in it to close it. On Inbox, Settings and the other pages the
same button is at the bottom left. On a touch screen a project's controls (move, rename, colour,
secrets, share, delete) show under its name, and the session you have open shows its actions under
its title.

- **Reading:** scroll on in the conversation and the name, the bar and the message field make room.
  They come back when you scroll up, at the end, and when the agent needs an answer. The round button
  at the bottom right brings them back at any time and puts you into the message field.
- **Writing:** while the on-screen keyboard is open, only the conversation and the message field are
  left above it.
- **Browser:** the agent's browser stands above the conversation. **Full screen** gives it the whole
  page, **Show chat** brings the conversation back. **Pop out** is not offered on a phone.
- **Questions** come up as a sheet at the bottom; see [In the session](/needs-you#in-the-session).

Buttons are at least 44 px high to the touch. To keep the message field to one row, **Asks first**
reads **Asks**, and the account the session runs on is in the **⋯** menu.

## The conversation

- New messages appear live while the agent works. Long conversations open with the most recent
  part; **Load earlier messages** goes further back.
- A session's readable history is its newest 8 MiB of transcript by default, about 1,400 messages
  (the administrator sets it, see [chart values](/chart-values#sessions)). Beyond that, the
  conversation starts with "Earlier messages are not shown". The same limit applies to shared
  links, the API and the MCP tools. The agent itself keeps its whole conversation: a resumed
  session continues with everything, and so does one you [continue locally](/local-sessions).
  The terminal history is limited separately, to its last 1 MB.
- **Find in the conversation** with the magnifier button in the session bar (on a
  phone: **⋯** › **Find in conversation**), or with **Ctrl+F** (**⌘F** on a Mac) while the
  conversation is on screen. A small search row opens
  over the bottom of the conversation; nothing else moves. Every occurrence is highlighted in place,
  also inside long tool output, and the row shows which one you are on ("2 of 5"). **Enter** or **↑** goes to the previous (older)
  match, **Shift+Enter** or **↓** to the next (newer) one, and the arrow buttons do the same on a
  touch screen. **Esc** or **✕** closes it. Find starts at the newest match and searches the
  messages that are loaded; use **Load earlier messages** to include older ones. Inside the
  terminal, Ctrl+F belongs to the agent's console; pressing it a second time while the search row
  has focus opens the browser's own find. For a session without its own transcript the row says
  **Find in terminal history…**.
- What the agent did between two answers is folded into one line, such as **Worked for 4 min**.
  Open it to see the tools it used.
- Each message has **Copy** and **Quote** actions; **Quote** puts the text into your draft.
- Hover a time stamp for the full date and time.
- The conversation survives a pause, a restart and a runtime update, and it follows the agent's
  `/clear` and `/new`.
- Long links and inline code wrap; code blocks and tables scroll on their own.

### What Claude Code adds itself

Some lines in a Claude Code conversation were written by neither you nor the agent. They are short and
centred, and most open with a click or with Enter:

- **Background task finished**, **failed** or **stopped**, with the exit code or the reason when available.
  Several in a row share one line, for example "4 background tasks: 3 finished, 1 failed".
- **Earlier conversation was summarised**: the conversation was compacted, because the agent's context was
  full or because somebody ran `/compact`. The summary the agent works on with is inside; your
  conversation above stays readable.
- **Command** and **Shell**: a command typed in the agent's terminal, with its output.
- **Scheduled prompt**: the agent set itself a reminder and has now started on it.
- **System message**: anything else the CLI added.

What you paste stays your message, even if it is a copy of such a block. Only in conversations recorded by
an older Claude Code can a message that consists of nothing else be mistaken for one.

## OpenCode conversations

Choose **OpenCode** when creating a session. The conversation shows your messages, completed answers,
tool calls and tool results from OpenCode's own history. Open **Terminal** for the CLI's
menus, login and an answer while it is still streaming.

Earlier messages remain available after reconnecting; use **Load earlier messages** in a long
conversation. History catches up in bounded pages. A message appears after OpenCode has saved it;
answers appear when complete. Long text and tool output may be shortened, with an omission
notice. Native subagent conversations and reasoning are not shown as separate conversations.

This is included in **Community Edition** for session owners. With **Enterprise** sharing,
Viewers can read the conversation and Collaborators can also send messages, subject to their
existing session permissions. Shared reads use the same masking as other session history.
OpenCode's managed tool policy and approval prompts still apply to tools started from the CLI.

## The composer

Type in **Give your agent a task…** and press **Enter** to send (**Shift+Enter** for a new line),
or select the round **Send** button (an up-arrow, **↑**) at the end of the row. While the agent is
still starting, the same button queues your message: its tooltip says **Queue** and it carries a
small dot.

In an interactive Claude Code, Codex or OpenCode session, the composer can warn you that
the terminal may already contain unsent text. This includes text another person typed in a
shared session. Even erasing a line can leave the agent unsure whether the prompt is empty.

- **Open terminal** to check the prompt. Your message and attachments stay in the composer.
- **Send anyway** to add your message to the terminal text and send both together. If someone
  types again before you confirm, you may be asked once more. File attachments still require
  an empty prompt.

Conversation mode ends and reads the warning once if reading aloud is on and a local voice is available.
Drafts, queued messages and the warning stay in this tab when you switch sessions, but closing or reloading
the tab clears them.

This applies to anyone who can send a message, including Collaborators. Cursor, OpenClaw and
older session runtimes send as before, without this warning.

- **Slash commands:** type `/` to list the commands of the session's agent CLI, including custom
  commands and, where the CLI offers them, skills. Up and Down move the highlight, Tab or Enter
  complete it, Escape closes the list.
- **Suggestions:** when the CLI predicts your next message, it appears greyed out in the input.
  **→** or **Tab** accepts it into your draft; you still send it yourself. Typing or **Escape**
  dismisses it. On a touch screen, tap **Tab: accept** at the right end of the input; it also puts
  the suggestion into your draft without sending it. Showing or dismissing a suggestion does not
  move the input or its controls. Suggestions currently come from Claude Code only.
- **Attachments:** paste an image, drop files onto the composer, or use the **＋** button (**Attach files**). The
  files are uploaded to the session's [files](/files) and the agent receives them with your
  message; images show as thumbnails in the conversation.
- **◼** (**Stop the agent**) interrupts the agent's current turn. It appears beside Send only
  while the agent is working, including while a turn waits for your approval or answer, and is
  gone when the agent is idle. Cursor and OpenClaw don't report when a turn starts and ends, so
  for them Stop stays visible while the agent is connected. Stop leaves the session running.
  [Check what happens to pending messages](#messages-that-wait) before sending more.
- **Model**: the model the session runs on. Click it (or Tab to it and press Enter) to switch;
  the picker opens upwards. See [Models](/models#switching-the-model-of-a-running-session).
- **Account** appears beside the model in both editions. Owners see the short login name.
  Hover over it for the full email when available. With multiple logins on a running
  subscription session, select another login and confirm to restart the agent and resume
  the conversation. With one login there is no switch. API keys and custom endpoints
  show their type. On named shares, Collaborators and Viewers see only the account type
  and cannot switch accounts. Share links show no account information.
- **Asks first** or **Auto-approve on**: whether the agent's tools wait for your approval. Click it to
  change it. Where the composer is narrow it reads **Asks** or **Auto**.
  See [Auto approve](/auto-approve).

All of these sit in one row under the input, at every window width; the model and account names
are shortened when space is short, and hovering shows them in full. Send, Stop and Attach show
only their symbol; screen readers announce their names, and hovering shows them. On a touch screen
the buttons are drawn smaller than the area that reacts to your finger, so each still has a
44 × 44 px target.

The input starts one line high and grows with what you type. Your draft is kept per session
while you look at another one.

Where there is no composer, the model, account and auto-approve state move to the session bar at
the bottom: a Viewer sees the model there, read-only; a stopped or autonomous session shows the
model, the account and the auto-approve state there. On a phone, or when the bar is too narrow for them, they and
the find button are in the **⋯** menu.

## The Terminal pane {#the-terminal-tab}

**Terminal** in the session bar opens the agent CLI's own console in place of the conversation. Its tabs
are **Agent** and, for the owner of a running session, **Your shell**: a separate shell in the
session's container. You type into them directly. To give the agent a file:

- paste an image into the terminal, or
- click **＋** (**Attach files**) at the top of the pane and pick one or more files.

Either way the file is uploaded to the session and its path is pasted into the CLI's input
without pressing Enter, so you can add your words and send. People who may only read the session see
**Read along** there.

With the keyboard, **F6** leaves the terminal for the **Terminal** button in the session bar; Tab and Esc go
to the CLI. The top of the pane says **F6 to controls** while you type there, on a touch device once you
use a key that an on-screen keyboard does not have. In **Your shell**, a program that uses F6 itself gets it
with Shift, Ctrl or Alt.

On a touch screen, and where the pane covers the conversation, a row of keys sits above the bar: **Esc**, **Tab**, **Ctrl-C**, **↑** and **↓**,
the keys a phone keyboard does not have. Use them to leave a CLI menu, complete a path, interrupt
a command or go through earlier input; the on-screen keyboard stays open. The row works for
**Your shell** too and also holds the auto-approve toggle. Attaching needs write access to a
running session; Viewers and share links do not get the button. Dictation is offered in the
message field only.

## Dictate a message

In Workspace, select the microphone beside the message field. On a keyboard,
Tab to **Dictate message** and press Space or Enter. On a phone, tap it. Read
the processing notice and choose **Start dictation** before allowing microphone access. **Cancel** leaves the microphone off. Speak
in your browser’s language.

Select the microphone again to finish. With browser recognition, pausing can
also finish a phrase. **Discard** cancels a recording. Switching sessions or
hiding the tab cancels unfinished input. Cancellation cannot recall audio a
service has already received.

The transcript appears at the end of your draft. **Review and edit it before
choosing Send or Queue.** Dictation never sends or queues a message for you.

### Where your audio goes

Check **Settings → Interface → Workspace dictation** for your hub’s policy.
The first use of each mode in a tab asks for your consent.

- **Hub transcription** sends a recording through the hub to the service your
  operator chose. It may be private or external. Ask your operator about
  processing and retention. Record up to 45 seconds at a time, with a 1 MiB
  upload limit. If transcription fails, try a shorter phrase or type instead.
- **Browser speech recognition** sends speech directly to your browser’s
  speech service, which may process it on the vendor’s servers outside your
  hub. The hub receives no recording in this mode. Decline the notice and
  type instead if you do not want that processing.

Both editions support dictation for signed-in users who can write in the
composer, including named Enterprise Collaborators. Viewers and share links
have no microphone. The terminal and the shell have no dictation control.

### Talk with the agent: conversation mode

Select the waveform button next to the microphone while the message field is empty. Read the notice and
select **Start**. Then it goes round by itself:

1. Speak, and pause when you are done.
2. Your words appear and are sent after four seconds. **Edit** puts them into the message field,
   **Discard** lets you say it again. A touch or a key in the panel stops the countdown; then only
   **Send now** sends.
3. When the agent is done, its final answer is read aloud. **Interrupt and speak** ends the reading.
4. It listens again, until you select **End conversation** or press Escape. Words you have not sent then
   go into the message field.

While the agent works, **Stop the agent** ends its turn; **End conversation** ends only the conversation.

A long answer is read for about 45 seconds; **Read on** continues. Tables, diagrams, code blocks and code in
a line longer than 40 characters are left out, and so is what looks like a key.

::: warning Mind who is listening
Everything else in the answer is read aloud, also confidential text. Leaving out what looks like a key is a
help for the ear and no protection: a short password in the answer would be read.
:::

Under **Options** you choose the language you speak, **Send only when I tap**, and whether answers are read
aloud.

Approvals and questions are announced, but you always answer them by hand. The microphone is closed
meanwhile, and also while an answer is read. A page in the background pauses and goes on when you select
**Continue**; words from before an interruption are sent only when you select **Send now**. If you start the mode in a
second tab, the first one ends its own.

**Where your voice and the answers go:** your voice takes the same way as dictation, to your browser's speech
service or to your hub's transcription service; the notice says which. Answers are spoken only by voices
installed on your device. If there is none for the language, the panel says so and the answer stays text;
add a voice in your system's speech settings.

Conversation mode works with Claude, Codex and OpenCode. Cursor and OpenClaw sessions show only their terminal,
so there is no clear answer to read; dictation works there as before.

### When browser dictation does not work

- **Disabled microphone** — Open Workspace directly over HTTPS. If the page
  blocks microphone access, ask your operator to check the proxy’s
  `Permissions-Policy` header. If your browser lacks speech recognition or
  blocks its speech service, check browser settings or try another browser.
- **Permission denied** — Allow microphone access for this site and for the
  browser in your device settings, then try again.
- **Capture failed** — Check your input device. If the speech service cannot
  open it directly, Workspace tries once with a microphone track from the
  same browser. You may see a site permission prompt.
- **Service unreachable** — A working microphone alone does not guarantee
  speech recognition. Check your connection. Some browsers expose the
  control without a working service. Try another browser or ask your
  operator about hub transcription.
- **No speech or no transcript** — Check your input level and browser
  language, then try a short phrase. You can continue typing in your draft.

### Enable dictation as an operator

Both options are off by default. To keep audio within your infrastructure,
configure a private service reachable from the backend. Set these chart
values and apply the upgrade.

```yaml
dictation:
  endpoint: https://example.com/v1/audio/transcriptions
  model: local
  existingSecret: speech-credentials
```

Use the full endpoint URL and the model name your service accepts. For bearer
authentication, put the token in the `apiKey` key of an existing Secret in the
release namespace. Omit `existingSecret` for a service without authentication.
The service must accept multipart `file`, `model` and `language` fields and
return JSON with a `text` string. Allow the audio format your browsers record
(WebM, MP4 or Ogg). Use TLS for traffic across networks.

To allow browser speech recognition without operating a service, leave
`dictation.endpoint` empty and set `dictation.browserSpeechRecognition: true`.
A configured endpoint takes precedence. Service failures never switch users
to browser recognition. To hide the microphone, clear the endpoint and set
the browser option to false. Reload Workspace after configuration changes.

### Use the browser first, then your server

With both available you can put them in an order:

```yaml
dictation:
  order: "browser,server"
  endpoint: https://example.com/v1/audio/transcriptions   # or bundled.enabled: true
  model: local
```

Speech then goes to the browser's own recognition. If the browser has none, or its service does not work, the
page moves on to your server, says so, and stays there until it is loaded again. The notice names both places
before the first word.

::: warning Audio reaches the browser vendor
With this order audio may go to the browser vendor although you run a server. Leave `order` empty to keep
all audio on your server.
:::

The other way does not exist: the chart refuses `server,browser`, because an outage of your service would then
send its audio to the browser vendor.

### Run the bundled speech service

The chart can run a speech-to-text service inside your cluster, so recordings
never leave it and you operate no separate server. It is off by default.

```yaml
dictation:
  bundled:
    enabled: true
```

This starts a whisper.cpp server next to the backend and points dictation at
it; leave `dictation.endpoint` empty, the chart refuses both at once. On first
start the pod downloads the model (about 490 MB for the default `small`) into
a 2 GiB volume and checks it against a pinned checksum, so the first start
takes a few minutes. Only the backend can connect to the service. The
recording is converted in memory and deleted after the request; nothing is
written to disk and no transcript is logged.

| Model | CPU limit | Memory limit | 20 s of speech | Quality |
|---|---|---|---|---|
| `small` (default) | 2 | 1Gi | about 6–8 s | reliable in German and English |
| `small` | 4 | 1Gi | about 4 s | same |
| `base` | 1 | 512Mi | about 4 s | English good, about one German word in five wrong |

Measured on a laptop-class CPU and, for the default, on a cloud CI runner;
server cores are often slower per core.
Larger models are more accurate but too slow on CPU for dictation.

```yaml
dictation:
  bundled:
    enabled: true
    model: base
    resources:
      requests: { cpu: 500m, memory: 512Mi }
      limits: { cpu: "1", memory: 512Mi }
```

The service transcribes one recording at a time. When several people dictate
at once, later recordings wait; a request that waits longer than 45 seconds
fails and the user can try again. If that happens, raise the CPU limit first.
More than one replica needs `persistence.accessMode: ReadWriteMany` or
`persistence.enabled: false`.

**Without internet access**, the model download needs HTTPS to the model
host. Set `dictation.bundled.modelUrl` to an HTTPS mirror of the same file, or
set `downloadModel: false` and copy `ggml-small.bin` (or `ggml-base.bin`) into
the `agenthub-speech-models` volume yourself. For any other model, set
`model`, `modelUrl` and `modelSha256`. For a GPU node, set `image` to a CUDA
build of the server, add the GPU to `resources`, and set `nodeSelector` and
`tolerations`; this setup was not measured.

The bundled service is part of both editions.

## Messages that wait

Open a session in **Workspace** or **Terminal** and choose
**⋯ → Message queue**. The number beside it is the waiting count. The dialog updates
while it is open. Each message shows who sent it when known, when it was sent and why
it waits. Use **Show more** to read a long message. If more than 200 messages are
waiting at the hub, use **Next** and **Previous** to move between pages.

- **Send now** adds a waiting hub message to the current work.
- **Interrupt and send** stops the current work first. If the agent already has the
  text in its own queue, this is the only shortcut. Sending another copy could repeat
  the task.
- **✕** beside a reminder in the conversation hides the reminder. The message stays
  in **Message queue** until delivered.

**Sending…** means the composer is already handing off the message. You can see
how many files it carries. If the send fails, the remaining messages wait.
Check the conversation first in case the agent received the message. Review the
restored draft, including any edits or attachments, before choosing **Send again**.
**Discard** asks before clearing the draft and letting the remaining messages go on.

A paused session must resume first. A starting session must finish starting.
If delivery fails, check the message for the reason. If another tab or the agent
has already taken the message, it leaves the list automatically.

In Community and Enterprise, only the session owner can see and push messages held
by the hub. Collaborators can follow their own composer messages in this browser.
Viewers cannot send messages. Sharing a session does not share the owner's inbox.
Composer queues are local to the browser tab and do not survive a reload.

**Stop** interrupts the current turn. It does not empty the agent's queue. Claude Code may
start a queued message immediately. Codex can put a follow-up queued with Tab back in the
terminal input. Claude Code can also restore the interrupted prompt there. After stopping,
open **Terminal** to check for a draft. Edit it and press Enter to send it, or clear it
before writing a different message in Workspace. Sending the same message again can duplicate it.

While the agent is not ready yet (for example while the session is starting), messages go into a
queue above the composer, marked *Queued · will be sent when the agent is ready*. They are in
**Message queue** as well. **Edit** puts
one back into the composer, **Withdraw** removes it.

## Messages from other sessions

**⋯ → ✉ Messages** in the session bar (owner only) opens a panel with the messages other
sessions sent to this one. While messages are open, the **⋯** button carries a dot and the menu
entry a count. **Message this agent** sends
your own message; tick **priority** to deliver it into the running prompt now, and **interrupt**
to stop the current work first. How sessions message each other is described in
[Built-in tools inside a session](/session-tools).

An autonomous session or a routine works without a person. With Claude Code you can still use
**priority** and **interrupt**: the run reads your message and goes on. Codex, Cursor, OpenClaw
and OpenCode can't take a message while they work, so the panel offers only a plain message.
The run sees it only if it checks its messages. To stop an autonomous session, pause or delete it.

## Files, Changes and the browser

- **Files**: the session's files, with previews. See [Session files](/files).
- **Changes**: a per-file Git diff of the agent's work in the repositories under the workspace. It
  needs a running session. The button is in the bar for sessions with a repository, otherwise in
  the **⋯** menu.
- **Browser**: the integrated browser, once the agent has started it. See
  [Integrated browser](/browser).

Drag the separator between the pane and the conversation to resize them, or focus it and use the
arrow keys. The conversation keeps the width it needs for approvals and the message field.

## Starting, waiting and stopped states

- **Session starting** shows the stage: waiting for the pod, then starting the agent. It ends
  when the agent can take input.
- An activity line shows whether the agent is working or waiting for you.
- When the session is paused, finished, failed or scheduled, the composer is replaced by a bar
  that says so. The owner gets **Resume** there. A finished autonomous run offers to
  [continue interactively](/sessions#continue-an-autonomous-run-interactively).
- If a CLI needs a sign-in, a sign-in card appears in the conversation; see
  [Provider login](/provider-login).

Questions and permission requests from the agent appear in the Workspace as well, right above the
composer; see [Questions and approvals](/questions-approvals).

## A turn that makes no progress

A turn can stop showing progress without ending. For example, the agent may wait for a model
response that never finishes, or keep retrying a model service it cannot reach. The CLI still
shows "Working" with its timer running, and the messages you send in that time wait for a turn
end that never comes.

After 20 minutes without observed progress signals (hook events, a growing conversation record,
screen changes other than the timer), the activity line changes. This is not a guaranteed hang
detector: a long, quiet tool can still be working without such signals, so operators can adjust
the times for such jobs.

- **No progress for N min: the turn may be stuck.**
- **Waiting for the network for N min**, when the agent cannot reach its model and keeps retrying.

If you can write to the session, the line has an **Interrupt** button. It stops the turn the
same way Esc in the terminal does. In our tests the agent then took the waiting messages once the
CLI was ready again. In interactive Codex sessions nothing is interrupted unless you click it; a
long build or a long answer that keeps producing output counts as progress and did not trigger
the notice in our tests.

Autonomous and scheduled sessions have nobody watching. By default, after 60 minutes without observed
progress signals the turn is interrupted for you and the run ends as **Failed**; this can also
stop legitimate quiet work, and messages are not delivered to that run. Both its terminal and the failure
reason in the session list say `Turn interrupted after N min without progress.` Interactive
sessions are never interrupted automatically by this watcher.

Operators set both times with
[`agent.stalledTurnNoticeMinutes` and `agent.stalledTurnInterruptMinutes`](/chart-values#sessions).
For now this applies to Codex sessions only.

## When the connection drops

The conversation, the terminal and the shell, the browser view (also when popped out) and the Files
pane reconnect on their own. You do not need to reload the page:

- **Back from another tab or window.** When the page becomes visible again, a connection that is
  down tries again at once. Browsers slow down a hidden tab's timers, so waiting for the next
  scheduled retry could take a minute.
- **Network back.** When the browser reports that it is online again, every connection is
  replaced, including one that still looks connected but stopped receiving data when the network
  went away.
- **Away for a minute or longer, or the page was suspended.** Connections are replaced when you
  come back, even if the browser did not notice the network change, for example after a laptop
  slept on the same Wi-Fi. A page restored with the back button reconnects as well.
- **Backend restart or update.** The page keeps retrying every few seconds until the backend
  answers.

After a reconnect the agent's terminal and the conversation are redrawn from its history, so
nothing is shown twice. This works the same in every edition and for everyone who can open the
session, including people it is shared with.

### Notices

Short-lived problems, such as a failed refresh of the session list while the backend restarts,
appear as a notice in the top right corner, above any open pane. A notice:

- says what happened in words rather than as a raw server response,
- closes on its own after about six seconds; while you point at it or move the keyboard focus
  onto it, it stays open,
- can be closed with **✕**,
- appears once per problem. A list refresh that keeps failing does not show it again until the
  problem is over and comes back.

Notices that need you to act stay until you close them, for example a license that could not be
activated after checkout.

Warnings about the installation itself, such as insecure development mode or a missing
administrator, stay as bars at the top of the page.

## Limits

- The message-by-message conversation is available for Claude, Codex and OpenCode, which keep a
  native conversation record. For Cursor and OpenClaw the Workspace shows the cleaned terminal
  history instead, without per-message times; use the Terminal for those agents when you need the
  full console.

## Preparing a provider handover

The upcoming [handover preview API](/handover-preview) lets an owner review a bounded text
selection. It does not yet switch the running provider or send the text to another agent.
