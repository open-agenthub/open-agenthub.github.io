# Questions and approvals

An agent stops and waits for a person in two situations. It **asks a question**: a choice or
some free text, such as which of two approaches to take. Or it **asks for permission** to run a
tool. This page explains where both appear, who can answer, and how to reduce the interruptions.
An agent can also ask you to make a decision with `decision_request`. Those decisions, approvals
and questions of all sessions are collected in the [Inbox](/needs-you).

**Edition:** Community · **Who:** the session owner answers permission requests. A Collaborator
on a [shared session](/sharing) (Enterprise) can answer questions too, but not permission
requests. Members of a linked Telegram group can answer from the chat (see [Chat](/chat)).

## Questions from the agent

When Claude Code, Codex or OpenCode asks a question with choices, the Workspace shows it in full,
with its options:

- Click an option to answer.
- An option such as *Type something* opens a text field: write your answer and send it.
- A multi-select question ticks options one by one and moves on with its own step button; at the
  end, **Submit answers** sends them. OpenCode shows a review of your answers first.
- If the question cannot be shown as buttons, the Workspace says so, and **Open terminal** opens
  the agent's console to answer there.

While a question is open, the session gets a **?** marker in the sidebar, with the question as its
tooltip, and its status reads **Question open**. The Inbox lists it, and
the session list can be filtered by **Question open**. The marker disappears when the question is
answered or cancelled, at the end of the turn, when the context is cleared and on a restart. A
session that has simply finished its turn and waits for your next message shows *The agent is
waiting for your reply* instead, without a marker.

A question in a session you can only view does not count as needing you.

::: tip Not every agent asks this way
Cursor emits no question events, so its questions appear only in its terminal and get no marker.
The marker was checked with Claude Code and Codex; OpenCode uses the same question events.
:::

## Permission requests

In an Interactive session, a tool the agent wants to run raises a permission request. In the
Workspace it stands right above the composer, in the warning colour. For Claude Code it shows the
tool, the agent's description and the whole command, path or address; a long one scrolls inside
its box. For the other agents it names the tool and the kind of request.

| Button | Effect |
| --- | --- |
| **Allow** | Runs the tool this once |
| **Always allow** | Runs it and allows that tool for the rest of the session |
| **Allow everything** | Asks for confirmation, then turns on [auto approve](/auto-approve) for the session and answers this request |
| **Deny** | Refuses the tool; the agent is told and continues |

Once you decide, the row leaves a single line in the conversation, such as *Allowed · The agent
wants to use Bash. — npm test*. These lines exist only in the browser tab where you decided; after a
reload they are gone.

Only the session owner gets the buttons; a Viewer or Collaborator sees no approval rows.

The same request is sent to your linked [Telegram, Signal](/chat) or [Slack](/slack) chat, where
you can answer it as well. Whichever answer arrives first counts. A request nobody answers expires
after its waiting period. If you interrupt the agent while a request waits, the request disappears with
the call within a few seconds; requests of agents in the background stay. Codex refuses an unanswered request and reports that the tool was
blocked; it does not open a second terminal approval menu. Other agents may fall back to a
terminal prompt in an Interactive session. In an unattended session the tool is not run.

Where requests are raised depends on the agent:

- **Claude Code, Codex and OpenCode** ask AgentHub on every tool call, so switching auto approve on
  or off takes effect in the running session.
- **OpenCode** also follows a `deny` at the top level of `permission` in your own or the repository's
  `opencode.json` (from 1.47.0), even with auto approve. A rule in an agent definition comes
  after it and can allow the tool again. AgentHub's permission rules still apply. An `ask` there
  changes nothing, because AgentHub asks already. Until AgentHub's permission plugin has loaded,
  OpenCode has no model and does nothing. With a value other than `allow`, `ask` or `deny` in
  `permission`, OpenCode does not start to work.
- **Cursor** and **OpenClaw** read the auto-approve setting once at start; changing it needs a
  restart.
- **OpenClaw** cannot ask. Without auto approve it runs the commands on the session's list and
  refuses the rest, in every mode. See [OpenClaw without auto approve](#openclaw-without-auto-approve).

### OpenClaw without auto approve

From version 1.50, AgentHub writes the rules anew before every start of OpenClaw and checks every
tool call while it runs. In a session without auto approve:

- Only the commands on the session's list run. The list counts by program: `git status` allows `git`.
  From version 1.52, `npm` and `python3` on the list work too. For `awk`, list `/usr/bin/mawk`. `npx` does
  not work: list the program it would start, or use a script with `npm run`.
- The agent's file tools write only in the project, in its own notes, in skills, and for temporary
  files in `/tmp/work` and `~/tmp/work`. From version 1.51, sub-agents name the full path of a file they
  write.
- From version 1.51, the agent cannot give a command its own variables (`env`). Set what a command
  needs, for example `CI=1`, as a variable of the session.
- Your own [MCP servers](/mcp-servers) start in an empty folder. Use full paths in their arguments,
  not `.` or `scripts/server.js`. The terminal names a server with such a path.
- Your own plugins and hooks, and settings in `openclaw.json` that can start something, are set
  aside. They come back when you turn on auto approve.
- OpenClaw uses its own engine, not the Codex add-on. With auto approve the add-on is used.
- Only variables whose names end in `_API_KEY` are loaded from `~/.openclaw/.env`. Other entries
  are set aside and come back when you turn on auto approve. If you need one of them, add it as a
  session secret.
- Models that run in another agent's command line (`claude-cli`, `google-gemini-cli`) do not start.

With auto approve, nothing of this applies, and commands run without a question, also in an
interactive session. A change counts after you pause and resume the session.

Good to know:

- An allowed command may do everything that program can do. If you allow `git`, you also allow the
  programs that Git starts from a repository's settings.
- Keep MCP servers and allowed programs outside the project. The agent can change files in it.
- If `openclaw.json` cannot be read, or has comments, it is kept as `openclaw.json.unreadable` and
  not used. A `.env` that cannot be read or merged without doubt is kept next to it as
  `.env.unreadable` or `.env.replaced`. The terminal names these files. Delete them if you do not
  need them: they can contain keys.

### When Claude Code asks in its terminal

Sometimes Claude Code opens its own permission prompt, even with [auto approve](/auto-approve) on. The
Workspace then shows **The agent needs your approval** with the command, the reason and the same
choices as the terminal, so you can answer without opening it. The usual reasons are:

| Reason shown | What it means |
| --- | --- |
| *A hook in this session's agent settings asks for confirmation* | A hook in your own or the project's Claude Code settings wants a person to look at this command. Auto approve does not answer for it. Change that hook if you do not want the question. |
| *Open AgentHub could not be reached …* | The server did not answer for five minutes, so nothing could be approved automatically. You can decide here. The session keeps asking the server; see [below](#when-open-agenthub-was-not-reachable). |
| *Open AgentHub got no answer to this request in time* | Nobody decided while the request was waiting. |

Another text there is Claude Code's own reason. When AgentHub cannot
prove that the command it knows is the one on the screen, the card shows the lines of the terminal
instead, for example for file changes and for long lines.

If a command is longer than the terminal, the card says how many lines are missing. Read all of it
before you allow it: **Page Up** and **Page Down** on the card scroll through it, also on a phone, and
**Show the answers** goes back to the choices. **Cancel** refuses it at any time.

If a call has more than a command, path or address, the card shows every value in a box of its own and
says at the top how many follow. Session secrets are masked. A very long request is shortened, and the
card says so. **This may be only part of the request** means that the card cannot confirm that it shows
all of it, usually because the session still runs an older image: restart the session, or read the request
in the terminal before you allow it. Characters that you could not see, or that
change the reading order, are written out, for example `<U+200B>`.

When Claude Code asks for approval in the terminal, the [Inbox](/needs-you) shows *Approval waiting in the
terminal*. Open the session to review the request there. The notice goes away when the dialog is answered.
After a lost connection it can take a refresh to reappear, and after a runtime stops it can stay for up to
30 seconds plus a refresh.

People who can only view the session always see the terminal's lines. Someone with write access can
answer this prompt, as in the terminal.

Sessions started before the update show the terminal's lines until they are restarted.

#### When Open AgentHub was not reachable

During an outage, for example an update of the server, Claude Code, Codex and OpenCode repeat an approval
request for up to five minutes and use the decision when the connection returns. Press **Esc** in the terminal to
cancel the wait.

After five minutes:

- **Claude Code** shows its own question. You can answer it. Meanwhile the session goes on asking, and the Workspace says
  *AgentHub could not be reached. Still trying.* Once the server answers, its decision counts:
  auto approve, an **Always allow** or your answer in the web app or chat closes the question, and the agent makes the
  call again. A refusal closes it as well. Whoever answers first counts.
- **Codex and OpenCode** refuse the call and tell the agent why. Ask the agent to try again.

A missing answer never counts as permission. If a hook or rule of the project asks for confirmation, that
question is still yours. If the agent changes the call when it repeats it, you are asked again.

### Codex permissions

Codex uses the session container as its execution boundary. Interactive sessions run commands
without an additional CLI sandbox, so you do not need to approve running a command "outside the
sandbox" in the terminal. Answer tool permission requests in the Workspace with **Allow** or
**Deny**, or in a linked chat. The session's tool policy still applies, and changing
[auto approve](/auto-approve) takes effect while Codex is running.

AgentHub is the approval surface for Codex. Interactive Codex normally waits up to **30 minutes**
for your answer; an administrator can shorten that runtime window. Unattended sessions retain
a four-minute wait. If nobody answers in time, the tool result says so and you can ask the agent
to try again.

An unanswered request or an unavailable approval
service blocks the tool instead of handing the decision to another terminal menu. An interruption of the
service is bridged for up to five minutes; a long one shortens the time you have to answer. If approval still
cannot be reached, the tool result explains that it was denied and can be retried. Ask the agent
to try again once the service is available. Agent questions with choices still appear
as questions; disabling native tool approvals does not answer those for you.

This applies to Community and Enterprise sessions. Permission buttons are for the session owner;
a shared-session Collaborator cannot approve tools. After upgrading to a runtime containing this
change, restart an existing Codex session so it uses the new permissions settings. Do not switch
Codex's native permissions mode to work around an AgentHub denial.

### Requests that come from AgentHub itself

Two other kinds of request appear in the same place:

- **Network ports:** *The agent asks to open network port …* when the agent wants to accept or make
  a connection on a port that is closed by default. See [Network ports](/network-ports).
- **Secrets:** when the agent asks for a secret with `secret_request`, you enter the value right there; it
  does not go into the conversation. See [Secrets](/secrets#when-an-agent-asks-for-a-secret).

### The account email check

**Edition:** Community · **Agent:** Claude

AgentHub checks Claude's web tool calls and the shell commands it recognises as able to reach
the network for the known email address of the signed-in Claude account, also percent encoded
(`%40`), before the command runs. When it detects the address:

- **Interactive session without auto approve:** you get an approval request in the Workspace and
  in chat, with the address shown as `[account email]`. The command runs only if you allow it,
  even when Bash is on the session's allow list or you chose **Always allow** for Bash
  before. **Always allow** on this request applies to sending the address only, not to
  every later Bash command.
- **Autonomous and scheduled sessions, and sessions with auto approve on:** the call is refused.
  The agent is told that sending the address needs a person's approval and carries on without
  it. Auto approve is not consent to share the address.

From release 1.37.1 on, AgentHub makes this check itself. Earlier releases relied on Claude Code's
own question, which newer Claude Code versions no longer ask. Claude Code still refuses on its own
when the address is used as a client's identity, for example in a User-Agent.

Limits: this check is not a general block on sending personal data, and other approval rules
still apply. It sees the tool call itself. It does not see an address that a script reads
from a file or an environment variable while it runs.

## Fewer interruptions

- Use **Always allow** for tools you approve over and over.
- For unattended work, give the session an allow list under **Developer settings** in the
  [New task page](/sessions#tool-policy-for-unattended-sessions).
- Turn on [auto approve](/auto-approve) for a container you would hand over anyway.

## Related pages

- [Auto approve](/auto-approve)
- [Workspace](/workspace)
- [Chat: Telegram and Signal](/chat)
