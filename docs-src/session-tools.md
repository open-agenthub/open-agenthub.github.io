# Built-in tools inside a session

Every session comes with a few built-in MCP servers, so the agent can work with the hub
itself. It can start and manage child sessions and message other agents. It can also clear
its own context, change provider accounts, ask you for secrets, run helper containers and
request network ports. You do not configure any of this. The tools show up in the agent's
tool list like any other MCP server.

**Edition:** Community, plus Enterprise for sessions shared by other users · **Who:** the
agent in a session, acting for the session owner

## The built-in servers at a glance

| Server | What it is for | More |
| --- | --- | --- |
| `agenthub_sessions` | Child sessions, agent messaging, context clear, accounts, secrets, helper containers | this page |
| `agenthub_network` | Asking for extra network ports | [Network ports](/network-ports) |
| `agenthub_files` | Files the agent shares with you, attachments, project files | [Files](/files) |
| `agenthub_browser` | The integrated browser | [Browser](/browser) |
| `skill-library` | The shared, versioned skill library | [Skills](/skills) |

All five packaged runtimes include `agenthub_files`, `agenthub_network`, `agenthub_sessions`,
`skill-library` and `agenthub_browser`. Older Cursor images lack the [integrated browser](/browser).
If the built-in tools in Cursor report a connection failure, update the session runtime
and try again. AgentHub's own servers need no approval. Approve a server only if you
know where it comes from.

Cursor also reads `.cursor/mcp.json` in your repository. An entry there with one of the names above takes the place
of AgentHub's server, and Cursor asks before it loads it. Rename the entry in your file, then restart the session.

OpenClaw got `agenthub_sessions` and `agenthub_browser` with
[#439](https://github.com/open-agenthub/open-agenthub/issues/439); an OpenClaw session started
from an older runtime image has neither of the two. OpenClaw lists them under `openclaw mcp list`
in its terminal.

In Cursor sessions, `agenthub_files`, `agenthub_network`, `agenthub_sessions` and `skill-library` could not
connect before 1.40.0. If they report a connection failure, the session still runs an older image: choose
**Update now**, or pause and resume it.

**Scheduled sessions** get none of the `agenthub_sessions`, `agenthub_network` and
`agenthub_browser` tools. `agenthub_sessions` is on by default. Operators can turn it off
with the chart value `spawnMcpEnabled: false`, which also removes the helper container tools.

## What agents know about AgentHub

A new session's agent is told about these tools without you having to mention them. The note
tells it when to use the [browser](/browser) for a web page or a sign-in, to ask for a credential
with `secret_request` instead of asking you to paste it into the conversation, to show its
results with `present_file` in [Files](/files), and to ask for a [network port](/network-ports)
when a connection is blocked. Whether a model then uses the tools on its own was not measured.

It learns this in two ways:

- **A short note in its system prompt.** A few lines, headed "AgentHub session", list the
  built-in servers this session actually has and when to use each. A server that is switched
  off, blocked by the [MCP sharing policy](/mcp-servers) or not shipped in the runtime image is
  left out, so servers omitted by these configuration checks are not listed. The runtime or a policy can
  still refuse a call later.
- **Instructions from each server.** `agenthub_browser`, `agenthub_sessions`, `agenthub_files`
  and `agenthub_network` describe when to use them, in the way MCP lets a server describe
  itself. Agents that support this show it to the model once the server is connected.

Your own **System prompt** follows the note, unchanged. This does not guarantee that the model
follows either instruction; use the supported [MCP restrictions](/mcp-servers) when you need to
block a tool.

Limits:

- **OpenClaw** includes the note and your own system prompt in its model request (from 1.29.0),
  but does not pass the servers' instructions to its model.
- **Cursor** receives the note as an always-applied rule; whether Cursor shows server
  instructions to its model has not been verified.
- The note is added when the session starts or resumes. A session that is already running
  gets it at its next resume.

## Child sessions

| Tool | What it does |
| --- | --- |
| `session_create` | Starts a child session (details below) |
| `session_list` | Lists this session's direct children |
| `session_get` | Reads one session by id |
| `session_wait` | Polls a session until it has `Succeeded` or `Failed`, or until a timeout (at most 24 hours) |
| `session_pause` | Saves and pauses a running session. |
| `session_resume` | Requests a restart of a paused or failed session. |
| `session_delete` | Deletes a descendant session: pod and record. Its own children are not deleted. |
| `session_convert` | Turns a finished or paused autonomous descendant into an interactive session that a person can take over |

`session_create` starts a **Claude**, **Codex** or **Cursor** child. The default mode is
**Interactive** so a person can watch and answer questions. New sessions run tools
without asking unless auto-approve is turned off. Pass `autoApprove: false` to review
tool requests. Make sure someone can respond if the child is **Autonomous**.
See [Auto approve](/auto-approve).

The child joins its parent's project and gets the same MCP servers, unless the call names
some of them. It cannot be given a library server the parent does not have, see
[Child sessions and MCP servers](/mcp-servers#child-sessions). It can also be given:

- repositories, where a repository on a host the parent already pushes to gets the same
  Git provider, so the child can push;
- the provider login and Git tokens to use;
- a subset of the parent's secrets (`secretIds`);
- CPU and memory requests and limits, within the instance limits;
- a self-delete timer such as `"12h"` (`autoDeleteAfter`);
- `accountFailover: "off"`, to keep it on its account when that account hits a usage limit.

Whether a child uses a repository's own MCP servers, hooks and plugins depends on its parent and on
[what you allowed](/repository-settings#sessions-that-an-agent-starts).

From version 1.48, `session_convert` keeps the conversation for Claude, Codex, OpenCode and OpenClaw. Cursor starts a new
conversation in the same workspace. It fails while the session is running or when the session
is not autonomous.

### Which sessions an agent can reach

Among its owner's own sessions, an agent can list, read and message:

- itself;
- every session in the same project;
- its parent chain (parent, grandparent, …);
- its descendants (children, grandchildren, …), in any project.

`session_delete` and `session_convert` work only on the session's own descendants. The agent
never reaches another user's sessions, except shared ones in the Enterprise Edition (below).

## Pause and resume

Ask an agent to pause a child session when it has finished its turn, or resume
one that needs to continue. Give a reason. Open the target session's actions menu
to see who requested the change, when and why.

These tools work in all editions. A session can act on its descendants and on
other sessions in the same project. Both sessions must belong to you. Sharing
a session does not grant this permission. An agent cannot pause itself or
control a routine. External MCP clients act as their authenticated owner and
can target that owner's sessions without a calling session.

In **Project settings → Session controls**, clear **Allow agents to pause and
resume your sessions in this project** and save to turn this off. The setting is
on by default. Both projects must allow the action. Outside a project there is
no switch, so a parent can still manage its descendants.

**Pause** waits up to 30 seconds for an idle turn. If the agent cannot confirm
that it is idle, decide whether to allow an interruption with `interrupt=true`.
Even then, the current session must save successfully before it can pause.
Pausing stops background processes. For an autonomous task, the agent must
request an interruption and only you can resume it afterward. The agent can
check the mode with `session_get`.

An autonomous restart sends the original task again. An agent may retry it
only if AgentHub can confirm the task never started. Once you convert it to
an interactive session, the interactive rules apply.

**Resume** needs a saved conversation unless AgentHub can confirm that a failed
first start never reached the agent. After three resume attempts within an hour,
including failed attempts, check the session yourself. The limit applies across
callers for that session.

If you paused the session, a calling session must ask you before resuming it.
Only you can approve. **Allow one resume** applies to that pause for ten minutes
after you answer. A change of owner or project cancels the request. Older pauses
and pauses made through the script API also need your approval. For an external
client, resume the session yourself in AgentHub.

## Messaging other agents

| Tool | What it does |
| --- | --- |
| `agents_list` | The agents this session can reach: id, title (the agent's name), description, phase. Marks the session itself. |
| `agent_send` | Sends a message or task of up to 4,000 characters. `to` is a session id or a unique title. |
| `agent_inbox` | Fetches new messages, up to four per call. `waitSeconds` (up to 60) waits for new ones. |

If a session fails or takes a long time to start, ask the coordinator to check
`agents_list` or `session_get`. For sessions under the same owner, `startProblem`
explains the problem and suggests an action. For example, check the repository
address and access after a clone failure. The time in `since` is when the hub
first noticed the problem. It can be unknown for older sessions. A true `retry`
means a later start may help. False means to wait or fix the cause first.
An unknown value means the hub cannot recommend a retry.

The parent receives one inbox message when a child fails or has been waiting
for a suitable machine for two minutes. If the wait turns into a failure,
the failure replaces an unread wait. If the parent already received the wait,
the failure arrives separately. Check `session_get` for the latest status.
If automatic recovery gives up after a cluster problem, the parent gets a message
and can see why the session is paused and when to resume it.
The tools keep the existing access rules in both editions. A shared session
in Enterprise keeps its limited view.

For a normal message, call `agent_send` with the destination and message text. The
receiver’s runtime determines when it picks up the message. Two flags change the timing.

- **`priority: true`** requests delivery during the current turn.
- **`interrupt: true`** asks to stop the receiver's current work before delivery.
  It implies `priority`.

The result's `deliveredVia` says where the message ended up:

| `deliveredVia` | Meaning |
| --- | --- |
| `inbox` | Stored. The receiver reads it with `agent_inbox`. A priority message also ends up here when it could not be pushed, for example because the receiver is not running. |
| `injected` | Typed or written straight into the running agent |
| `mod` | Handed to Claude Code's fleet mod, which adds it to the running turn or submits it as the next prompt |
| `next_turn` | Queued for the next turn, which can start immediately at an idle prompt |

From 1.52, `agent_send` includes a `deliveryNote` for `mod` and `next_turn`.
A plain message accepted by the mod can wait until the current turn ends.
If it is urgent, use `priority: true` when sending. A running tool may still
have to finish first. An interruption request does not guarantee that the
work has stopped. An answer is the only proof that it was read.

In Community and Enterprise, a normal message sent to an interactive Claude Code
terminal with the updated runtime and hub waits in the hub while the agent works.
The sender sees `next_turn`. The agent can call `agent_inbox` during the turn, or
you can type `/inbox` in the terminal. Otherwise the next idle prompt picks up
the message. A message taken from the inbox leaves the queue.

The session owner can open **⋯ → Message queue**
and choose **Send now** to deliver a waiting message during the turn. Use
**Interrupt and send** only if you want to stop the current work first.
A Viewer cannot send, and a Collaborator cannot push another owner's messages.

A restart before pickup leaves the message waiting. If the runtime stops just
after pickup, check the conversation before sending again. Older runtimes may
report `mod` while a normal message is still waiting inside the session. Restarting
can lose those messages. Finish pending work before updating.

In both editions, an interactive Codex or OpenCode session can pick up a normal
message as soon as its empty prompt is ready, including after **Resume** or automatic
recovery. You can leave the terminal closed. You don’t need to press Enter or use priority.
If the agent is working, the message waits for the turn to finish. A draft or an open
menu can delay delivery so the message doesn’t overwrite your input.

In autonomous sessions and routines, only Claude Code takes `priority` and `interrupt`. With the
other agents nothing is stopped: the message waits in the inbox, and the sender gets `inbox`
with the reason `non_interactive`. Delivery
doesn’t guarantee that the receiving model acts on the message.

### The ✉ Messages panel

The **⋯ → ✉ Messages** entry in a session's bar shows a badge with the messages its agent
has not received yet. The panel lists them by kind (message, priority, interrupt), sender
and time. While the session is live you can send it a message from there yourself.
Dismissing a tile only hides it in your browser. The agent still receives the message.

## Context, accounts and secrets

| Tool | What it does |
| --- | --- |
| `context_clear` | Clears this session's conversation after the current turn and starts the new one with a handover the agent writes (`followUp`, up to 16,000 characters). Applies only to the session itself. |
| `account_status` | Which provider account this session or a descendant runs on, whether it is at its usage limit, and your other stored accounts for the same provider |
| `account_switch` | Moves this session or a running descendant to another stored account. The agent restarts with that login and resumes its conversation. |
| `secrets_list` | Names this session's secrets and where to find each, as an environment variable or a file in `~/.secrets`. Never the values. |
| `secret_request` | Asks you for a secret the agent needs. You enter the value in the web app. The agent never sees it in the conversation. |
| `decision_request` | Asks you to decide: a question, options, context, urgency and an optional deadline. You can also answer in your own words, unless the agent sets `allowText` to false. Waits for your answer and returns it with who answered. See [Inbox](/needs-you). |
| `decision_wait` | Keeps waiting for a decision that was still open when `decision_request` returned |
| `decision_cancel` | Withdraws a decision request the agent no longer needs |

The Workspace keeps earlier turns above a **Conversation cleared** line, and memory and
skills stay. `context_clear` works with Claude, Codex (`/clear`) and OpenCode (`/new`). Not
tested: the full `context_clear` flow with OpenCode.

`secret_request` waits up to 30 minutes for your answer (10 by default). A file secret
appears in the running session. An environment variable is set only from the next start.
See [Secrets](/secrets).

## Helper containers

With `container_run` the agent starts a helper container next to the session, for example a
database, a queue or a service under test. `container_list`, `container_logs` and
`container_stop` manage them.

- A helper never has more rights than the session: it runs as uid 1000 (root only if the
  session runs as root), with no capabilities, a read-only root filesystem except `/tmp`,
  and no Kubernetes access.
- Its declared ports are reachable only from the session and its other helpers, at the
  `host` name `container_list` returns. The session's network rules apply to the helper too.
- Data lives in temporary volumes. Pausing or deleting the session deletes every helper.
- Operators set the per-session quota, allowed registries and size limits under
  `sessionContainers.*` in the chart, or turn helpers off with
  `sessionContainers.enabled: false`. Helper containers need Kubernetes 1.30 or newer.

## Network ports

The `agenthub_network` server has two tools. `port_request` asks you to open a port on the
instance allowlist: outbound (`egress`), or from the session browser to a server in the pod
(`browser_to_agent`). The call waits for your decision. `port_list` shows the ports already
opened. See [Network ports](/network-ports).

## Sessions shared by other users (Enterprise)

With the Enterprise Edition, `agents_list` also lists sessions other users shared with the
session's owner by name, directly or through a project share, with the access role. The
owner's own share rules apply, and they are checked again on every call, so a revoked share
stops working at once.

| Role | `agents_list`, `session_get`, `session_wait` | `agent_send` |
| --- | --- | --- |
| Viewer | yes, a reduced status without prompts or settings | no |
| Collaborator | yes, a reduced status without prompts or settings | normal priority only |

Priority and interrupt are refused for another user's session. Normal messages to a shared
terminal session wait in its inbox. Legacy chat sessions reject normal `agent_send` messages
even when both sessions have the same owner. Open the conversation as the owner or a
Collaborator to send the message there. Delete, convert, account switching, context clear, secrets and helper
containers never work on another user's sessions. Each message to another user's session is
recorded in an audit log with the sender, the receiver and the time, but not the text. Share
links do not appear in the in-session tools. For explicit link tools in an external client,
see [MCP](/mcp#use-a-share-link).
