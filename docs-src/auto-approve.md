# Auto approve

**New sessions run tools without asking unless auto-approve is turned off.**
This applies to Interactive, Autonomous and Scheduled sessions in both editions.
Existing sessions keep their own setting.

## Choose before starting

In **Give an agent a task**, clear **Auto approve** to review tool requests.
Check this before enabling **Developer settings → Run as root**. With both options selected,
the agent can run commands as root inside its container without waiting for you.
An unattended task can stall or fail if nobody answers its requests.

## Set the instance default

Administrators can open **Settings → Session defaults** and choose **On**, **Off**
or **Use chart default**. The choice saves immediately. Reopen an already open
creation form to pick up a change. The chart value `agent.defaultAutoApprove`
defaults to `true`. An explicit admin choice takes precedence across upgrades
until you select **Use chart default** again.

API and MCP callers can pass `autoApprove: false` for one session. Omitting the
field uses the instance default. A duplicate inherits its source session's choice.

## Change a running session

**From the composer** — click **Auto-approve** next to the model in the Workspace composer.
It asks first, with the warning below (including the root warning for a *Run as root* session);
**Turn on** confirms, **Cancel** or Esc leaves it off.

**Straight from a prompt** — when the agent asks for permission, the prompt offers
**Allow everything** next to *Allow* and *Always allow*. It asks the same question first; once
confirmed, it answers this request along with every later tool-approval request AgentHub handles for
this session. The agents' own checks and configured MCP restrictions still apply.

**For a session that is already running** — the *Auto approve* toggle in *Edit session*.

Claude Code, Codex and OpenCode check the setting on each request. Cursor and
OpenClaw need a restart for a change to take effect. See [Questions and approvals](/questions-approvals).

Switching it on also clears the prompts that are already waiting. Without that they would
keep the agent blocked for the rest of its poll window, because auto approve only
short-circuits *new* requests.

While it is on, the composer shows **⚠ Auto-approve on** in the warning colour; its tooltip
repeats the warning. In the Terminal and Shell tabs the same badge sits in the session bar. Click
it to turn auto approve off without a confirmation step.

Only the session owner can switch it. A Collaborator on a [shared session](/sharing) sees the badge
while it is on, without the switch; a share link shows neither.

## When to use it

Recommended for **non-root containers**.

With *Run as root*, the agent may run any command as root inside that container,
unattended — combine the two only for a container you would have handed over anyway. The
UI warns when both are on.

What does not change: the session's own container is still the boundary. Network policies,
the unprivileged pod spec, and the per-session secret copies all still apply, so the blast
radius stays that one container. Auto approve grants nothing outside it.

A reasonable rule of thumb:

| Situation | Auto approve |
| --- | --- |
| Throwaway container, scratch repo | Fine |
| Long-running session on a repo you care about | Prefer *Allow (don't ask again)* per tool |
| `Run as root` enabled | Only if you would hand the container over anyway |
| Session reachable by a linked Telegram group | Remember everyone in that group could have approved anyway |

## Related: allow always

**Allow (don't ask again)**, right next to it in the prompt, is the narrower tool. It
whitelists that one tool for the rest of the session and keeps prompting for everything
else. If you find yourself approving the same two tools over and over, that is usually the
better answer than auto approve.
