# Sessions

A session is one coding agent working in its own pod in your cluster, with its own workspace,
network policy and credentials. This page covers creating a session, the choices in the
**New task** page, and what you can change while it runs.

**Edition:** Community · **Who:** the session owner. People a session is
[shared](/sharing) with (Enterprise) can watch or type, but cannot change its settings.

## Session modes

| Mode | What it does | Typical use |
| --- | --- | --- |
| **Interactive** | You watch the agent and reply to it, in the [Workspace](/workspace) or the terminal. | Pairing, exploratory work |
| **Autonomous** | Works through the **Task** on its own and ends when it is done. | A well-described task you hand off |
| **Scheduled** | Runs the task on a cron schedule in a time zone you choose as a Kubernetes CronJob. Each run works like an autonomous session. | Nightly dependency updates, reports |

## Stop a run

From 1.51, open the conversation of a task working on its own or a running routine.
Choose **Stop run** next to the activity line and confirm. Owners can do this in both
editions. In Enterprise, a signed-in Collaborator can also stop the run. Viewers and
people using a share link cannot.

Only this run ends. A routine keeps its schedule. You cannot continue the run from the
point where you stopped it. AgentHub keeps the files and conversation saved so far,
but the last output may be missing. Stopping does not undo changes the agent already made.

After the stop is confirmed, the conversation and session list say **Stopped by**
followed by the name of the first person who asked, even if someone else retried the stop.
If you receive completion messages in chat, the message
also names that person. If the run finished on its own first, you see its usual result.

If AgentHub asks you to update the session runtime, the running image is too old for
**Stop run**. You can still try **Ctrl+C** in the terminal. The agent may report that as a failure.

## Scheduled sessions

A scheduled session is called a **routine** in the web app. **Routines** in the sidebar lists yours;
**New routine** creates one. You can also choose **As a routine** on [New task](#the-new-session-dialog).

Pick how often it **repeats** (every day, Monday to Friday, one day of the week, the first of the
month) and the **time**. For anything else choose **Other (cron expression)** and enter a five-field
expression. A routine cannot be saved without a time. **Time zone** starts with your browser’s zone. Type a city to search,
then select an IANA name such as `Europe/Berlin`. Check **Next run** before saving.
For example, Monday to Friday at 08:00 (`0 8 * * 1-5`) is scheduled for 08:00 Monday through Friday in Berlin, both in
summer and in winter. Viewers in another time zone also see their local time.

The owner can change either field in **Edit session**. The zone stays with the session
when you travel. Changing the zone keeps the hours and weekdays you entered, so the actual run time moves;
check **Next run** before saving. To move an
older 07:00 UTC task to 08:00 Berlin time, change **both** the hour and the zone. Changes
apply to future runs. To change the agent, billing, policy, system prompt or runtime settings,
[duplicate the session](#duplicate-a-session) with the new values and delete the old one.

### When a routine has no schedule {#missing-schedule}

A routine only runs while the cluster has a schedule for it. If that is missing, because the hub stopped while it
saved the routine or because somebody removed the schedule in the cluster, the lists say **No schedule** and the routine shows
**This routine has no schedule and does not run.**

**Create schedule again** puts it back. The button is there for the owner. Collaborators see whom to ask, and viewers see the
text only.

- It then runs at its usual times; a message names the next one. If somebody had suspended the schedule in the cluster before, it
  is active again.
- It uses the access you have now. If a secret, a sign-in, the project or an MCP server it needs is gone, you get
  the reason and no schedule is created. Put it back, or create the routine again without it.
- If the routine was being moved to another project, it belongs to the project shown in the list.
- If the routine was created with its own API sources and the hub stopped before saving all of them, create it as a new routine. For
  routines from before this feature the hub cannot tell, and asks you to check the sources.

If the cluster does not answer, the list shows no such notice: it is then not known whether the schedule is there.
This works the same in every edition.

### Browser

A routine can use the [integrated browser](/browser) if you turn on **Let this routine use the browser**. Every run
then starts with a new browser that is signed out everywhere. See [Routines in the browser](/browser#routines).

### The task of a scheduled session

Before its first run a scheduled session has no conversation yet, so the task it will run is shown
where you look at the session:

- on the **Session is waiting for its schedule** notice under the conversation, and
- in the session details of the **⋯** menu in the session bar.

Long tasks show their first lines (three on a desktop, two on a phone); **Show all** opens the rest.

The owner can change the task in **Edit session → Task**. The new task applies from the **next
scheduled run**; a run already in progress finishes with the task it started with. A scheduled
session always needs a task, so the field cannot be saved empty. API and MCP callers change it
with `prompt` on the session update (`PATCH /api/sessions/{id}`, the `session_update` tool); only
scheduled sessions accept it.

People the session is shared with ([sharing](/sharing), Enterprise) and share links do not see the task on the notice or in the
details, and cannot change it. They see what the session does once it has run, in its conversation.

A time skipped when clocks move forward may have no run that day. A time that occurs twice
when clocks move back may run twice. Choose a time outside that interval for a once-daily
task. The next run is an estimate. A previous job still running or an unavailable cluster
can delay or prevent it.

Existing schedules keep `Etc/UTC`. REST and MCP callers can pass `timeZone` alongside
`schedule`. Omitting it on creation selects `Etc/UTC`. Omitting it on an update preserves
the saved zone. Session reads return the zone and the next planned instant (`nextRunAt`) in UTC.

## Agent and billing

Choose the agent per session: **Claude** (Claude Code), **Codex**, **Cursor**, **OpenClaw** or
**OpenCode**. An administrator can restrict which agents are offered (Enterprise, see
[Administration](/admin)).

**Billing** is independent of the agent and of the mode. **New task** and a new routine start with
**Subscription**. Only if an API key and no subscription sign-in is stored for the chosen agent, they
start with **API key**. What you choose yourself stays. The line next to **Start task** names the
billing; check it before you start, because a key costs money per use. A stored key or sign-in is not
tried at this point.

The task starts with the agent and billing shown when you click **Start task**. If your hub does not
allow that agent, nothing is started and the page says so.


- **Subscription** uses your provider login. See [Provider login](/provider-login) for signing in
  and for choosing among several stored accounts.
- **API key** uses a key stored under **Settings → Credentials**. Only that key is given to the
  agent process. For OpenClaw you also pick which stored key it uses.
- **Own endpoint** points Claude, Codex or OpenCode at a self-hosted model server: enter the
  endpoint URL and the model name. See [Your own model server](#own-endpoint).

Below billing, **Model** sets the model the session starts on and lists the models the chosen
account offers. See [Choosing a model](/models).

### Your own model server {#own-endpoint}

A session does not need a cloud provider: Claude Code, Codex and OpenCode can use a model that runs in
your own network. Cursor and OpenClaw cannot. The server must offer the API that the agent speaks:

| Agent | API of the model server |
| --- | --- |
| Claude Code | Anthropic Messages, `/v1/messages` |
| Codex | OpenAI Responses, `/v1/responses` |
| OpenCode | OpenAI Chat Completions, `/v1/chat/completions` |

- **Key:** only if your server asks for one. Store it under **Settings → Credentials** as
  **Custom endpoint API key**.
- **Network:** sessions reach servers on ports 80 and 443. For a model server inside the cluster, or on
  another port, an administrator opens the way with the chart values `agent.modelEndpoints` or
  `agent.extraEgressPorts`.
- **No public address needed:** you can open AgentHub under an internal address or through a VPN.
  Telegram and Slack (Enterprise) need only outgoing connections. Their messages do pass through those
  services.
- **Not tested:** an installation without any internet access. The installation downloads images, and
  agents can make network requests of their own.

::: warning Credentials are visible to the agent
Whatever credential a session gets is readable by the agent and the tools it runs. Run only
repositories and prompts you trust while credentials are present.
:::

## New task {#the-new-session-dialog}

**New task** in the sidebar opens the page on which you describe what should get done. A task starts
a session.

1. **Describe it** the way you would to a colleague. Leave it empty to start a session and write in
   the chat. For a one-time task, [attach files or paste an image](/files#start-a-task-with-files)
   for the agent to read with your first message. Below it you can open the **System prompt**, for standing rules.
2. **Name** the session if you like, and choose a [project](/projects); the **?** next to it says what a project is. Without a name it takes the
   first words of the task.
3. **Agent, billing and model**: see [Agent and billing](#agent-and-billing).
4. **When**: **Now**, or **As a routine** for a [schedule](#scheduled-sessions). A routine has no
   [browser](/browser): it can read pages that need no sign-in, but it cannot click, type or sign in.
5. **Tell the agent to ask before it** sends or submits something, pushes to a repository, spends money
   or deletes something. All four start ticked.
6. **MCP servers**: tools and data the agent can use besides its own, see
   [MCP servers](/mcp-servers). Those of the project are listed here too.
7. **Developer settings**: the [secrets](/secrets) the session gets, repositories with their branch, and
   **Git access**. **Connect Git accounts and servers** opens
   [Settings → Connections](/connections) in a new tab; when you come back, your text is still there
   and a new account is in the list.
8. **Start task**. The line next to the button repeats when it runs, whether tools are approved
   automatically, how many rules are ticked and which account it uses; each part takes you to its setting.

What you have written stays when you look at another page, until you start the task or cancel it. Reloading
the browser clears it.

### Cancel a start, or lose the connection {#cancel-a-start}

**Cancel** works until the task has been sent to the hub, for example while a new project is being created.
Nothing is started then; a project that was already created stays. After that the page says that it is too
late and offers **Open session** or **Open routine**, where you can stop or delete it.

If the connection breaks while a task starts, the page asks the hub for about 15 seconds what became of it.
If it still does not know, press **Start task** or **Save routine** again: the same start never counts twice. If
you changed the task meanwhile and the first one had arrived, the page tells you and waits for another press.

After reloading the page during a start, the page opens the session if there is one. Otherwise it tells you that it is
not known yet, and asks again when you reload or come back to the tab. You can start the task again in the same tab: it
does not count twice. The text of the task is not kept.

- This works in the same browser tab and for up to 7 days. Closing the tab ends it: look in the session list
  before you start the task again.
- A routine can show that the cluster did not confirm its schedule. It may not run then. Press **Save routine** again on
  the same page. After that, the list tells you if it has [no schedule](#missing-schedule), and you can create it there.
- While a hub is being updated from a version without this feature, pressing again can still start a second session.
- It works the same in every edition, for everyone who can start sessions. Scripts can use it too: send a new UUID as the
  `Idempotency-Key` header with `POST /api/sessions`, and repeat the request with the same UUID and the same content.

### Examples, rules and more options

**Or start from an example** fills in a text with parts in [brackets]. Replace them: a routine is not
saved while one is left, and a task that starts now asks you once.

::: warning The rules are instructions, not a lock
They are added to the agent's instructions; **Adds to the instructions** shows the exact words.
Nothing technical stops the agent. To check tool calls before they run, turn off
[Auto approve](/auto-approve). In a routine nobody can answer, so there the agent is told to leave
such steps out and report them. The rules of a routine are fixed once it is saved.
:::

If the task and a rule contradict each other, for example "send it to the team", the page points it
out. It knows a few English and German words and can miss a wording.

**More options** at the end of the page has the other settings; in **Edit session** they
are under **General**. **Developer settings** starts open with a connected Git provider, otherwise closed.
Open or close it to remember your choice on this account in this browser. Closing the section keeps your
entries, and it says how many repositories and secrets are chosen. If a field in a closed section fails
validation, the section opens and focuses the field.

Scheduled sessions have fewer editable settings. You can still find automatic runtime
image updates under **Developer settings**.

| Field | Notes |
| --- | --- |
| **Session name**, **Description** | An empty name becomes the first words of the task. In **Edit session** the name is called **Title**. The description tells the other agents of the project what this one is for. |
| **Work on its own** | The agent works without waiting for you, and the session ends when the task is done (an **Autonomous** session). |
| **Agent** and **billing** | See [Agent and billing](#agent-and-billing). |
| **Interface** | What the session opens with: the conversation or the agent's own terminal. The default comes from **Settings → Interface**. |
| **System prompt** | Standing rules appended to the agent's own instructions in Interactive and Autonomous sessions, including OpenClaw, after a short note on the [built-in tools](/session-tools#what-agents-know-about-agenthub) this session has. |
| **Project** | Puts the session in a [project](/projects); **New project…** creates one on the spot. |
| **MCP servers** | Extra tools for the agent, see [MCP servers](/mcp-servers). |
| **Secrets** | Under **Developer settings**: which stored [secrets](/secrets) this session receives. |
| **Repositories** | Under **Developer settings**: one or more repositories to clone into the workspace, and which [git tokens](/git) the session gets. |
| **Auto-delete** | Delete the session on its own after a number of hours or days, counted from its start or from its last activity. See [Sessions that delete themselves](#sessions-that-delete-themselves). |
| **Allowed tools and commands** | Under **Developer settings**, for tasks that work on their own: the [tool policy](#tool-policy-for-unattended-sessions). |
| **Container image**, resources, **Run as root** | Under **More options**. |
| **Auto approve** | New sessions run tools without asking by default. Clear this before starting to review requests. |

### Tool policy for unattended sessions

Under **Developer settings**, Autonomous and Scheduled sessions take an allow list: built-in tools and
patterns, full MCP tool names, and shell commands (exact commands for Claude, command prefixes for
Codex and the others; Cursor has no shell list). Empty fields allow nothing in that category.

When **Auto approve** is on, the allow list is a head start, not a boundary: a tool that is not on
it becomes an approval request, which auto approve then answers. With auto approve off, a tool
outside the allow list waits for your approval in the web app or in [chat](/chat); if nobody
answers before the wait ends, it is denied. Check who will answer before turning auto approve off
for an unattended session. When API and MCP callers omit the choice, all modes use the instance default.
See [Auto approve](/auto-approve).

The hub's own tools that only read the session's state or clean up after it do not need to be on
the allow list: `agent_inbox`, `agents_list`, `session_list`, `session_get`, `session_wait`,
`container_list`, `container_logs`, `container_stop`, `secrets_list`, `account_status` and
`port_list`. A session that may start a helper container can therefore always stop it again and
read its own messages. Tools that let a session do more (`session_create`, `container_run`,
`secret_request`, `port_request`, `agent_send` and the others) still need an entry. A block under
**MCP security** in the [Share dialog](/sharing) applies to all of them.

An `mcp__…` name in the general tool list counts for every agent, as it does in the MCP tool list.

### Container image and root mode

**Container image** runs the agent inside your own toolchain image; the agent runtime and terminal
transport are copied in at start. The image must be glibc-based (Debian, Ubuntu, Fedora and
similar); Alpine is not supported.

**Run as root** lets the agent install system packages (apt, `npm -g`). The pod stays
unprivileged otherwise. An operator can switch root sessions off for the whole instance
(`agent.allowRootSessions`). Without root, the agent's root filesystem is read-only: it can write
to its workspace, `$HOME` and `/tmp`.

### CPU and memory

In both editions, the owner of a session other than a routine can set requests
and limits under **Edit session** → **More options**. Use **Memory request** for what a typical busy session needs.
The scheduler uses requests to decide how many sessions fit on a node. A low request
can put too many sessions together. A high request can leave a session waiting for space.

Set **Memory limit** above the request with room for short peaks such as a build.
For example, if work usually needs 1 GiB and builds reach 2 GiB, try a request of
`1Gi` and a limit of `3Gi`. Check again after a representative build.
**CPU request** also affects placement. At the CPU limit work slows down.
At the memory limit the session can stop. Leave a limit empty for the instance default.
Administrators set defaults and ceilings in [Chart values](/chart-values).

### When a session runs out of memory

The notice compares estimated use with the limit and says how long before
the stop the agent reported it. The estimate includes shared memory and leaves
out ordinary file cache. Reports normally arrive every 30 seconds during work.
Use can rise sharply between reports.

- **Limit probably reached.** Try smaller steps or select **Change memory limit**
  before **Resume**. At the hub maximum, ask an administrator about raising the ceiling.
- **Low estimate.** Memory use may have risen quickly or the machine may have
  run short. Select **Resume**. If it happens again,
  run fewer sessions together, raise the request to match normal use or ask
  an administrator to add memory. A higher limit alone does not reserve space.
- **Cause unclear.** Select **Resume**. If it happens again, ask an
  administrator to check the session limit and the machine running it. Older images, idle sessions
  and early stops can leave too little evidence to identify a cause.

## Changing a running session

Open **Edit session** from the session list or from the **⋯** menu in the session bar.

- **Title**, **Auto approve** and **Auto-delete** apply at once.
- **Switch account automatically at usage limit** applies at once (see
  [Provider login](/provider-login#usage-limits-and-account-failover)).
- **Image**, **Run as root**, resources and the **System prompt** apply at the next resume. For a
  change that needs it, the dialog offers **Restart now**: the session is paused and resumed, its
  state is saved and the conversation continues, but a turn in progress is interrupted.
- Repositories, git tokens, MCP servers and secret grants can be changed as well; the dialog says
  when a change needs a restart.

### Pause and Resume

**Pause** stops the session. **Resume** starts it again from the saved conversation.
From **1.39.6**, the hub requests a conversation save and checks it before stopping
where the running runtime supports it. Sessions started before the upgrade keep
their older runtime until their next restart. It can confirm a save only while
the agent is idle in **Workspace** view.

If the hub cannot confirm a new save, the dialog shows the time of the last
confirmed save, if there is one. Choose **Keep running** to protect recent work.
Switch to **Workspace**, wait for the agent to finish and try again. Choose
**Pause anyway** only if you can afford to lose work since the displayed time.
Without a previous save, the whole conversation may be lost.

The same save check applies when restarting to change resources or secret variables.
If you choose **Keep running**, the new settings apply at the next start.
The same question appears when you choose **Restart** after granting a requested
secret or **Pause and move** to move a session to another project.

A sudden eviction or node failure can interrupt the agent before it saves.
On sessions with temporary workspaces, push your changes or save them in [Files](/files)
before pausing.

### Check the conversation before restarting

Before you pause, update or restart a session you have used for a long time, look for the **⚠** indicator in the bottom bar. The session owner sees it, in Community and Enterprise, and only when there is something to report.

- **State not saved**: the runtime is holding back the conversation save. A restart now would continue from the last successful save, and later messages would be missing. If a sign-in is open, finish or cancel it and wait for the warning to clear.
  **Up to 1.39.4** ordinary text about a sign-in could cause this, and the warning could then stay for good. In that case first bring everything that matters to a safe place (see below), then update. Sessions started or restarted on **1.39.5 or later** no longer have this problem in the tested cases.
- **Earlier messages could not be joined** (1.39.5 and later): there is a gap between the saved history and the conversation the agent restored. You may see messages the agent cannot recall. Tell it what to continue from before asking it to repeat a task.

**Safe places that survive a restart:** files uploaded to the session's [Files](/files), commits pushed to your remote repository, and skills saved in the shared [skill library](/skills). Open them there once to confirm. A file or commit that exists only in the session's workspace can be lost; a conversation save does not back up the workspace.

## Duplicate a session

**Duplicate session** copies a session's configuration into a new, independent session: agent,
billing, project, repositories, policy, resources and, if you tick them, the MCP configuration and
saved MCP servers. It does not copy the conversation, files, sharing settings or browser cookies.

The dialog shows the **Task** and the **System prompt** of the original, ready to edit. For a
scheduled session this is the way to change settings that **Edit session** keeps fixed, such as
the system prompt or the agent: duplicate it, adjust the copy, then delete the original.

## Continue an autonomous run interactively

When an autonomous run has finished or stopped, the session offers **Continue it interactively?**
with **Open workspace** or **Open terminal**, and **Keep auto-approve** to keep approving tools
without asking. From version 1.48, Claude, Codex, OpenCode and OpenClaw continue the conversation.
Cursor starts a new conversation in the same workspace and keeps your files.

## Resuming an OpenClaw terminal

From version 1.48, in Community and Enterprise, the session owner can select **Resume** after a
pause. OpenClaw reopens the most recently used chat whose history is available, including a chat you
started with `/new`. If an earlier restart left you with two chats, both are
kept. Use `/session` in the terminal to switch chats. The same selection applies
after a runtime update or an account switch that restarts the agent. If you paused
before the first chat, send a message to begin. If OpenClaw cannot read a
saved chat, your session files are still there. Keep the session and start a
new task in the same repository.

## Runtime updates

After an upgrade, sessions started from an older runtime image are marked **outdated image**.
From **1.39.6**, the session owner in Community or Enterprise can open the session
and choose **⋯ → Update now**. Before the first restart after an upgrade, check
**⚠**. If it says **State not saved**, first
save important work in [Files](/files), push commits to your remote repository or
save skills in the [skill library](/skills). Open them there to check they arrived.

If the hub cannot tell whether the agent is busy, choose **Cancel** to wait or
**Pause and resume now** to interrupt the current turn. Where the running runtime
supports it, the hub requests and checks a new save before stopping. If it cannot
confirm one, review the last save time and choose **Keep running** or **Update anyway**. Updating anyway risks losing work since the last confirmed save.

Once confirmed, a running session restarts on its own with the new image.
You can reload while **Updating…** is shown. A paused session stays paused and
uses the new image when you select **Resume**.

If the cluster does not create the session, it says **Failed** with the reason instead of staying at
"starting"; if the hub was interrupted, this can take a little over five minutes.

If startup fails, read the reason beside **Resume**. Open **View failure details**
for the full message, correct the problem and select **Resume**. After any resume,
open **⚠** if it appears. It warns you when the restored save is
more than five minutes older than the last recorded activity. Check the conversation
before asking the agent to repeat work.

An operator can turn on automatic updates for idle sessions (`agent.autoUpdateRuntimeImages`,
default off). Per session, **Edit session → Automatic runtime image updates** chooses
**Deployment default**, **On when safe** or **Off**. Automatic updates only replace a session when
its runtime confirms that the agent has finished its turn and the hub verifies a fresh save.
Otherwise the session keeps running. Sessions with a custom image keep that image.

## Sessions that delete themselves

Sessions can clean up after themselves: set a time under **Auto-delete**, and a session is deleted once
it has not been used for that long. As long as its agent is working, it stays, even if the work takes
longer than the time you set. If you need a fixed end instead, choose **after start**, and the session is
deleted at that time in any case.

- Opening the session, typing or sending it a message restarts the countdown.
- A paused session has no running agent, so its time runs on.
- When the agent asks you something, the time starts again with the question. Your answer restarts it too.
- An agent that has made no progress for 24 hours no longer counts as working.
- OpenClaw and Cursor do not report when they work. For them, output of the agent counts instead.
- Sessions that were already running before the update to 1.40.0 get this protection after their next
  restart.

**All sessions**, the **⋯** menu of an open session and the **Auto-delete** card in **Edit session** show
the time that is left, for example *Deletes in 2 d 23 h (3 days after the last activity)*. The sidebar shows
*Deletes in …* only when less than a day and less than a quarter of the set time is left.

People you share the session with by name, through a group or through a project see the time that is left too,
but cannot change it. Someone who opens it through a share link does not see it.

The minimum is five minutes and the maximum 365 days. Deleting a session also deletes its stored state
and files.

## When a session cannot start

The session list marks it with **Cannot start** while Open AgentHub still tries, and with **Failed ·
open for details** once it has failed. In the Workspace, the **⚠** indicator in the
bottom bar shows why, in plain words: a failed clone
(naming the repository), an image that cannot be pulled, a pod that cannot be scheduled, a refused
resource request, or the agent's own last output when it exits with an error (for example an
expired login).

When the initial clone fails because a host cannot be resolved or reached, it is retried with
increasing waits for up to five minutes before the session fails with *Network error: could not
reach …*. Errors such as *repository not found*, denied authentication or an unknown branch fail at
once. A connection that hangs instead of failing is not covered by the retry. Fix the repository in
**Edit session** and resume.

## After a server or node outage

Sessions that were running when a node, the cluster or the whole server went down come back on
their own. After the outage the hub notices that a session's pod is gone and starts the session
again from its saved state, just as **Resume** would. The conversation continues where it was last
saved, and the workspace is kept or cloned again exactly as it is on Resume. Meanwhile the session
list shows **Restarting**, and the Workspace shows *Restarting after an interruption*.

- **What is restarted:** interactive and autonomous sessions whose agent was running and had not
  ended on its own.
- **What is not restarted:**
  - Sessions you paused.
  - Sessions that finished or failed by themselves, for example an agent that crashed, was killed
    or exited with an error.
  - Sessions that ran out of memory. [Check the last report](#when-a-session-runs-out-of-memory)
    before selecting **Resume**.
  - Sessions in the middle of an agent switch: that switch finishes or rolls back on its own.
- **Retries:** if a restart does not succeed, the hub tries again with growing waits, five times
  in total. After that, or right away when the hub refuses the start (a usage limit is reached, the
  agent is no longer allowed, or no saved conversation exists), the session is left **Paused**. The
  Workspace shows *Paused after an interruption* with the reason. Press **Resume** to try yourself.
- **Long outages:** a session last heard from more than 72 hours ago is not restarted
  automatically. It is left paused for you to resume.
- **What is lost:** anything the agent did after its last saved state is not in the restored
  conversation. State is saved every few minutes while the session runs, and on every pause.
- **Scheduled sessions:** a run missed during the outage starts once after the cluster is back. It
  is not started once per missed time. A run that the outage interrupted counts as failed, and the
  next scheduled run starts normally.

This works the same in Community and Enterprise, and with several backend replicas: only one
replica restarts a given session. Administrators can tune the number of attempts, the waits and
the 72-hour window with the backend settings under `AgentHub:InterruptionRecovery`:

| Setting | Default |
|---|---|
| `MaxAttempts` | `5` (`0` turns automatic restarts off) |
| `BaseDelaySeconds` | `30`, doubling after each attempt |
| `MaxDelaySeconds` | `600` |
| `WindowHours` | `72` |

## Helper containers

An agent can start helper containers next to its session, for example a database for the
migration it is writing. They run in a namespace of their own for that session, are never more
privileged than the session, are subject to its network policy, and are removed when the session
is paused or deleted. The agent manages them with built-in tools; see
[Built-in tools inside a session](/session-tools).

## Related pages

- [A repository's agent settings](/repository-settings)
- [Projects](/projects): grouping, ordering and moving sessions
- [Workspace](/workspace): the conversation view
- [Questions and approvals](/questions-approvals)
- [Sharing](/sharing) (Enterprise)

## When another edit changes a scheduled task

In both editions, the session owner can open **Edit session**, change **Task** and save.
If another edit changed the task before you saved, the hub refuses the whole edit.
Choose **Use the new task** to discard your draft or **Keep my text** to keep editing
your version. Review the other settings and save again. A running job keeps its original task.

For automation, pass the original task text as `expectedPrompt` alongside `prompt`
in `session_update` or the session PATCH request. A mismatch returns a conflict
(HTTP 409). Omitting `expectedPrompt` allows overwriting intervening task edits.
