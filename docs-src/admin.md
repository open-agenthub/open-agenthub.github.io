# Administration

Admins manage users and roles, the organisation's MCP catalog, the Enterprise licence and, with a
licence, usage limits, group roles, allowed agents and skill publishing. All of it lives in the
**ADMIN** section of **Settings**, which only admins see.

**Edition:** Community (admin roles, Org MCP catalog, licence entry) · Enterprise (seats, usage
limits, group roles, allowed agents, skill publishing, billing) · **Who:** admin, operator

## Who is an admin

The first matching rule decides:

| # | Source | Result | Changeable in the UI |
| --- | --- | --- | --- |
| 1 | The username is listed in the chart value `ee.admins` | admin | No: a break-glass admin |
| 2 | A role set for the user under **Users & seats → Admins & roles** | admin or user | Yes |
| 3 | Membership in an OIDC group mapped to **admin** (Enterprise) | admin | Yes, under **Usage limits & groups** |
| 4 | Membership in a group mapped to **user** (Enterprise) | user | Label only |
| 5 | Otherwise | user | — |

- **Nobody is an admin by default.** With OIDC, name the first admin in the chart value
  `ee.admins` (see below); after that, admins can promote others in the UI. Until then nobody can
  open the admin area, and every signed-in user sees a notice: *No administrator is designated*,
  with the value to set for their own username. `helm install` and `helm upgrade` print the same
  hint, and the backend logs it at startup.
- **API key:** on an install without OIDC, the user the API key acts as is always an admin.
- **`ee.admins`** takes comma-separated usernames (the `preferred_username` claim). These accounts
  cannot be demoted in the UI, so they still work if the role settings are edited into a corner.
  Listed admins who have not signed in yet are shown too.
- **A per-user role wins over groups.** You can demote one member of an admin group, or promote
  one person without creating a group for them.
- **Admin wins over user within groups.** Someone in both an admin group and a user group is an
  admin. A **user** mapping only labels; it never restricts who can sign in.
- **The last admin cannot be removed**, yourself included.

Role changes apply at the user's next request on every backend replica, without a redeploy. Roles
can be set only for users who have signed in at least once. **Recent role changes** shows who changed
what, and when.

### Designating the first admin

Set your OIDC username (the `preferred_username` claim) and upgrade the release:

```bash
helm upgrade agenthub agenthub/open-agenthub -n agenthub --reset-then-reuse-values \
  --set-string ee.admins=alice
```

Several names are comma-separated. Accounts listed there stay admins whatever is set in the UI.

**Upgrading from 1.18 or earlier:** older releases made every signed-in user an admin while no
admin was designated. That no longer happens. Admins you designated in `ee.admins`, under
**Admins & roles**, or through an admin group keep their rights. If you never designated one,
nobody is an admin after the upgrade until you set `ee.admins`.

### Switching from the API key to OIDC

Data belongs to a username. Everything created with the API key — sessions, credentials,
projects — belongs to the key's user (`admin` unless you set `auth.apiKey.owner`; `dev` on
installs from before the API key). After a switch to OIDC, that data is visible to the
identity-provider user with the same username.

**Before you switch**, do one of these:

- Choose a key user name that nobody can register at your identity provider
  (`auth.apiKey.owner`) — ideally when you install, before any data exists.
- Or move or delete the data that should not carry over.

After the switch:

- Set `ee.admins` to your OIDC username. The key's user name does not make anyone an admin under
  OIDC: it can only be made one through `ee.admins`, not under **Admins & roles** or through a
  group.
- While data is still stored under that name, admins see a notice — *Data from API-key mode is
  under the name …* — with the number of sessions and projects, and the backend logs it at
  startup.
- With a licence, the key's user keeps a seat under **Users & seats**. Revoke it there once you no
  longer need its data.
- Hand the data to the person it belongs to, as below.

### Hand over data from API-key mode

What was created with the API key belongs to the configured API-key owner account, rather than
automatically to a team-login (OIDC) identity. After the switch, an admin moves it to one chosen
team-login user: **Settings → Users & seats → Hand over data from API-key mode**. Nothing moves by itself,
and nothing moves because a username happens to match.

1. The target user signs in once, so they appear in the list.
2. Close any running session browsers. Pause the sessions of the key's user that are still running. The preview names them; a
   running session blocks the handover.
3. Choose **From** (the key's user, e.g. `admin`, or `dev` on older installs) and **To**, then
   **Preview**. The preview lists, per kind, what moves: sessions, projects, skills, MCP servers,
   webhook triggers, session files, usage history, open requests and shares, plus how many objects
   and how much stored session data are copied.
4. **Hand over to …** applies exactly what the preview showed. If anything changed in between,
   preview again. Earlier handovers are listed under **Handovers**.

Only the ownership changes in the database happen together, in one transaction. Copying stored
session data and credentials before them, and setting up scheduled sessions again and removing
the old copies after them, are separate steps. If a step before the change is interrupted, nothing has
moved: preview and hand over again. If one after it is interrupted, the hub finishes it by itself within about
30 minutes; opening a new preview finishes it at once.

If a session is being started, paused or changed at that moment, the handover stops without moving
anything and says how many and which ones. Try again a moment later; if the start of a session was
interrupted, for example by a restart of the hub, this can take up to five minutes. While the ownership changes, which
takes about a second even with thousands of sessions, starting or changing any session waits briefly.

If an answer to a secret request is being delivered at that moment, the handover stops too, moves nothing
and says so. This normally clears within a few minutes; then preview and hand over again.

Run a handover only after an update has finished on all backend replicas.

What you should know:

- **Stored credentials move only if you tick _Also hand over stored credentials_.** That covers
  model provider logins and API keys, Git access tokens and connected Git provider sign-ins, the
  SSH key, Git name, e-mail and known hosts, and stored secrets. The target user can then use them, for example someone else's model
  subscription or Git access, so tick it only if they belong to that person. Without the tick they
  stay with the key's user, and a moved session that needs them asks for a new sign-in or secret
  when it starts. The preview does not display credential values; after a hand-over with the tick,
  the user and their agents can use them.
- **Website sign-ins in the integrated browser** are counted separately under **Stored credentials**.
  Check the preview before you confirm. With the box ticked, the new owner receives saved website
  sign-ins for interactive and autonomous sessions. Without it, the hub deletes those sign-ins after
  the handover and the new owner signs in again. For scheduled sessions the hub always deletes them.
  If cleanup is pending, the hub retries automatically.
- **The target's own data wins.** Their API keys, logins and defaults stay as they are. A
  project, skill or MCP server whose name they already use gets a suffix (` (API key)` or
  `-api-key`); the preview lists each rename.
- **Scheduled sessions** keep their schedule. It is paused during the handover and set up again
  for the new owner.
- **What stays with the key's user:** personal API tokens (revoke them if nobody needs them),
  the seat under **Users & seats**, roles and a usage limit set for that name. The audit record of
  messages between owners stays; the conversation history of the moved sessions moves with them.
  Slack, Telegram and Signal threads of moved sessions end; if the new owner has a supported chat
  integration connected, their next question opens a thread there.
- **Only admins** can hand over data, in both editions, and only on an install that uses OIDC.

## Admin tabs in Settings

| Tab | What it contains | Edition |
| --- | --- | --- |
| **Users & seats** | Everyone who has signed in. With a licence, each user's seat (**licensed** / **no seat**) and the seat count; the **Admins & roles** card with role, source and change history. | Roles: Community. Seats: Enterprise |
| **Org MCP catalog** | MCP servers offered to the whole organisation. See [MCP servers](/mcp-servers). | Community |
| **Usage limits & groups** | Organisation-wide API budgets, OIDC groups and their roles, allowed agents. | Enterprise |
| **Skill publishing** | **User skill publishing**: whether non-admin users may publish their own skills to everyone. See [Skills](/skills). | Enterprise |
| **Billing & invoices** | A link to the billing portal for subscription, invoices and cancellation. | Enterprise |
| **License** | Enter, view and remove the Enterprise licence. | Community |

Without a licence, an Enterprise pane shows **Enterprise feature** with a link to activate one.

## Entering a licence

1. Open **Settings → License**.
2. Paste the token into **License token** and click **Activate**.
3. The card shows plan, organisation, seats included and renewal or end date.

The licence is verified offline and stored in the database, not in the chart, so no Helm value
can switch Enterprise features on. Without a licence, every admin tab offers
**Get enterprise license**, which opens a checkout for billing email, organisation and seats, and
**Retrieve license** for a licence already paid but not yet activated.

With a licence, every user who signs in gets a seat automatically; untick it to free the seat.
The instance reports its seat count to the licence service, which also renews the licence token.
Only an aggregate user count is sent. **Last check-in** shows the most recent successful report.

### Check renewal health

Open **Settings → License** as an admin. For an activated licence the card shows:

- **Last successful report**, or **never** before the first successful renewal.
- **Enterprise features stop without renewal**, the expiry of the currently verified token.
- **Last report error**, with its timestamp, or **none**. Errors remain visible across backend
  restarts and are cleared when a renewal succeeds.

A warning appears seven days before the token expires and remains after expiry. Operators can
change the lead time with `ee.license.reportWarningDays` (0–365, default 7). Zero warns only at
expiry. This setting affects the warning, not licence validity or the reporting schedule.
Reporting normally runs every 24 hours (`ee.license.reportIntervalHours`), starting about 30
seconds after the backend starts. Opening the page or **Refresh license status** reloads the
status; the page does not send a report or continuously poll. No external notification is sent.

If reporting fails, restore backend connectivity to the licence service and check your
subscription under **Billing & invoices**. A rejected report shows its HTTP status; a request
failure means connectivity or service availability needs checking. Invalid or missing renewal
tokens leave the previous token in place. A successful renewal clears the error and moves the
stop date according to the new signed token. Restart the backend to retry before its next
scheduled report if needed.

The stop date is distinct from a scheduled cancellation or a plan end date: it is when
Enterprise features stop if no further renewal succeeds. It is read from the signed token,
not calculated as 45 days after the last report. Community features remain available after
expiry, and admins can still inspect and activate a licence without an Enterprise entitlement.

## Usage limits

Admins can set a monthly API budget for everyone (**Global limit**), for a group, or for a single
user. The strictest limit that applies wins, and personal limits still apply. Details are on
[Usage and cost](/usage#organisation-wide-limits).

## Groups

**Edition:** Enterprise · **Who:** admin (groups and members), operator (where identity-provider groups are read from)

Groups give admin roles, usage limits, session and project shares and skill or MCP-server shares to
several people at once. They come from two places:

- **Identity-provider groups** are read from the user's sign-in. A leading `/` in a group path is
  dropped, so `/team/platform` becomes `team/platform`.
- **AgentHub groups** are created by an admin in the web app, with members picked from users who
  have signed in at least once.

The two are always separate groups, even when they have the same name. The web app shows the
source next to the name, for example **finance · AgentHub** and **finance · identity provider**, and
every share, role or limit refers to exactly one of them. A group your identity provider adds
later under the same name gets nothing that was given to the AgentHub group, and the other way round.

### Where identity-provider groups come from

The operator chooses the source with `ee.groups.source` (see [Chart values](/chart-values)):

| Source | The hub reads the groups claim from | Use it when |
|---|---|---|
| `accessToken` (default) | the access token the web app sends | your provider puts groups into the access token |
| `idToken` | the ID token, which the web app then also sends | your provider puts groups only into the ID token |
| `userinfo` | your provider's userinfo endpoint, called with the user's access token | your provider returns groups only from userinfo |

The claim is `groups` unless you set `ee.groups.claim`; it has to be a top-level claim. An ID token
is only accepted for this app's client id and for the same user as the access token. A userinfo
answer is only accepted for the same user, and only as JSON.

Each user's groups are read again at most every 5 minutes (`ee.groups.refreshSeconds`), on their
next request. If the source cannot be read (userinfo slow or down, no valid ID token), the hub keeps
the groups it last read and tries again a minute later. After 60 minutes without a successful read
(`ee.groups.maxStaleMinutes`) it drops the identity-provider groups until the source answers again;
AgentHub groups are not affected. A userinfo call waits at most 5 seconds (`ee.groups.userinfoTimeoutSeconds`).

### Create and manage AgentHub groups

1. Open **Settings → Usage limits & groups → Groups & roles**.
2. Type a name under **new AgentHub group** and click **Create group**.
3. In the member list that opens, click into the field: it suggests people who have signed in,
   most recently active first. Type part of a name, username or email to narrow the list
   (for example `jones` finds "Robert Jones"). Pick someone with a click, or with the arrow keys
   and **Enter**, then click **Add member** (or press **Enter** again). Click **Remove** to take
   someone out.

People already in the group are listed as "already a member" and cannot be picked again. Someone
who has never signed in does not appear and cannot be added; ask them to sign in once. Typing an
exact username without picking a suggestion still works. Only admins get suggestions, and only for
AgentHub groups; identity-provider groups take their members from your provider. On a touch
screen the suggestions are tall enough to tap (44 px).

Click the member count of any group to see its members. Identity-provider groups list who signed in
with them; their members can only be changed at your provider.

Changes take effect on the member's next request; they do not need to sign in again.

**Delete** removes an AgentHub group together with its role, its usage limit and every session,
project or library share made with it. A group you create again under the same name starts empty. Deleting a
group, or removing a member, that would leave nobody as admin is refused.

### Map groups to roles

Pick **admin** or **user** next to any group. Members of an admin group can open the admin area; a
user group only labels its members. To map an identity-provider group nobody has signed in with
yet, type its name in the last row and click **Map**; its first member is then an admin from their
first request. Groups are also used for [group limits](/usage#organisation-wide-limits), for
[session shares](/sharing#share-with-a-group), [project shares](/sharing#share-a-whole-project) and for sharing skills and MCP servers.

Without a valid licence, groups are not read or applied; they come back when the licence does.

Not tested: a real external identity provider. The sources were tested with real signed tokens and
a real userinfo endpoint from a local test provider.

## Allowed agents

**Usage limits & groups → Allowed agents** restricts which agents (Claude, Codex, Cursor, OpenClaw,
OpenCode) can be used for new sessions. Leave every box unticked for no restriction. A session with
an agent that is not allowed is refused on create, edit, start, resume and duplicate, with a message to
ask an administrator. Without a valid licence, every agent is allowed.

## Operator settings

Some admin matters are chart values, not UI settings: `ee.admins`, `ee.billingPortalUrl`, and the
Slack integration (`ee.slack.*`). See [Chart values](/chart-values) and [Slack](/slack).
