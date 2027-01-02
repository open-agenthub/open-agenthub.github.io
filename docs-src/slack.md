# Slack

When a session waits for your input, Slack opens a thread for it. Your replies in that
thread are typed into the session, and you can approve permission prompts with buttons. You
can also start a new session from Slack with `!new`. The backend uses Socket Mode, which
connects out to Slack, so your instance needs no public endpoint for it.

**Edition:** Enterprise (valid licence required) · **Who:** operator (setup), every user
(their own notifications)

Telegram and Signal work the same way and are free in the Community Edition. See
[Chat integrations](/chat).

## What reaches Slack

A session's thread opens the first time the session reports that it is waiting for input.
The thread starts with a header: the session name, its mode, its id, its owner and an
**Open the session ↗** link. The agent's message follows as a quote, split into several
messages if it is long. Slack shows the agent's message, not the raw terminal output. The
web terminal has the full context.

Later questions, permission prompts and the final "finished" or "failed" line go to the
same thread. So does a notice when the session expires.

For what counts as an answer, see [Which answers reach the chat](/chat#which-answers-reach-the-chat).

As on Telegram and Signal, only some sessions report that they are waiting:

| Runtime | Opens a thread | Permission prompts in Slack |
| --- | --- | --- |
| Claude, Codex, OpenCode | yes, in interactive sessions | yes |
| Cursor | yes, in interactive sessions (generic text) | no, Cursor uses its own allowlist |
| OpenClaw | never | no |

### Completion messages

Autonomous and scheduled runs, including OpenClaw, send a completion even if
the agent never asked a question. Look in the session thread, your configured
Slack conversation or your DM. A new job summary does not use the instance
fallback channel. Only the owner's notification settings are used. Sharing a
session does not add anyone to this thread. From version 1.50, people with a direct share as
Collaborator get [messages of their own](#sessions-shared-with-you).

After you reply in a thread, an interactive agent with a turn hook can finish
without answering there. AgentHub then posts **done**, **failed** or **waiting
for you** with the title, a short assistant summary if available, the failure
reason for failed jobs and a link when the web address is configured. Rapid
updates are combined over a few seconds. A successful relay answer replaces
the notice. A message sent through an agent's own bot token or external API
cannot be detected, so a notice may arrive as well.

To opt out, clear **Send me Slack notifications** in **Settings → Notifications**
and save. This leaves [Telegram](/chat) unchanged.

## Answering in a thread

- **Reply in the thread**: the text is typed into the session's terminal. A "working…"
  message stays up until the session's next update. To answer a
  [decision](/needs-you#in-telegram-and-slack), use its buttons. For a terminal question,
  see [Answer a question from chat](/chat#answer-a-question-from-chat).
- **`!status`** in the thread: the hub answers with the phase, any pending question or
  permission, and the session link. Nothing is typed into the session.
- **Permission prompts**: three buttons, **Allow**, **Allow (don't ask again)** and **Deny**.
  The message then shows the decision and who clicked. A prompt expires after about 30
  minutes. After that, answer in the web terminal.

### Send files in a thread

Attach a file to a reply in the session thread. Add instructions in the same
message or send the file alone. The owner and Collaborators with write access
can do this in Enterprise. Viewers cannot. Files appear in the session’s
[Files pane](/files#uploading-files). The agent receives their paths together
with your message.

An administrator must add the **files:read** bot scope and reinstall the app
to grant it. Keep the existing message event subscriptions for the conversations
you use. A file notification alone does not identify a session thread. Use a
file uploaded to Slack. Links to external storage are not downloaded.

### Continue a finished run

Reply with text or files in the thread of an autonomous session that succeeded or failed.
The owner or a recognised Collaborator with write access can restart it. Slack
confirms the restart privately. The session switches to interactive mode, resumes
its saved conversation when available and receives your reply as the first prompt.
Several quick replies share one restart.

Replying to a finished scheduled run starts a fresh interactive copy. The schedule
stays in place. Replies to the schedule within three minutes use that copy.

Resume paused sessions in the web app. The Enterprise
licence, allowed agents, usage and running-session limits still apply. If delivery
is uncertain, check the session before sending the same message again.

### Who can answer

In Enterprise, the owner and [Collaborators](/sharing) can reply in a session's
thread, answer questions and send `!status`. Viewers cannot. Everyone in the
channel can read the thread.

**Only the session owner can allow or deny a command or network request**, just
as in the web app. This includes **Allow (don't ask again)**. If you press a
permission button as a Collaborator, Slack shows you a private note. The request
stays open for the owner. Ask the owner to answer in the thread or in AgentHub.

The bot recognises you by your Slack profile email, which must lead to exactly one
AgentHub user. From version 1.49, an address that your sign-in provider has confirmed for one account
belongs to that account, also if others have the same one. If it is still open whose address it is,
nobody is recognised, the owner included. An address that the provider reports as not confirmed is not
used. **Settings → Notifications** tells you when your address is the reason. Recognising you
works even when you have turned off **Send me Slack notifications**, so you can still answer your
existing threads. Anyone without write access who replies or clicks gets a private note,
once per session, and nothing they sent reaches the session. A Slack user whose email
matches no AgentHub account is told once how the matching works.

## Starting a session from Slack

Outside a session thread, the bot understands two commands. Send them in a direct message
to the bot or in a channel the bot is in:

| Command | Effect |
| --- | --- |
| `!new [+repo …] <prompt>` | Starts an autonomous Claude session that works on the prompt, and opens its thread right below. Leading `+name`, `+group/name`, `+name#branch` or `+https://…` tokens attach repositories. |
| `!repos [query]` | Lists the projects of your connected GitHub/GitLab accounts |

The bot finds your AgentHub account by your Slack profile email, as described under
[Who can answer](#who-can-answer). That user must not have turned off Slack notifications.
Otherwise the bot answers "I can't map your Slack account to an AgentHub user". Session
limits and usage budgets apply as they do in the web app.

## Where your notifications go

Each user decides under **Settings → Notifications → Slack notifications**:

- **Send me Slack notifications**: turn Slack on or off for yourself.
- By default, the bot messages you directly. It finds you by your account email. The
  section shows **✓ connected** when a Slack user with that email exists. From version 1.49 there are
  no direct messages if your sign-in provider reports the address as not confirmed. Confirm it there and
  sign in to AgentHub again, or set a channel.
- **Channel override**: a channel or DM id such as `C0123ABCD`, to use instead of your
  direct messages.

Select **Save** to apply your choice to existing sessions too. If you change the
channel, the next agent question starts a thread in the new conversation. A session
started with `!new` uses the conversation where you started it until you change the
override. Turning notifications off stops updates, including edits to earlier prompts.
Use the [Inbox](/needs-you) to check which requests still need an answer.

The operator can also set a fallback channel (`ee.slack.channel`). It is used only for users
whose account has no email and who set no override. An address that is not confirmed does not send
messages there.

## Sessions shared with you {#sessions-shared-with-you}

From version 1.50, the bot also sends you a direct message about sessions that somebody shares directly with
you as a **Collaborator**. You answer with the buttons or in the thread of the message. See
[Messages for Collaborators](/sharing#messages-for-collaborators) for what you need and how to turn
them off. Your **Channel override** does not count for these messages.

## Deleted sessions

Deleting a session removes its Slack thread link. Afterwards, a reply in the old thread gets
"This session was deleted. This thread remains as its history." The hub remembers old threads
for up to 30 days. From version 1.50, a reply after that in your direct messages with the bot gets "This
message is no longer valid." In a channel, such replies are ignored.

## Setting it up

**Who:** operator. You need a Slack app with Socket Mode turned on, and two tokens:

| Token | Used for |
| --- | --- |
| Bot token (`xoxb-…`) | Posting, updating and deleting messages, finding users by email, opening direct messages |
| App-level token (`xapp-…`) | The Socket Mode connection |

The bot token needs the permissions for these Slack methods: `chat.postMessage`,
`chat.postEphemeral`, `chat.update`, `chat.delete`, `users.lookupByEmail`, `users.info` (including the email) and
`conversations.open`. To receive replies and commands, the app has to subscribe to message
events in direct messages and in the channels it should listen in. Permission buttons
need interactivity turned on. This list comes from the methods the backend calls. It was not
checked against a real Slack app.

```bash
helm upgrade agenthub agenthub/open-agenthub -n agenthub --reset-then-reuse-values \
  --set ee.slack.enabled=true \
  --set-string ee.slack.botToken=xoxb-... \
  --set-string ee.slack.appToken=xapp-...
```

| Value | Default | Meaning |
| --- | --- | --- |
| `ee.slack.enabled` | `false` | Turns the integration on |
| `ee.slack.botToken` | `""` | Bot token. Without it, nothing is posted. |
| `ee.slack.appToken` | `""` | App-level token. Without it, notifications go out but replies, buttons and `!new` do nothing, and Collaborators get no messages about shared sessions. |
| `ee.slack.channel` | `""` | Optional fallback channel id |

The tokens are stored in the chart's Secret. Slack also needs an active Enterprise licence,
which an admin activates in the [admin area](/admin). It is not a chart value. Without a
valid licence the backend posts nothing and does not connect to Slack.

Unlike Telegram and Signal, Slack does not require `backend.replicas=1`. The chart enforces
that limit only for those two.

::: tip
If nothing arrives, check the backend log. `Slack Socket Mode not started (no app token /
disabled)` and `Slack Socket Mode not started: no valid enterprise license.` name the two
usual causes.
:::

Not tested: the 1.14.1 changes to deleted-session threads were not checked against a real
Slack workspace over Socket Mode.
