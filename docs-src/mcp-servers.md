# MCP servers for sessions

You can give a session extra tools by attaching MCP servers. Save a server once in your
library and pick it for any session, or write an MCP config for one session only. You can
also point the hub at an OpenAPI or GraphQL API, and it turns that API into an MCP server.
Admins can keep an organisation-wide catalog. With the Enterprise Edition, users can share
their entries with other users and groups.

**Edition:** Community. Sharing entries with users and groups is Enterprise. · **Who:**
session owner. The org catalog needs an admin.

This page covers MCP servers the agent uses *inside* a session. To drive the hub from an
MCP client on your own machine, see [MCP for external clients](/mcp). For the tools every
session already has, see [Built-in tools inside a session](/session-tools).

## Your library: Settings → MCP servers

Open **Settings → MCP servers** and click **Add MCP server**.

**From 1.53: paste what the server's instructions give you.** The field at the top takes a whole configuration with
`mcpServers`, also with the text around it, a single entry, or just an address. Your browser reads it and fills in the form. Nothing is
started, no address is opened, and nothing is saved until you click **Save**.

- **Several servers** in one paste appear as a list. Untick what you do not want, then save them together.
- **Still to fill in** names examples such as `YOUR_KEY`. Click one to go to its field. You can save without it; the list of
  servers then shows **1 to fill in**.
- If you have entered something already, you are asked before the paste replaces it.

Or fill in the form yourself:

| Choice | What you enter | What the session gets |
| --- | --- | --- |
| **Address** | The address of a remote server, and its headers | That server |
| **Command** | The command, its arguments (one per line) and its variables | A server that runs inside the session pod, so the program has to be in the session image |
| **API** | **Spec URL** of an OpenAPI or GraphQL API, **Spec type** (`auto`, `openapi`, `graphql`), an optional **Base URL** and an optional **Secret** (a token, or a JSON object) | An MCP server run by the hub, with one tool for each API operation, or each GraphQL query and mutation |
| **JSON** | One server entry as a JSON object, for example `{ "type": "http", "url": "https://mcp.example.com/mcp" }` | That entry |

Fields the form does not know stay in the entry, and you can change them under **JSON**. Before 1.53 there are two tabs:
**From API URL**, and **Raw MCP config** for the JSON of one entry.

**Values are stored as you write them.** The agent of every session with the server can read them, and so can the agents of
people you share it with. For a token in a header, use a [session secret](/secrets) instead: write `Bearer ${NAME}` and select a secret
that is delivered as the variable `NAME` for the session.

A new name can have letters (a to z), digits, `.`, `-` and `_`, but not two underscores in a row. An
entry you saved earlier keeps its name. See [Names in a session](#names-in-a-session).

The list shows each entry's kind (`api` or `raw`), a **has secret** tag when it has a stored
secret, and **shared ·** and the owner's name for entries other users shared with you. You can edit and
delete only your own entries. Shared entries are read-only, and you cannot see their
configuration. When you delete an entry, running
sessions keep it until they restart, and go without it from then on. Routines go without it from their next run.

## Names in a session

Agents do not take every character in a tool's name. In a session, everything other than letters (a to z), digits
and `-` becomes a single `_`, for all agents alike. The tools of `docs.example` are then called
`mcp__docs_example__…` or, in OpenCode, `docs_example_…`.

If a session has two servers that end up with one name, such as `docs.example` and `docs_example`, the second
gets a number: `docs_example-2`. Codex cannot tell `-` from `_` either, so `x-y` beside `x_y` gets a number there. **⚠ Session problems** shows both names, and the agent is told too. The form
in Settings already warns you when a new name is the same as that of another server. You can still save it.

- **Allow rules** use the configured name of a server that got a new one: `mcp__docs.example__*`. In Claude Code, a
  server without a number keeps the translated spelling: `mcp__docs_example__*`. An approval question shows
  the right one.
- **Blocks in a shared session** ignore the spelling: blocking `docs.example` or `docs_example` blocks both.

## When a server is missing at startup

With updated Codex, Cursor, OpenClaw and OpenCode runtimes, the session starts with the
entries it can use. Open **⚠ Session problems** in the session bar. Under
**MCP servers at startup**, the session owner can see which server was
skipped and why. The agent gets the same information. The notice omits
configuration values. Keep secrets out of server names.

For example, if a server uses a token directly in its Authorization header,
set a session variable such as `DOCS_TOKEN` and use
`"Authorization": "Bearer ${DOCS_TOKEN}"` instead. Edit your saved entry in
**Settings → MCP servers**, or correct a session-only entry in **Edit session**.
Ask the entry owner to change a shared entry. Restart the session to use
the correction. For a routine, check the next run.

- Repeated command arguments are allowed.
- `"disabled": true` skips the server silently. `false` leaves it enabled
  unless another setting disables it.
- An `autoApprove` list grants no approvals. A notice explains that the
  session's approval settings apply. The server can still be used.
- From 1.53, other keys beside `mcpServers`, such as `inputs`, have no effect. The notice names them once. Before, Codex,
  Cursor and OpenClaw did not start with them.
- From 1.53, a server with `${input:…}` is skipped. An editor would ask you for that value; enter it yourself.
- Built-in server names are reserved. Give your own server a different name.

The notice covers up to 50 entries. It describes startup configuration only.
A server can still be offline or require sign-in. The whole configuration
must be valid JSON with an `mcpServers` object when supplying a server map.
Older runtime images may still stop on the first unsupported entry.
Claude Code skips an unsupported entry silently.

## Updating routines

When you or an administrator edit a saved MCP server, AgentHub updates routines that select
it directly or through a project. A routine waiting for an unrelated repair does not delay the save.

Deleting a server or changing who can use it also checks routines waiting for repair. If AgentHub
says some routines still need updating, a run can use the previous configuration until repair
succeeds. The hub retries pending updates every minute and checks all configured routines every
30 minutes. If access must end immediately, revoke the credential at the provider.

## Attaching servers to a session

**MCP servers** is a section of its own on **New task** and in **Edit session**:

- **Saved MCP servers — from your library**: tick the entries this session should get. Each
  one has a tag: **Mine**, **Org** or **Shared**. The list appears only when your library
  has entries.
- **API URL — OpenAPI/GraphQL for this session**: an API for this session only. Tick
  **Save to my library** to keep it as an entry too.
- **For this session only** (from 1.53): **Add an MCP server** opens the same form as in Settings. A paste adds to the
  servers that are there. **Edit all as JSON** shows the whole `.mcp.json`. Before 1.53 this is the text field **Extra tools**.

The hub merges all three into the session's MCP config. When a name appears twice, the
server entered for this session only wins over a library entry. That way you can override a saved
definition for one session.

### For a project

To give every session of a [project](/projects) the same servers, open **⋯ → Project settings** on the project
in the sidebar and tick them under **MCP servers**. Only entries of your library can be chosen, and only the
project's owner sees and changes them. From 1.53, **Add MCP server** there puts a new one into your library and ticks
it; click **Save** to give it to the project.

- The sessions get them **at their next start**, in addition to their own. Running sessions keep the servers they
  started with; the next run of a routine has the new ones.
- **New task** and **Edit session** list them as **From the project**. If the session has its own server of the same
  name, that one is used.
- A server that was deleted, is no longer shared with you or whose secret cannot be read is left out. The session
  still starts and names it behind **⚠**; the project settings mark it.
- Taking a server out does not take it from a running session. To cut off access at once, change the credential at
  the provider.
- If somebody changed the project in another window, nothing is saved. The dialog then shows the current selection
  with your own changes on top and marks what changed; check it and save again.
- A routine created before version 1.40 may have no place for them. It then says so behind **⚠**; create it again.

### Child sessions

Child sessions an agent starts get the same servers as their parent, unless the agent names
some of them. It can name only library servers its own session has; any other is refused. A server that
was deleted or unshared in the meantime is left out.

In its parent's project, a child gets the project's servers like its parent. In another project it gets only those
of that project's servers its parent had. The rest is named behind **⚠**; the limit ends when you move the
session to a project yourself. See
[Built-in tools inside a session](/session-tools).

## How credentials are handled

The two kinds of entry handle credentials very differently:

- **API** (before 1.53 **From API URL**): the **Secret** is stored encrypted and stays in the hub. The session gets
  only the hub's address and a token bound to this session. The agent never sees the API
  secret.
- **Every other server**, from your library or for one session: every value is copied as written into a file the
  agent can read. That includes header values such as `Authorization` and `env` values.
  The agent can read a token you put there, and so can any code it runs.

::: warning
Treat a literal token in a raw config as handed to the agent. If you share a raw entry with
other users, their sessions get the token too. Recipients cannot see the values in the UI,
but their agents can read them from the session's MCP config. The form and the
**Sharing** control say so when header or environment values are literal; this does
not block saving or sharing and does not change delivery. Prefer an **API** entry for an
API with a secret, or a secret reference supported by the selected agent. The hub copies
raw references unchanged; the agent must support resolving them. Otherwise use a token
with narrow permissions that you can revoke.
:::

## Org MCP catalog (admins)

Admins manage organisation-wide entries under **Settings → Org MCP catalog**, with the same
form as the personal library. Who can use them:

- **Without an Enterprise licence**: every signed-in user, on **New task**,
  tagged **Org**.
- **With an Enterprise licence**: whoever the admin shares each entry with, using the entry's
  **Sharing** control: everyone, specific users, or groups from your OIDC provider.

## Sharing your entries (Enterprise)

With an active licence, each of your own entries has a **Sharing ▸** button. Choose
**Share with everyone**, pick **Users**, or tick **Groups**, then click **Save sharing**.
Recipients see the entry as **shared ·** with your name and can attach it to their sessions.
They cannot see or change its configuration. Without a licence, the control explains that
sharing needs the Enterprise Edition. Entries shared with you stop appearing when the
licence lapses or the share is removed.

## Restricting MCP tools in a session

Two settings narrow what a session may call:

- For autonomous and scheduled sessions, the **Developer settings** section has **Full MCP
  tool names and patterns**, an allow list such as `mcp__docs__search` or `mcp__git__*`.
  Whether a tool outside the list is denied or asked about depends on auto-approve. See
  [Auto approve](/auto-approve).
- With the Enterprise Edition, owners can block servers or exact tools for everyone in a
  shared session, including themselves. This is a hard deny. See [Sharing](/sharing).
