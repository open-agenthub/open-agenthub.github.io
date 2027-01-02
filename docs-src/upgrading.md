# Upgrading

## Session telemetry

After installing the server and runtime update for session telemetry authentication, restart
existing Claude sessions so their usage continues to be recorded. New Claude sessions receive
the telemetry environment automatically. This applies in both editions.

If you use a custom `telemetry.otlpEndpoint`, metrics go to that collector without a session
callback credential and do not count in AgentHub. Leave the setting empty for AgentHub usage.
See [telemetry collectors](/chart-values#telemetry-collectors).

## The `--reuse-values` trap

`helm upgrade --reuse-values` reuses the values from the last release and merges your new
`--set` flags on top. What it does **not** do is pick up defaults that were added to the
chart since that release was installed.

So when a chart version introduces a new top-level key, an upgrade with `--reuse-values`
leaves that key unset — and any template that reads it unguarded fails:

```
Error: UPGRADE FAILED: template: open-agenthub/templates/signal-cli.yaml:1:14
  executing "open-agenthub/templates/signal-cli.yaml" at <.Values.chat.signal.enabled>:
    nil pointer evaluating interface {}.enabled
```

The error names the template, not the cause, which makes it a genuinely confusing dead
end. Nothing is wrong with your command; the values simply have a hole in them.

### The fix

Use `--reset-then-reuse-values` (Helm 3.14 and newer). It resets to the chart defaults and
then re-applies the values you supplied, so new keys arrive with their defaults:

```bash
helm upgrade agenthub agenthub/open-agenthub -n agenthub --reset-then-reuse-values \
  --set chat.telegram.enabled=true
```

### The better fix

Keep a values file per environment and pass it with `-f`. Then nothing is implicit:

```bash
# Export what the release currently has, once
helm -n agenthub get values agenthub -o yaml > my-values.yaml

# Edit it, then from here on
helm upgrade agenthub agenthub/open-agenthub -n agenthub -f my-values.yaml
```

That file holds secrets — database password, S3 keys, bot tokens — so keep it out of
version control.

## Image versions follow the chart

Since chart 1.19.0, `image.tag` is empty by default and means the chart's `appVersion`: chart
X.Y.Z runs the images of release X.Y.Z, and upgrading the chart moves every component — backend,
frontend, browser, renderer and all agent runtimes — to the new release. Check what a release
runs with:

```bash
kubectl -n agenthub get deployment agenthub-backend -o jsonpath='{.spec.template.spec.containers[0].image}'; echo
```

Earlier charts defaulted to `latest` with `pullPolicy: IfNotPresent`. Such an install ran
whatever image its nodes had pulled first, which could be newer than the chart, and an upgrade did
not move it. After upgrading to 1.19.0 or later it runs the matching release images instead.

If you set `image.tag` yourself, nothing changes: an explicit value always wins. To keep following
the newest build on purpose, set `image.tag: latest` together with `image.pullPolicy: Always` and
`agent.pullPolicy: Always`.

## Installs without OIDC: the API key

Releases up to 1.4.0 ran with no login at all when `oidc.authority` was empty, the chart
default: every request was the admin user `dev`. Later releases require a login, and the backend
**refuses to start** without one.

A plain `helm upgrade` (with `-f`, `--reset-then-reuse-values` or `--reuse-values`) handles this
for you. The chart generates an API key into the Secret `agenthub-api-key` and keeps it on every
later upgrade. Because the release existed before the key, the key acts as `dev`, so your
sessions, credentials and projects stay where they are. After the upgrade, read the key and
enter it when the UI asks:

```bash
kubectl -n agenthub get secret agenthub-api-key -o jsonpath='{.data.api-key}' | base64 -d; echo
```

Scripts send it as `Authorization: Bearer <key>`. Personal API tokens and the remote MCP keep
working; the MCP consent screen now asks for the key.

- **GitOps (`helm template`)**: the chart cannot read the Secret back there, so a generated key
  would change on every render. Create a Secret with a key of at least 32 characters, then set
  `auth.apiKey.existingSecret=<name>` and, on an existing install, `auth.apiKey.owner=dev`.
- **Rotating the key**: write a new value into the Secret's `api-key` and run
  `kubectl -n agenthub rollout restart deployment/agenthub-backend`.
- **Local development only**: `auth.insecureDevMode=true` restores the old open mode, with a
  warning in the log and in the UI.

Preview such an upgrade with `--dry-run=server`. With `--dry-run=client`, the chart cannot see
the existing Secret and shows a key and owner it would not actually use.

## Moving from the quickstart API key to team login

Switching an install from the API key to OIDC is a `helm upgrade` with the `oidc.*` values and
`ee.admins`, as described in [Move the quickstart to team login](/getting-started#move-the-quickstart-to-team-login).
The switch changes who can sign in, not who owns what: everything created with the key stays
with the key's user (`admin`, or `dev` on installs from before the API key).

Afterwards:

1. Sign in as the admin named in `ee.admins`, and have the person the pilot data belongs to sign in
   once.
2. Pause any session that is still running under the key's user.
3. Hand the data over under **Settings → Users & seats**, with or without stored credentials:
   [Hand over data from API-key mode](/admin#hand-over-data-from-api-key-mode).
4. Revoke the key user's seat and personal API tokens once nothing is left under that name.

## Checking what an upgrade will change

A chart upgrade brings *every* change since the version you are on, not just the flag you
came for. Render it first and look before you apply:

```bash
helm upgrade agenthub agenthub/open-agenthub -n agenthub -f my-values.yaml --dry-run=client
```

New keys in the rendered ConfigMap are the quickest signal of how far the chart has moved.

## Rollouts and single-replica constraints

The backend defaults to two replicas. Enabling Telegram or Signal forces it to one,
because both integrations allow only a single consumer — see
[Chat integrations](/chat#one-replica-only). With one replica a rolling update briefly runs
the old and new pod at the same time, so expect:

- A short window where the messenger poller logs a conflict. It resolves itself as soon as
  the old pod terminates.
- No failover while the single pod restarts.

Neither loses data: Telegram buffers updates by offset for about 24 hours.

## Schema changes at startup

**Community and Enterprise · operator.** The backend creates and migrates its database schema
itself, one replica at a time, before it answers `/healthz`. Since 1.21.3
([issue #538](https://github.com/open-agenthub/open-agenthub/issues/538)), it remembers which
schema changes it has already applied, in a table called `schema_scripts`:

- **A restart with an unchanged schema runs no schema changes.** A replica no longer waits for
  long-running database transactions, and does not hold up the other replicas' requests while
  it starts.
- **The first start after an upgrade** applies what changed. If another transaction holds a
  table it needs, the replica waits at most 2 seconds at a time, backs off so that live requests
  get through, and tries again. In our tests, requests to the running replicas waited at most
  about 2 seconds per attempt; this is not a total limit, since several attempts or other locks
  can hold requests up for longer. Each wait is logged with the transactions that were open:

  ```
  Schema script PostgresSessionStore waited 2000 ms for a table lock and backed off (attempt 1);
  retrying in 500 ms. Open transactions: pid 4711 (open-agenthub, idle in transaction, 42 s)
  ```

- **After 3 minutes** of such waits for one store, or once the replica's 10-minute startup budget
  is used up (before the chart's startup probe would restart it), the replica stops with
  `Schema script … could not lock its tables` and the same list of transactions. See
  [Troubleshooting](/troubleshooting#schema-script-could-not-lock-its-tables).

The first start of this release on an existing database applies every store's schema once,
because nothing has been recorded yet. Do not delete `schema_scripts`: without it, the next
start applies everything again.

Releases before 1.21.3 ignore `schema_scripts`: if you go back to one, it runs its schema
statements on every start as before, with its earlier waits. When you then return to 1.21.3, it
finds its recorded changes unchanged and runs none. If you go back to a release
that is itself 1.21.3 or newer and has different schema scripts, it applies its schema once on its
first start, and the next upgrade once again, both with the bounded waits. This is
not a general guarantee that older versions work with a newer schema.

## Version notes

What each release asks of an operator when upgrading to it. Releases not listed here need nothing
beyond a normal `helm upgrade`. When you skip versions, apply the notes of every release in between.

Many releases ship new agent runtime images. A running session keeps its old image until it
restarts: use **⋯ → Update now** in the session bar, or pause and resume the session. With
`agent.autoUpdateRuntimeImages` on, idle interactive sessions are updated automatically.

### 1.0.0

- From 0.13.x, new chart values arrive: helper containers (`sessionContainers.*`), model
  endpoints (`agent.modelEndpoints`), automatic runtime image updates, session resource limits
  and floors, and video limits (`files.maxVideoBytes`). Review them in your values file.
- Restart running sessions once so they start from the new runtime images.
- Optional: remove what earlier session deletions left behind in object storage. As an admin,
  call `POST /api/admin/session-storage-cleanup/dry-run`, review the listed prefixes, then send
  the returned token to `POST /api/admin/session-storage-cleanup/apply` within 15 minutes.

### 1.2.0

- Restart running sessions to get the new runtime images and the `/tmp` setup with the sticky bit.
- The integrated browser gets them the next time its pod is created (`browser_stop`, then
  `browser_start`).

### 1.3.0 and 1.4.0

Both releases fix provider login data in stored session archives and add an admin cleanup. Run the
1.4.0 cleanup; see [Archive cleanups after 1.3.0 and 1.4.0](#archive-cleanups-after-1-3-0-and-1-4-0).

### 1.5.0

**Breaking for installs without OIDC:** the backend requires an API key and refuses to start
without one. See [Installs without OIDC: the API key](#installs-without-oidc-the-api-key).
Installs with `oidc.authority` set are not affected.

### 1.6.0

- New values `backend.forwardedHeaders.knownProxies` and `knownNetworks`. They default to loopback
  and the private ranges; narrow them to your ingress controller's source range.
- New value `sharing.userSuggestionsEnabled` (Enterprise sharing), default `true`.

### 1.7.0

Restart running sessions to get the new runtime images and agent CLIs.

### 1.8.0

- The backend gets a startup probe that allows about 10.5 minutes, so one replica can wait for
  another replica's schema migration.
- Schema migrations run on the first start, one replica at a time. The first start also prunes
  orphaned rows and holds write locks on the share, MCP policy and Slack thread tables until it
  commits. Session and share writes can be delayed for that time, depending on table size.
- Restart running sessions to get the new runtime images and CLIs.

### 1.9.0

- The backend shares one Postgres pool per replica. New values `backend.database.maxPoolSize`
  (20) and `backend.database.lockPoolSize` (10).
- Check the connection budget before upgrading or scaling: up to 32 connections per replica, 64
  for two replicas, 96 during a rolling update. See [Chart values](/chart-values#the-connection-budget).
- **If you set `Maximum Pool Size` in `externalDatabase.connectionString`, `maxPoolSize` now
  overrides it.**

### 1.10.0, 1.10.1 and 1.12.1

Restart running sessions (for 1.10.1, Claude Code sessions) to get the updated runtime.

### 1.12.0

The chart narrows the egress rule that lets session pods reach object storage. If your external
object storage is reached **by DNS name on a port other than 80 or 443**, set
`agent.storageEgress.cidrs` to its networks, or add the port to `agent.extraEgressPorts`, **before
upgrading**. This matters most if you had the bundled storage enabled and reached external storage
on port 3900 through the old rule. Without it, affected sessions cannot save or restore their
state; stored objects remain. Watch for the warning in the `helm upgrade` output.

### 1.14.0

- The bundled Postgres is initialised in an init container. Existing data directories (a non-empty
  `PG_VERSION`) are left alone. Back up as usual before upgrading.
- New value `postgres.appArmorUnconfined` (default `false`), a last resort for hosts whose AppArmor
  profile denies Postgres its own signals. For production, use `externalDatabase.connectionString`.
- Restart running sessions to get the updated runtime images.

### 1.14.1

Deploy the new backend and frontend. Running sessions need no runtime update.

### 1.32.0

- **Back up before upgrading** (database and object storage) if you want to keep long session
  histories as they are. With `agent.historyTrimExisting` on (the default), the backend trims
  every stored session history longer than `agent.historyMaxMiB` (8 MiB) to its newest part.
  It starts two minutes after start-up and repeats daily. The older messages of those sessions
  can no longer be shown in the Workspace, in shared links, through the API or in the MCP tools.
  Raising the limit later does not bring them back.
- Not cut: the agent's own conversation in the session's saved state. Resume continues with the
  whole conversation, and so does [continuing a session locally](/local-sessions). The terminal
  history was already limited to 1 MB and is unchanged.
- To keep stored histories untouched, set `agent.historyTrimExisting=false`. Since 1.31.1, they
  are shown only up to the limit anyway.
- Restart running sessions to get the new runtime images. Sessions on a custom image built from
  an older runtime resume correctly, but cannot recover the last turns their saved state missed
  from a trimmed history.

### 1.46.1

**Security fix: move every session to the new runtime.** Before 1.46.1, the first message of a
session could be read as command-line options of the agent program when it had that form.

- Update the hub first. Then move every existing session to the new runtime: choose
  **⋯ → Update now** in a running session, or pause and resume it. A paused session gets the new
  runtime when you resume it. A session that still uses an older runtime keeps the old behaviour.
- Before you restart a session, look at its menu. If it says **State not saved**, wait for the next
  successful save first.
- If you pinned runtime images or digests, update them. If you build your own images, rebuild them.
- Until everything is updated, check your [webhooks](/settings#webhooks) for prompt templates whose
  first text comes from a pull request, such as <code v-pre>{{title}}</code> or <code v-pre>{{description}}</code>. Replace such a
  webhook with one whose template begins with fixed text that you write. It has a new address and
  secret, which you enter at your git host. This lowers the risk for the time being; it does not
  replace the update.

### 1.47.0

- Update the hub first, then the sessions: choose **Update now**, or pause and resume them.
- Finish updating all hub replicas before starting or resuming tasks with attachments,
  because an older replica can resume a task without its files.
- Look for a forgotten `deny` in `opencode.json` files. It now
  [takes effect](/questions-approvals#permission-requests); before, AgentHub's approval overrode it.
- Secrets whose name begins with `BUN_` no longer reach a session as a variable.
  [Rename them or deliver them as a file](/secrets#storing-a-secret). While old and new hub replicas
  run side by side, an old one can still hand over such a variable; the next change or start settles that.
- An `enabled_providers` list from an organisation's remote OpenCode configuration is not kept. Put it into
  `opencode.json`.

### 1.48.0

**Security fixes: move every session to the new runtime.** They concern sessions that work on repositories
which people you do not trust can change. Read the
[release notes](https://github.com/open-agenthub/open-agenthub/releases/tag/v1.48.0) for the details.

- Update the hub first. Then move every existing session to the new runtime: choose
  **⋯ → Update now** in a running session, or pause and resume it. A paused session gets the new
  runtime when you resume it. A session that still uses an older runtime keeps the old behaviour.
- If the menu of a session says **State not saved**, wait for the next successful save first.
- If you pinned runtime images or digests, update them. If you build your own images, rebuild them.
- If a session worked on a repository that someone you do not trust could change, revoke and replace the
  provider keys and custom endpoint keys it used, and revoke or renew its provider sign-in as far as the
  provider supports that. This is a precaution; it does not mean that a key was read.
- Replace such a Claude Code or OpenCode session with a new one and delete the old one, which ends its access token for AgentHub.
  Keep files you need before you delete it.
- Until everything is updated, work only on repositories you trust. Afterwards, too, you can
  [start a session without the repository's own agent settings](/repository-settings). This is not a sandbox: the
  agent still reads the repository and can run its code.
- OpenCode no longer uses a `provider` block from a repository's `opencode.json` or from an organisation's remote OpenCode
  configuration. To use a provider of your own, choose **Own endpoint** for the session.
- OpenCode: tools of a repository's MCP server have a new name in rules, for example `mcp__team__read` instead of
  `team_read`. Change lists that contain the old name; an **Always allow** under it is asked once more. If two of your
  servers have similar names, such as `docs` and `docs_x`, a tool can need an entry for both. The refusal says which one is missing.
- People you share a skill with see its versions from the start of the sharing. For existing shares, the version that
  is current at the update counts as the first.

### 1.52.0

**Only if you set `chat.signal.image` yourself,** for example to go back to the old Signal service: the chart no longer
runs `signal-cli-rest-api` images up to 0.100. With one of them Signal stays off after the update. Your account is not
changed. Check what you have set:

```bash
helm -n agenthub get values agenthub -o yaml | grep -A5 signal:
```

Set the new image with the update. If you use a values file, write the new image there instead. Only removing the line
is not enough with `--reset-then-reuse-values`, which keeps the old value:

```bash
helm upgrade agenthub agenthub/open-agenthub -n agenthub --reset-then-reuse-values \
  --set chat.signal.image=bbernhard/signal-cli-rest-api:0.102@sha256:6b35b3527459aec9c459398de33f4f229239b3f17b0989d4bceb5191ad71fca9
```

An image of your own that has a file `/entrypoint.sh` is stopped as well. Give the file another path. The reason is in
the log:

```bash
kubectl -n agenthub logs deploy/agenthub-signal-cli -c keep-account
```

### Archive cleanups after 1.3.0 and 1.4.0

Releases up to 1.3.0 could store provider login data in session state archives in object storage:
Claude Code's configuration backups (up to 1.2.0), the Claude login file (0.1.0 to 0.4.0), and
temporary login copies of all five agents (0.13.0 to 1.3.0). 1.3.0 and 1.4.0 stop new archives
from containing them. Already stored archives need an admin cleanup.

The 1.4.0 cleanup, `provider-logins`, covers everything the 1.3.0 `claude-backups` cleanup
covers and more. Run it even if you already ran the 1.3.0 one; a repeat run is safe.

1. Deploy 1.4.0 or later.
2. Pause interactive sessions and wait until their pods are gone. Pausing returns before the pod
   has exited.
3. Run the cleanup per owner. `OWNER` is the session owner exactly as stored, normally the
   username; **Settings → Users & seats** lists it under **Admins & roles**. Authenticate as an admin
   with an OIDC access token, or with the API key on an install without OIDC. Preview first:

   ```bash
   curl -fsS -X POST https://hub.example.com/api/admin/session-storage-cleanup/provider-logins \
     -H "Authorization: Bearer $ADMIN_TOKEN" -H 'Content-Type: application/json' \
     --data '{"owner":"OWNER","apply":false}'
   ```

   Then send the same request with `"apply":true`. The result reports counts only: `scanned`,
   `missing`, `clean`, `rewritten`, `skipped`, `failed`. `skipped: 0` and `failed: 0` mean every
   archive was handled; otherwise repeat after the reported sessions have stopped.
4. Resume the sessions.
5. Scheduled sessions are skipped while their CronJob exists. Their archive is replaced only after
   a run on the new runtime has written it successfully; check that such a run completed.
6. Revoke provider logins at the provider if they may be affected: Claude logins used under 0.1.0
   to 0.4.0, and logins installed, refreshed or replaced while sessions ran 0.13.0 to 1.3.0.
   Cleaning an archive or deleting a session does not revoke a login.
7. Rotate credentials you configured as literal MCP header or environment values for Claude
   sessions.

The cleanup does not reach values running processes already loaded, copies a CLI made itself,
or your storage's object-version history and backups. Assess those separately.

## Shared protection keys and secret recovery

**Community and Enterprise · operator and affected secret owner.** For the release containing
[issue #458](https://github.com/open-agenthub/open-agenthub/issues/458), the Helm chart supplies
a stable wrapping Secret for a shared Postgres key ring. Use a values file so the new chart
defaults arrive. For offline/declarative rendering, configure
[`dataProtection.existingSecret`](/chart-values#shared-protection-keys) before upgrading.

**Values encrypted before the update with keys that are already lost need to be entered
again.** The update cannot recover a lost key. Unreadable values are retained, and list pages
remain available:

- In **Library → MCP servers**, a secret-unavailable hint tells the owner to edit the entry
  and re-enter the secret. Administrators repair organisation catalog entries. A configured
  secret remains marked as present until explicitly replaced or cleared.
- In webhook settings, an affected trigger shows a recovery hint. Recreate it, then update
  the delivery URL and secret in the repository's webhook settings. An administrator can
  instead restore the original keys before you recreate anything.
- Register affected session API sources again with their secrets. Restart sessions to get
  new gateway tokens, and repeat any pending storage-cleanup dry run.

The backend logs the number of unreadable stored secrets and recovery instructions. Operations
that need an unreadable secret fail clearly until repaired. Editing an MCP server without
supplying a new secret preserves the existing encrypted value.

If old file keys are still available, retain/export them **before replacing the old pods**.
The backend automatically attempts migration from the surviving default HOME key directory.
For an exported ring, mount it read-only and configure `DataProtection__LegacyKeysDirectory`
and `DataProtection__LegacyApplicationName` to the exact original application discriminator
(the old content-root path, normally including its trailing directory separator). Successfully
readable values are rewritten using the shared ring. Old transient tokens are reissued rather
than migrated. When several old pods had separate rings, preserve each export and migrate
with each original ring; a single export cannot recover another pod's lost keys.

Afterward, include both the database and wrapping Secret in your backup/restore procedure.
Do not delete or regenerate the Secret when retaining the database. A wrong/missing wrapping
identity stops backend startup rather than replacing the ring.
