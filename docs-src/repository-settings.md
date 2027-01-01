# A repository's agent settings

Available from version 1.45, in both editions.

A repository can bring settings for the agent: MCP servers, hooks, plugins and skills, for example in `.mcp.json`,
`.claude`, `.codex`, `.cursor`, `.opencode` or `opencode.json`. Some of them start programs as soon as a session begins. You
decide for each session whether they are used.

## Choose when you pick the repository

On **New task**, open **Developer settings** and choose a repository. Below it is one box:

> **Use the repository's agent settings**

- **Ticked:** the repository's settings work as on your own computer.
- **Not ticked:** the session starts without them.

`AGENTS.md`, `CLAUDE.md` and the rules in `.claude/rules` and `.cursor/rules` are always there, either way.

AgentHub ticks the box for a repository of your connected Git account, also when you paste its address. For any other
address it is not ticked. If you change it, AgentHub remembers your choice for that repository.

If you add a repository under **Edit session** and it is not from your account, the box loses its tick until you set it yourself.

## Routines, webhooks and sessions that an agent starts

- **Routines** have the same box. A change applies from the next run.
- **Webhooks:** the box is not ticked for a new trigger, because somebody else's event starts the session. Triggers you already
  had work as before.
- **Sessions started by an agent** follow the session that started them. See [below](#sessions-that-an-agent-starts).
- **API and MCP clients** can send `repositorySettings` as `true` or `false`. Without the field the settings are used, unless
  your administrator [chose otherwise](#for-administrators-the-default).

Sessions, routines and webhooks from before version 1.45 keep using the settings until you change them.

### Sessions that an agent starts

From version 1.46, a session that another session started gets the settings only if all of this is true:

- The session that started it uses them.
- Each repository either belongs to that session as well, or you chose **Use the repository's agent settings** for it before.

An agent cannot allow another repository itself, also not with `repositorySettings: true`. If the settings are left out, the
agent is told why.

To allow a repository, open the session that the agent started, then **⋯** and **Use them and restart**. AgentHub remembers
that for the repository. You can also start a session with the repository yourself and tick the box.

This also applies to your own scripts that send `parentSessionId`.

## For administrators: the default

From version 1.46, in both editions. Open **Settings → Session defaults** and find **A repository's own agent settings**. The
value applies when nobody chooses:

| Value | What happens without a choice |
|---|---|
| **On for connected accounts** | Used for repositories of a connected account and for sessions started over the API. Left out for other addresses and for new webhooks |
| **Off unless chosen** | Left out everywhere, also for sessions started over the API |

Everybody can still choose for their own session, and what they chose for a repository before comes first. This is a default
and not a lock.

A change applies to new sessions, routines and webhooks. Existing ones keep what they do. During an update, wait until all hub pods are new before you change it.

## See what was left out

Open **⋯** on the session page. **Repository's agent settings left out** names the files. **Use them and restart** brings them
back: the session restarts and the conversation continues. On a session that waits for its next run or start, it applies then.
Only people who can manage the session see this.

A warning sign **⚠** on the session page means one of these:

| Message | What it means | What you can do |
|---|---|---|
| Some agent settings are still used | The files were changed in this session, so AgentHub did not touch them | Commit or undo the change, then restart |
| Repository's agent settings may be in use | The session did not confirm that they were left out | Restart it, or update it if the page offers that |
| Session has failed, "could not be left out" | AgentHub does not start a session with settings you did not want | Start again, or choose **Use them and start again** |

## What changes for the agent

The files stay in the repository and in every commit. They are only missing in the session's folder, also after a pull or a
change of the branch. The agent is told which ones.

Tick the box when the work is about these files, for example a skill of the repository, or when a build calls a script in `.claude`.

## What it does not protect from

::: warning
The box is not a sandbox. The agent still reads the repository and runs its code: tests, build scripts, package installs. A
repository's `AGENTS.md` can also tell it what to do. Work only with repositories you trust while the session has credentials.
:::

- Settings that the agent writes into the folder during a session are used. At the next start the agent is told about them.
- Git submodules and repositories that are cloned later by hand are not covered.
- A variable file `.env` in the start folder still reaches the commands of OpenClaw.

See also [Secrets](/secrets), [Auto approve](/auto-approve) and [MCP servers for sessions](/mcp-servers).
