# The Inbox: one place for your agents’ questions

Several agents running at once means several places where one of them may be waiting for you.
The **Inbox** is the start page of the web app and collects all of them: decisions an agent asked
you to make, tool approvals and open questions in a CLI. You answer most of them right there, or
from Telegram and Slack. Until version 1.40 this list was called **Needs you** on **Home**.

**Edition:** Community. Slack is Enterprise, and so is sharing a session with Collaborators and
Viewers. **Who:** see [Who can answer](#who-can-answer).

## Agents ask you to decide

An agent that needs you to choose calls the built-in tool `decision_request`. It might ask you to
approve a plan, pick between two designs, or confirm a step that cannot be undone. It sends:

- a **question** of one line,
- up to 10 **options**, or none if it asks an open question,
- **context**: what it found, the trade-offs, what it recommends,
- an **urgency**: low, normal or high,
- an optional **deadline**, after which the request closes as *expired*.

**You are not limited to the options.** Next to them you can answer in your own words, for
example "Only the API today, the database on Monday". The agent is told that this is your own answer
and not one of its options, and gets it together with its question. An agent can turn this off for a
single decision when only its options make sense, such as a strict yes/no gate. Then you see only the
buttons.

The agent then waits for your answer, up to 30 minutes per call (10 by default). If nobody answers
in that time, the request stays open and the agent can keep waiting with `decision_wait`, or go on
with other work and check back later. It can withdraw a request it no longer needs with
`decision_cancel`. Asking the same question again does not post it twice.

Every agent gets the tool: Claude Code, Codex, Cursor, OpenCode and OpenClaw. It is part of the
[built-in tools](/session-tools), and the agent is told to use it instead of asking in its output,
where nobody may be watching. A session's tool policy does not need to allow it: asking you is
what an approval would do anyway.

## What the Inbox shows {#the-inbox-on-the-home-page}

At the top are the questions an agent is stuck on, from all your sessions and the sessions shared
with you. The most pressing comes first: urgent items, then tool approvals (they stop the agent
mid-step), then the item that has waited longest. Each card shows its session, how long it has
waited, and for a decision the question, context, urgency and deadline.

| Card | Answer in place |
| --- | --- |
| Decision | Click an option, or write in **Answer in your own words…** and press **Send** |
| Tool approval | **Allow once**, **Always allow this tool** or **Don’t allow** |
| Question open in a CLI | **Open and answer** opens the session |

The number next to **Inbox** in the sidebar counts the questions you can answer. Sessions that
failed or are waiting for your next message are listed below and are not counted, because no agent
is stuck there.

Below the questions:

- **Running or starting**: your sessions at work, with a link to the paused ones.
- **Your turn**: the agent has finished its turn and waits for your next message.
- **Finished since yesterday**: ended sessions, failed ones with their reason.
- **Shared with you** (Enterprise).
- Older failed sessions are folded into one line. **See what failed** lists them; **Remove** shows
  exactly which sessions it would delete and asks once more. Their conversations and files are
  deleted too.

The page refreshes every few seconds and right after you answer. Something answered elsewhere
disappears; if you answer it at the same moment, you are told it was *already answered elsewhere*.

### In the session

A decision also appears in its session: above the conversation, and on a phone as a sheet at the
bottom in the place of the message field. **Later** on that sheet brings the message field back; the
question then waits in one line as **Review question**. A question that arrives while you are typing
on a phone starts as that line, so it does not take your field away. A link from Telegram or Slack
opens the session with the request.

When touch is your primary input, you get larger tap targets, even on a tablet. Enter sends your
answer and Shift+Enter starts a new line. The field grows as you write.

### Keyboard
On desktop the Inbox highlights the first question when the list opens. On a phone or tablet
with touch as the primary input, the list opens without a highlight. With a keyboard connected,
Tab to the list or use an arrow key to show the selection. A number pressed before the list
has focus highlights the question without answering it.

When the list has focus:

| Key | Action |
| --- | --- |
| `j` / `k` or ↓ / ↑ | Move between cards |
| `1` … `9` | Choose that option of a decision |
| `t` | Answer a decision in your own words; Escape goes back to the list |
| `a` / `A` / `d` | Allow once / always allow this tool / don’t allow |
| `o` or Enter | Open the card's session |

Shortcuts are ignored while you type, so digits in your answer do not choose an option. You can also
reach the field with Tab, after the last option. Tab also stops at a text that is longer than its box, so
you can scroll it with the arrow keys. The card you tab into becomes the selected one.

## In Telegram and Slack

When you have [Telegram](/chat#telegram) or [Slack](/slack) linked, a decision is posted there
too, in the session's conversation or your direct messages. Tool approvals go to the same place.

- **Telegram:** one button per option. To answer in your own words, *reply* to the message.
- **Slack:** one button per option. To answer in your own words, press
  **Answer in your own words…**, which opens a small form. If the decision was posted as a message of
  its own, outside a session's thread, you can also reply in that message's thread.

A decision that asks for a strict choice shows only its option buttons there too; a typed reply does not answer it.

Normal replies in a session's Slack thread always go to the agent and never answer a decision, so you
can ask "show me the logs" before you decide. If you reply to a decision that is already closed, you
are told so and nothing is sent.

The first answer counts, wherever it is given. Once a request is answered, expires or is
withdrawn, every copy in the web app, Telegram and Slack says how, and its buttons disappear.
Signal shows the request with a link to answer it in the web app.

A Telegram group linked to your account answers as you: anyone in the group can press the buttons.

## Who can answer {#who-can-answer}

| | Decisions | Tool approvals | Questions open in a CLI |
| --- | --- | --- | --- |
| **Owner** | Answer | Answer | Listed |
| **Collaborator** (Enterprise) | Answer | Not listed | Listed |
| **Viewer** (Enterprise) | See, cannot answer | Not listed | Not listed |

Tool approvals stay with the owner: allowing a tool call changes what the session may do with the
owner's credentials. A decision is the agent's question to a person, which a Collaborator, who can
already type into the session, may answer too.

## History

Every decision keeps who answered, what, when and where (web app, Telegram or Slack). The
session's decisions are listed by `GET /api/sessions/{id}/decisions` for anyone who can see the
session. They are deleted with the session.

## Limits

- At most 5 open requests per session.
- A question of up to 500 characters, up to 10 options of up to 100 characters each.
- Context and typed answers of up to 4,000 characters. Telegram and Slack show the first 1,200
  characters of the context.
- A longer typed answer is not cut: the web app counts the characters and sends it once it is short
  enough.
- A deadline of at most one week.
- Questions inside a CLI (such as Claude Code's own question dialog) are answered in the
  session, not in the Inbox.
