# Sharing a session

Sharing lets other people open a session you own: they follow what the agent does and, if you
allow it, type into it as well. You can share one session with a named user or a group, hand out
a secret link, or share a whole project, so that every session in it opens for a user or a group. Child
sessions follow their parent's share. You stay the owner either way: settings, lifecycle and
sharing remain yours.

**Edition:** Enterprise · **Who:** the session or project owner shares; recipients act as
**Viewer** or **Collaborator**

## Licence required

Sharing needs an active Enterprise licence. Without one:

- The **Share** dialog shows an *Enterprise feature* card ("Sharing sessions with other users
  needs an active enterprise license."). Admins get an **Activate a license →** link; everyone
  else is asked to contact an administrator. The project dialog shows the same card.
- The API answers sharing calls with **402** and the MCP tools fail with `license_required`.
- Existing shares stay stored but open nothing. Recipients no longer see the sessions, and share
  links show the invalid-link message. Once a licence is active again, the shares work again.

## Roles: Viewer and Collaborator

| | Viewer | Collaborator | Owner |
| --- | --- | --- | --- |
| Watch the terminal and the Workspace conversation, read the transcript | ✓ | ✓ | ✓ |
| See the workspace diff and the integrated browser | ✓ | ✓ | ✓ |
| List, preview and download session files | ✓ | ✓ | ✓ |
| Type in the terminal and composer, resize the terminal | — | ✓ | ✓ |
| Answer the agent's questions and CLI menus | — | ✓ | ✓ |
| Control the integrated browser, use its clipboard | — | ✓ | ✓ |
| Upload files, paste attachments, delete ready files | — | ✓ | ✓ |
| Tool approval prompts (**Allow** / **Deny**), secret requests, **Messages**, auto approve | — | — | ✓ |
| **Edit session**, shell, pause, resume, delete, duplicate, organize | — | — | ✓ |
| Manage sharing, the git identity and the MCP restrictions | — | — | ✓ |

A Viewer's session view is marked **Read-only**, and a Viewer's connection sends nothing to the
agent, not even terminal resizes. Only the uploader or the owner can cancel an unfinished
upload.

From 1.51, Viewers also see **Waiting for the owner to approve a tool** in a running
session, including through a read-only link. The session list says **Waiting for owner
approval**. Only the owner sees the approval card and can respond. The notice adds no
command or arguments. If the agent disconnects while asking, the notice can stay until
the request expires. The notice is unavailable for routines and for older requests without a launch ID.

::: warning
Anyone who can type into a session can read whatever it holds, including the files in
`~/.secrets` and its secret environment variables. Give Collaborator only to people you would
hand the session's credentials to.
:::

## Share with a named user

Open the session and click **↗ Share** in its session bar at the bottom (on a phone, **⋯ → Share**), or the **↗** button on its row in the
sidebar. In the **Share session** dialog:

1. Type a name or username (at least two characters) or an exact email address. The dialog
   suggests up to 8 users who have signed in to this hub before. You are never suggested
   yourself, and email addresses are never displayed: an email only finds someone when typed
   in full.
2. Select a suggestion: click it, or use the arrow keys and press Enter. The field then shows
   the person with a ✓, a line below names their sign-in username, and the list closes. The
   share always goes to that username. Selecting does not share yet. To pick someone else,
   type again; Escape closes the list without selecting.
3. Choose **Viewer** or **Collaborator** in the role selector next to the field and click
   **Add** (or press Enter again). This role is for the person only; it does not change the
   role of the next share link.

Without a selection, **Add** uses the text as typed, so an exact username or email still works.

**From version 1.49**, when you typed an email address, a line below the person can say how the dialog found them:

- "Found by email address. Check the name." Your sign-in provider does not say whether this address is
  confirmed. Make sure that the name is the person you mean.
- "Found by name, not by this email address. Check the username." Somebody has this address as their name.

There is no such line when the address is confirmed. A person whose address your provider reports as not
confirmed is found by name or username only. See
[Confirmed email addresses](/getting-started#confirmed-email-addresses).

The person must have signed in at least once. Otherwise the dialog shows "No matching user…" and
the API answers `unknown_recipient`.

The recipient finds the session under **Shared with me** (see below) or opens it directly at
`https://hub.example.com/s/<session-id>`. If they are signed out, the sign-in brings them back to
that address. Signed in with the wrong account, they see "This session is unavailable or is not
shared with this account".

**For operators:** the suggestions reveal the names and usernames of everyone who has signed in.
To turn them off, set `sharing.userSuggestionsEnabled: false` in the chart (default `true`).
Owners then have to enter the exact username or email.

## Share with a group

In the same **Share session** dialog, the field also offers the groups you belong to. They are
listed as soon as you click into the field and narrowed as you type, each with its source:
**ops · AgentHub** for a group created in the admin area, **ops · identity provider** for a group
from your sign-in. See [Groups](/admin#groups).

1. Click into the field and select a group (or type part of its name first). The line below the
   field then reads "Selected group …".
2. Choose **Viewer** or **Collaborator** and click **Add**.

Everyone in that group opens the session with that role, people who join the group later
included. A share names exactly one group: two groups with the same name are different groups,
so a share for **ops · AgentHub** gives nothing to members of **ops · identity provider**, and the
other way round. Text you type without selecting a suggestion is always treated as a username,
never as a group.

The dialog lists group shares with a **#** avatar, the group's name and its source. Change the role
or pick **Remove** there; you can remove a group share even after you have left the group.

Access follows membership, on every request:

- Someone removed from an AgentHub group loses the session on their next request.
- Deleting an AgentHub group removes its session shares. A group created again under the same name
  starts empty.
- For an identity-provider group, the change applies when the hub next reads the member's groups
  (at most every 5 minutes by default). If the provider cannot be reached for longer than
  `ee.groups.maxStaleMinutes` (60 by default), the member's identity-provider groups are dropped
  and the session closes until the provider answers again.

You can only pick groups you belong to, so you cannot hand a session to a group you have nothing to
do with. People who share a session with you through a group find it under
[Shared with me](#shared-with-me), marked "via group …", and get the same desktop notification as
for any other share. The [MCP restrictions](#mcp-restrictions-for-the-whole-session) apply to them
as to everyone else.

Group shares are managed only in the web app. Personal API tokens and the MCP tools cannot create
or change them; members can still reach the session through both.

Not tested: a real external identity provider. Groups were read from a local test provider's
userinfo endpoint, with real signed tokens.

## Share links

Under **Share by link**, pick the link's role in **Link role** and, optionally, an expiry date,
then click the button, which names the role: **Create Viewer link** or **Create Collaborator
link**. The dialog shows the full link once ("Copy this one-time Viewer link now; it cannot
be shown again"). Anyone holding it opens the session at `/shared/<token>` with that role,
without signing in. Treat it like a password.

- **Link role** starts at **Viewer** every time you open the dialog, and goes back to Viewer
  after each link you create. It has its own selector: adding a person as Collaborator does not
  make the next link a Collaborator link. The line under the selector says whether link holders
  can type.
- Choose **Collaborator** for a link only on purpose. Everyone who gets hold of it can type into
  the session, and so read what it holds.
- Each link is listed by its id with its role (*Viewer · read only* or *Collaborator · can
  type*). There you can change its role or expiry (**Save**) or **Revoke** it. An expiry must
  be in the future.
- A link opens exactly that session, never its child sessions, and it never appears in anyone's
  session list.
- A link's files are read-only, even with the Collaborator role: no uploads, no deleting.
- An invalid, expired or revoked link shows the same message: "This share link is invalid,
  expired, or revoked. Ask the session owner for a new link."

**For operators:** links are built from the chart value `frontendOrigin`, which defaults to
`https://` plus `ingress.host`. Behind a proxy, set it to the public address. The hub must be
served at the root of its origin; a path prefix is not supported.

## Changing a role and revoking access

In the dialog, each person has a role selector with **Viewer**, **Collaborator** and
**Remove**. Changes apply on the recipient's next request; their list drops the session within
a few seconds. A terminal connection the recipient already has open stays open until it
reconnects.

## Child sessions inherit the share

When a shared session's agent starts child sessions, everyone who can open the parent opens the
children with the same role. Nothing is copied: revoking the parent's share closes the children
too, and a share added later reaches children that already exist.

When several grants reach a session, the strongest applies: Collaborator beats Viewer. A grant
only ever adds access, so a Viewer share on a child does not narrow a Collaborator share on its
parent. To take access away, remove the grant that gives it.

## Share a whole project

In the sidebar, open **⋯** on the project and choose **Share project**. Share with a
**User** or a **Group**, as Viewer or Collaborator. Users and groups are picked from the
suggestions the same way as in the session dialog (click or arrow keys, then **Add**); the groups
you belong to are listed as soon as you click into the field:

- The share opens every session of yours in the project, including sessions created later and
  their child sessions, even children outside the project.
- **Group** offers only groups you belong to, identity-provider and AgentHub groups alike, each
  shown with its source (for example **finance · AgentHub**). Two groups with the same name are
  different groups; the share goes to the one you picked. Identity-provider memberships are read
  again every few minutes; a change to an AgentHub group applies on the member's next request.
  See [Groups](/admin#groups).
- A share on a single session adds to the project share, never reduces it. To keep someone out
  of one session, move it out of the project.
- Removing a project share, moving a session out of the project or deleting the project closes
  access on the next request. The session's own **Share** dialog lists the project's shares
  read-only, marked "via project".

Project shares are managed only in the web app. Personal API tokens and the MCP tools cannot
create or change them, but recipients can still reach the sessions through both.

Not tested: group shares with a real external identity provider. Groups were read from real signed
tokens of a local test provider.

## "Shared with me"

Sessions shared with you, directly, through a group or through a project, appear in the sidebar, in the Inbox and on
the **Sessions** page in the group **Shared with me**. In the sidebar, expand a project name
to see the sessions in it. **No project** holds sessions outside a project. Click or tap a name
again to collapse it. This browser remembers which groups you closed. Search by project name
to find a session in a closed group.

The sidebar groups sessions by where they are now. A child in the same project appears under
its parent. A child in another project appears there, even when it inherits access from its
parent. Viewers and Collaborators can see the owner on each row. Only the owner can use **+**
to start a session in that project.

Each row shows your role, the owner ("by …"), the repository and, where it
applies, "via group …" or "via project …". With **Group by → Repository** a shared session sits under its
repository like your own.

The list updates every five seconds without a reload: a new share appears, and a revoked one
disappears, while the page is open.

**Search (Ctrl+K / ⌘K)** finds shared sessions by title, repository, the person who shared them
and the project they were shared through. A shared result says "shared by …" under its title;
see [Find sessions](/projects#find-sessions).

**Desktop notification:** if you turned on desktop notifications under **Settings →
Notifications**, your browser tells you when someone shares a session with you ("alice shared
session … with you") while the tab is in the background. A project share gives one notification
for the project, not one per session, and a later session in an already shared project gives
none. Clicking the notification opens the session. With the tab in the foreground there is no
extra notice; the session appears in the list.

Status filters such as **Your turn** and **Question open** find shared sessions for every role.
The number next to **Inbox** counts a shared session only if you are
Collaborator, because a Viewer cannot answer.

## Messages for Collaborators in your chats {#messages-for-collaborators}

In Enterprise, if the owner shares a session directly with you as a **Collaborator**, you can
receive its questions, decision requests, results and failures in your own private chat: in
Telegram and, **from version 1.50**, in Slack and Signal. You get them in every chat you use. Each message names
the owner. This also applies to existing direct shares, but nothing from before the update is sent.
Viewers and share links do not qualify. If you have access through a group, a project or a parent session, you
can [switch messages on yourself](#messages-groups-projects) **from version 1.51**.

### What you need

- **Telegram:** [link your account](/chat.md#_4-link-your-account) in a private chat with the bot
  and enable **Send me Telegram notifications**.
- **Slack:** leave **Send me Slack notifications** enabled. Your sign-in provider must have
  [confirmed your email address](/getting-started#confirmed-email-addresses), no other account may have the
  same confirmed address, and you must be a member of the bot's Slack workspace with this address. The
  messages always come as a direct message from the bot. They never go to a channel, also not to
  your own **Channel override**.
- **Signal:** [confirm your phone number](/chat.md#_3-link-your-account) and leave **Send me
  Signal notifications** enabled. The messages go only to this number.

**Inbox → Shared with you** says in which chats messages arrive. If Slack is set up but you get no
messages there, it gives the reason.

### Turn messages off

Messages are on by default for each direct share. To stop them for one session, change **Send me
messages** under **Inbox → Shared with you**. In Telegram and Slack you can also tap **Turn off messages**.
In Signal, quote a message of the session with `!off`. This counts for all your chats together. Use the
switch under **Shared with you** to turn them back on. It changes only your own notifications.

### Access through a group, a project or a parent session {#messages-groups-projects}

**From version 1.51.** As a Collaborator you can also get messages for sessions that were not shared with you
directly. They are off until you switch them on under **Inbox → Shared with you**. Only you can do this, and the
owner does not see it.

- **One session:** switch on **Send me messages**. You get its questions, decision requests, results and failures.
- **A whole project:** switch on **Questions and failures from all sessions in** the project. You get questions,
  decision requests and failures, but no results. Sessions added to the project later are included.

When a project is switched on, each of its sessions has a choice of its own: **Questions and failures**,
**Everything** or **Nothing**. A session that the owner shared with you directly keeps its own switch.

Sessions that the agent starts from a shared session are not included. Switch them on one by one.

**Turn off messages** in the chat counts for that one session. You switch off the project under **Shared with you**.

When your access ends, AgentHub forgets that you switched messages on. If you get access again later, switch them on again.

Telegram and Slack accept only about one message a second in a chat. If many sessions write at the same time, messages
about shared sessions can arrive a few minutes late. Messages of your own sessions come first.

### Answer a question

For a single Claude Code question that takes one choice or a written answer, answer on the exact
message that asks it: use **Reply** in Telegram, reply in the thread of the message in Slack, or quote the
message in Signal. If you see **Please answer this one in AgentHub**, open the session link and answer
there. This applies to multiple questions, multiple selections, other agents
and older session runtimes that cannot identify the type of question.

Your answer reaches the terminal with your account name, for example
`[Reply from Alex] Use the blue version`. The name goes first, so a reply such
as `/clear` arrives as text and does not run as a command. Starting a new turn
or closing the dialog in AgentHub closes the copies. An old reply cannot
answer the next question.

Only one chat reply can win. If delivery fails before typing starts, you can
try again while the question is open. After an interruption, allow up to a
minute for the session to accept another reply. If AgentHub cannot tell whether the
session received the answer, it closes the question. Check the session before
sending anything else.

### Answer a decision

Choose the numbered option or, when the request allows a written answer, reply as for a question. In
Signal, quote the message with the number of the option. A new message on its own does not go to the shared session. The first accepted answer counts, from any
chat or the web app. The agent receives the name of the person who answered, and the decision
messages show who answered. Signal messages do not change afterwards: if somebody else answers, you get
a short message that says so.

In Signal, an answer counts only as a quote of the message. A reaction decides nothing. Every answer gets a
short reply. If none comes, for example because the hub was restarting, open the session and answer there.

A command approval notice only tells you that the owner needs to act. You cannot approve commands from these
copies.

### When access ends

Messages already delivered stay in your chat after access ends. Their buttons,
quotes and replies stop working, even if the owner shares the session with you again.
A hub restart or a full queue can drop a notification. Open the session to
check what the agent is waiting for.

Not tested: the Slack messages were checked with a local stand-in for Slack, not with a real workspace or
Enterprise Grid. The Signal messages were checked with the real program of the Signal service and a stand-in for
Signal behind it, not with a registered number or the Signal apps.

## MCP restrictions for the whole session

The owner sets these Enterprise restrictions under **MCP security** in the **Share** dialog.
They apply to everyone using the session, including its owner and inherited child sessions.
Auto approve does not override them.

1. Under **Block servers**, select the servers to leave out. The list includes the session’s
   configured servers, project servers and built-ins. Enter any other names under **Other
   servers to block**, one per line. A saved block stays checked even if the server is no
   longer listed in the session. Clear its checkbox to remove the block.
2. For a supported agent, enter **Blocked exact tool names**, one per line, in the form
   `mcp__server__tool`.
3. Click **Save MCP policy**. After changing blocked servers, restart the session (pause and
   resume) so the runtime loads the new configuration. Restart affected running child sessions
   too. Tool-level changes apply on the next tool call for supported agents.

| Agent | Server restrictions after restart | Tool restrictions on the next call |
| --- | --- | --- |
| Claude | Yes | Yes |
| Codex | Yes | Yes |
| OpenCode | Yes | Yes |
| Cursor | Yes | Not available |
| OpenClaw | Yes | Not available |

Cursor and OpenClaw show the tool restriction field as unavailable. Existing saved tool rules
are preserved for use if the session later switches to an agent that supports them. Use server
restrictions for these two agents.

Built-in servers can be blocked too, when available for the chosen agent:

| Server name | Tools removed from the agent |
| --- | --- |
| `agenthub_files` | File upload, download and presentation |
| `agenthub_browser` | Integrated browser control |
| `agenthub_network` | Network access requests |
| `agenthub_sessions` | Session coordination and helper container tools |
| `skill-library` | Skill search, upload and download |

Blocking a built-in removes that agent's MCP tools; the session can continue with its other
tools. It does not change participants' web-app roles or remove existing transcript results.
For resource operations, agents with tool restrictions must name an allowed server when server
restrictions are set; discovery across all servers is then unavailable.

## Managing shares from an API client

With a personal API token (`Authorization: Bearer oah_…`) you can manage shares of your own
sessions:

| Method and path | Purpose |
| --- | --- |
| `GET /api/remote/sessions/shared` | Sessions shared with you |
| `GET /api/remote/sessions/{id}/shares` | People and links (never the link tokens) |
| `POST /api/remote/sessions/{id}/shares/users` | `{ "recipient", "role" }`: share, or change the role |
| `DELETE /api/remote/sessions/{id}/shares/users/{recipient}` | Revoke a person |
| `POST /api/remote/sessions/{id}/shares/links` | `{ "role", "expiresAt" }`: returns an absolute `url`, once |
| `DELETE /api/remote/sessions/{id}/shares/links/{linkId}` | Revoke a link |

The AgentHub MCP server (stdio and remote, see [MCP clients](/mcp)) offers the same as tools:
`session_share`, `session_unshare`, `session_share_link` and `session_shares`. Roles are
`Viewer` (the default) or `Collaborator`. A misspelt role fails with `invalid_role` instead of
being guessed. To revoke a link, use the DELETE route above or the dialog. An agent cannot share
its own session: the MCP server inside a session pod has no sharing tools. For how a session's
agent can reach sessions shared with its owner, see [Session tools](/session-tools).

## When a session is deleted

Deleting a session removes its shares, links and MCP restrictions with it. Its links then
return 404 and show the invalid-link message, and the session disappears from recipients'
lists. Child sessions you keep lose the access they inherited from the deleted parent.

## History of a shared session

Everyone a session is shared with can read its whole conversation, not only what is still in the
terminal. That covers people you shared it with by name, children of a shared session, sessions
shared through a project, and share links — as Viewer or as Collaborator.

- Open the **Workspace** view of the shared session. It shows the newest messages first; use
  **Load earlier messages** to go back to the start of the conversation.
- While the session runs, the conversation follows the agent live, as it does for the owner.
- The history comes in pages of up to 500 messages, so a long session loads a page at a time.
- Values only the owner may see are shown as `[redacted]`. Session secrets are hidden the same
  way they are for the owner.
- Revoking a share, deleting a link or letting it expire takes effect on the next request. An open
  shared page then shows *This share link is invalid, expired, or revoked*.

The same history is available to MCP clients that read a session shared with you.
