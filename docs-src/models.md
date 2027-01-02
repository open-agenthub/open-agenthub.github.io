# Choosing a model

The **Model** field on **New task** and in the **Edit session** and **Duplicate session** dialogs
sets the model a session starts on. Below the field the dialog lists the models the selected
account offers, with the controls each one has (reasoning effort levels, context size, image
input, fast mode) as the agent's own CLI reports them.

**Edition:** Community · **Who:** the session owner chooses; collaborators can refresh a shared
session's list; viewers of a [shared](/sharing) session (Enterprise) only read it.

## How to use it

1. Pick the agent, the billing and, for a subscription, the account.
2. Click a model in the list, or type any model id. Leave the field empty to start on the CLI's
   default.
3. **Refresh** asks the agent's CLI again, through one of your running sessions on the same
   account.

Changing the model in **Edit session** takes effect at the session's next start. To change it in
the middle of a conversation, use the **Model** button of the running session (below).

## Which model is answering?

The model beside the message field follows the latest model reported by the main conversation.
Open the picker or hover over the model to see **CLI default** when you left the choice empty.
If the agent reports a different model from your choice, the button shows the reported model
and the picker also shows what you selected. A model can appear by its name in your account’s
list or by its exact id.

After a start, resume or account change, the button shows your chosen model or **CLI default**
until the agent reports a model. A confirmed live switch appears immediately. After a change
in the terminal, such as `/model`, check again after the next answer. Subagent models do not
change this display.

Claude Code, Codex, OpenCode and OpenClaw can report a model. If your session was already running when the hub was updated, it shows your choice or
**CLI default** until you restart it with the new runtime image and the agent reports a model.
Cursor may only show your choice or **CLI default**. The report tells you what the agent recorded.
It cannot verify how an endpoint routed the request.

This works in Community and Enterprise. Owners and collaborators can switch models where
the session supports it. Viewers can read the model.

## When a newer model is available

A small dot on the model button means that the list of the session's account has a newer
model of the same family, for example Opus 5.6 while the session runs on Opus 5.5. Hover over the button to read
which one, or open the picker: **Switch to …** at the top switches to it like any other pick. Where
a switch needs a restart, the entry says so. AgentHub never switches by itself.

The dot is for the session's owner. Collaborators find **Switch to …** when they open the picker:
AgentHub does not tell them the session's account, so it cannot be sure before that. Viewers see
neither. There is no dot and no entry when AgentHub cannot be sure:

- the list was not checked against the session's account. API-key logins and OpenCode show no hint:
  there the agent lists all models it knows, also ones the key may not use, so the switch could be
  refused. The same goes for an endpoint's own list;
- the agent has not reported a model yet, or does not report one (Cursor);
- the name does not follow the pattern of the Claude or GPT models, or it is a preview or a variant
  such as *fast*;
- the session was started on a model with the larger 1M context;
- another choice is already saved for the next restart.

## Switching the model of a running session

The Workspace composer shows the model described above,
next to **Stop** and **Send**. Click it to pick another model from the account's list, or type an
id, then press **Switch** or **Save for restart**. The picker opens upwards and says which of the
two happens before you press it; Esc closes it. Where there is no composer (a stopped session, a
Viewer) the model is in the session bar at the bottom instead, and in the **⋯** menu on a phone.

**Edition:** Community · **Who:** the session owner and, in a [shared](/sharing) session
(Enterprise), collaborators. Viewers see the current model but cannot change it.

| Agent | What happens | The conversation |
| --- | --- | --- |
| Claude (terminal) | Switches right away | Continues on the new model with its context |
| Codex | Switches right away | Continues with its context |
| Codex on an own endpoint | Saved, used from the next restart | Resumed on the new model |
| OpenCode | Switches right away | Continues with its context |
| OpenClaw | Switches right away | Continues with its context |
| Cursor | Saved, used from the next restart | Resumed on the new model |
| Claude (chat view) | Saved, used from the next restart | Resumed on the new model |

A switch that happens right away is done by the agent's own CLI, and the picker shows the CLI's
confirmation, for example *Now on gpt-6-luna. The agent said: "Model changed to gpt-6-luna"*. The
model is also stored with the session, so a later restart stays on it.

### Thinking effort

In a running Claude Code terminal or Codex session, open the model beside the message
field and choose **Thinking effort**. The session owner or a Collaborator can do this
between turns with an empty prompt. Higher levels take longer and use more of your
allowance. Levels above High can use much more. A higher setting does not guarantee
a better answer.

The list depends on the active model and account. If you also want another model,
switch models first, then choose its effort. The two changes are separate. If the
second fails, the first still stands. The displayed level comes from the current
terminal and may disappear when the agent hides it.

AgentHub remembers a choice made here for this session, including after a pause or
runtime update. Choosing a level also saves the current model for future starts.
If the account changes during a session or its recent model list no longer offers the
level at startup, the agent uses its default level and shows a notice. With no recent
list it tries the saved level. On a small screen the terminal may briefly redraw
while the agent changes the level. If the picker still needs more room, open
**Terminal**, close the keyboard and try again. Switching models clears the saved
level. A change made directly in the terminal does not
replace the saved choice.

The live control requires an updated hub and session runtime. It is unavailable in chat
mode, with custom endpoints, in scheduled runs and for agents without a confirmed
live switch. The same account pays for the session as before.

### Starting a task or routine with a thinking level

In **New task** or **New routine**, choose a named Claude Code or Codex model.
If the account lists thinking levels for it, choose **Thinking effort**.
**CLI default** leaves the choice to the agent. The level is saved with the
model. Choosing another model or account clears the level.

Higher levels take longer and use more of your allowance. A routine uses this
allowance every time it runs, even when nobody is watching. People who can view
the routine can see the saved level in its session menu. If you can edit the
routine, open **Edit session** to change the level for future runs. The current
run keeps its original setting.

If the agent cannot confirm the level at the start of a scheduled run, it
uses its default and shows a notice in that run's terminal. The next run
checks again. A child task does not inherit the parent's level.

**Duplicate** keeps the level when the agent, account and model stay the same
and the account still lists that level. Otherwise the copy uses the default
level and AgentHub shows a notice.

### OpenCode on restricted networks

OpenCode's two background installs of its plugin SDK, in `~/.config/opencode` and
`~/.opencode`, run offline, so they no longer hold up the next prompt when the npm
registry is slow or unreachable. An existing `.npmrc` in these folders is kept; npm in
the workspace and OpenCode plugins you add yourself still use the registry as configured.
Other waits at start or from npm are not covered. If the cache is empty, the
CLI may log a background install warning. The built-in approval plugin works without
the SDK.

For a repository with an `.opencode` folder, OpenCode installs its plugin package there and waits for it. If the
registry does not answer, it goes on without that package after about half a minute, or about a minute
if the folder has its own `package.json` (from 1.47.0). AgentHub switches off the security audit of this one
install, because it took more than 3 GB of memory. `npm` in the workspace still audits.

The model endpoint still needs to be reachable. Workspace installs and npm plugins
listed in your project configuration use their usual registry settings. An existing
`.npmrc` in either session directory takes precedence in that directory.

### When a switch is refused

A model is only switched between turns. The picker refuses, and says why, while:

- the agent is working on a turn — wait until it has finished;
- a question or an approval is open — answer or decide it first;
- a menu is open in the agent terminal — close it first;
- text was typed into the agent terminal and not sent — send it or clear it (Ctrl+U).

Nothing is queued: press **Switch** again once the agent is ready.

Other messages you may see: *The agent refused this model* (Codex accepts only ids from its own
list while it runs), *The agent did not confirm the switch* (look at the agent terminal), and *The
session is not running* (OpenCode and OpenClaw switch only in a running session; Claude and Codex
save the model for the next start instead).

### Limits

- Claude and OpenClaw take any id without checking it; a model the account cannot use fails at the
  next turn.
- OpenCode's picker finds models by name. If two models in the list share a name, switch in the
  agent terminal instead.
- Cursor's switch has not been tested with a real Cursor account yet.
- A session started on an older runtime image has no live switch; update its runtime image, or
  change the model in **Edit session** for the next start.

## Where the list comes from

AgentHub does not keep its own model list and does not ask the providers itself. The list is what
the agent's CLI reports **inside a session pod, with that session's login or key**, and it is
stored per user and per account:

| Agent | Source | Checked against the account? |
| --- | --- | --- |
| Claude | Claude Code's own model list | Yes for a subscription login (it shapes the list by plan); not for an API key |
| Codex | Codex's model list | Yes for a subscription login; not for an API key |
| Cursor | `agent models`, the account's list | Yes |
| OpenCode | OpenCode's models for the providers you are logged in to | No, it is a catalogue |
| Own endpoint | The endpoint's `/models`, asked from the session pod | Yes, it is the server's own list |
| OpenClaw | — | Type the model id; OpenClaw picks its model from the API key |

A running session reports its list shortly after it starts, so the dialog knows an account once
any session has run on it.

## New models need a current runtime

A model that is newer than the agent's CLI does not appear in the list, and the CLI may refuse
it. Release 1.37.1 updates the runtimes to Claude Code 2.1.355 and Codex 0.179.0:

- **Claude Opus 5.6** (`claude-opus-5-6`) and **Claude Sonnet 5.6** (`claude-sonnet-5-6`) need
  Claude Code 2.1.354 or later. With 1.37.1 they are listed, and on most plans Claude Code's default and its
  `opus` and `sonnet` aliases now point to them.
- Running sessions keep the runtime they started with. Restart them once after the update:
  **⋯ → Update now** in the session bar, or pause and resume the session. Then **Refresh** the
  model list.

## What the status line means

| Status | Meaning |
| --- | --- |
| *This account's models* | The list came from the provider for this account. |
| *The CLI's models, not checked against this account* | The CLI's own list; a model the account cannot use fails at the first turn. |
| *No list for this account yet* | No session has run on this account. Type an id or leave it empty. |
| *may be out of date* | The list is more than a day old. Refresh to update it. |
| *The account's list was refused* | The provider refused this account's list; the CLI shows its built-in models instead, which the account may not be able to use. |
| *Could not read this account's models* | The CLI is not signed in, the key was refused or the endpoint could not be reached. Type an id instead. |

A model you chose stays chosen even when a later list no longer contains it; the dialog marks it
as not listed instead of switching models or accounts for you.

## Limits

- **Refresh** needs a running session on the same account. Without one the dialog says so; no pod
  is started just to read a list.
- For an own endpoint the hub never contacts the endpoint itself. Its list comes from a session
  pod on that endpoint.
- Cursor's list was not yet tested against a real Cursor account; if its output cannot be read,
  the dialog reports an error and the field stays free text.
- Viewers of a shared session see the session's stored list and chosen model, without any account
  name, e-mail or key, and cannot refresh it.

See also [Sessions](/sessions) and [Provider login](/provider-login).
