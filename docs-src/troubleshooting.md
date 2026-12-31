# Troubleshooting

## Sessions

### Agent stopped unexpectedly

A native agent terminated by a signal is shown as **Failed**, even when its terminal reports
an exit code of zero. Check the session's failure details and container status to identify
why it stopped. The signal is retained in the failure reason when available. A normal
successful agent exit remains **Succeeded**.

This status behavior applies to Community and Enterprise sessions; it does not change
sharing roles or grant access to failure details beyond the session's existing permissions.
A failure status does not reconstruct missing native state or workspace files. Preserve
needed files before deleting the session.

### Sessions did not come back after an outage

Sessions come back on their own after a node or server outage; see
[After a server or node outage](/sessions#after-a-server-or-node-outage). A session that stays
**Paused** with *Paused after an interruption* shows why the hub gave up, for example a usage limit or
a restart that kept failing. Fix the cause and press **Resume**. A session that shows **Failed**
ended on its own before or during the outage and is not restarted automatically.

## Helm

### Backend remains unready after a node restart

If the bundled database stays in recovery and sessions cannot resume, check for
[AppArmor signal denials on the node](/guide/k3s-version.md#postgres-stays-in-recovery-after-a-node-restart).

### `nil pointer evaluating interface {}.enabled`

An upgrade with `--reuse-values` did not pick up a chart key that was added after your
release was installed. Use `--reset-then-reuse-values`, or keep a values file and pass it
with `-f`. Full explanation in [Upgrading](/upgrading).

### `chat.telegram/chat.signal require backend.replicas=1`

Working as intended — see [one replica only](/chat#one-replica-only). Add
`--set backend.replicas=1`.

## Backend startup

### `Schema script … could not lock its tables`

A replica tried to apply a schema change for 3 minutes, but another database transaction kept
a lock on the table. The message lists the open transactions with their process id
(`pid`), application name, state and age. Usually one of them is `idle in transaction` and
several minutes old. A client left it open, or a stuck process holds it. End that transaction
in Postgres after checking that the transaction can be ended, for example with
`SELECT pg_terminate_backend(PID)`, replacing PID with the reported pid. Or stop the client that
opened it. Then let Kubernetes restart the replica. The running replicas keep
serving while the new one waits. See [Schema changes at startup](/upgrading#schema-changes-at-startup).

## Telegram

### Nothing arrives, and the log looks fine

The backend logs nothing on success, so silence is not evidence of anything. Query the bot
directly:

```bash
curl -s "https://api.telegram.org/bot<token>/getMyCommands"
```

An empty `result` means the backend never reached Telegram. See
[verifying Telegram](/chat#verify-telegram).

### `Telegram long polling not started (no bot token / disabled)`

The configuration did not reach the pod. Check both:

```bash
kubectl -n agenthub get cm agenthub-config -o yaml | grep Telegram
kubectl -n agenthub get secret agenthub-secrets -o jsonpath='{.data}' | grep -o Telegram
```

If the ConfigMap has no `Chat__Telegram__*` keys at all, your deployed chart revision
predates the chat integration — upgrade the chart, not just the values.

### `Conflict: terminated by other getUpdates request`

Two pollers are talking to the same bot. For a few seconds during a rolling update this is
normal. If it persists, `backend.replicas` is greater than 1, or a second deployment
(a dev cluster, a laptop) is using the same bot token. Use a separate bot per environment.

## Git connections

### The Connect buttons do not appear

The UI shows them only when at least one provider has a client id *and* a secret. Check:

```bash
curl -s https://<your-host>/api/config
```

`"gitEnabled": true` means the backend sees a usable provider.

### Connect just returns me to the start page

No error, no entry in the backend log — because the request never reached the backend. The
authorize URL was relative, so the browser navigated back into the app, the SPA fallback
answered with `index.html`, and the router rewrote the address bar.

The cause is a provider whose `baseUrl` is set to an **empty string** rather than left out:

```yaml
providers:
  - id: gitlab
    baseUrl: ""     # ← this, not "unset"
```

Omit the key entirely to use the public instance. Fixed in the chart and the backend since
this was found, but an older release combined with an explicit `baseUrl: ""` still shows
it. Check what actually reached the pod:

```bash
kubectl -n agenthub exec deploy/agenthub-backend -- printenv | grep BaseUrl
```

The variable should be absent, or hold a real URL — never present but empty.

### "The requested scope is invalid, unknown, or malformed"

GitLab only grants scopes that were ticked when the application was registered. Open the
application in GitLab and tick the ones your values file asks for — see
[Git integrations](/git#at-the-provider). GitHub cannot produce this error.

### OAuth breaks after every restart

`git.stateKey` is unset, so a random key is generated at startup and the signed state from
before the restart no longer validates. Set a fixed random string of 32+ characters.

### `redirect_uri` mismatch at the provider

The registered URI must match `https://<your-host>/api/git/callback/<provider-id>` exactly,
including the provider id from your values file. Also make sure you did not register the
OIDC login callback (`/auth/callback`) by mistake — see [Git integrations](/git).

## Sessions

### The agent is stuck waiting on a permission prompt

Prompts expire after about 30 minutes. Answer in the web terminal, in your messenger, or
switch on [auto approve](/auto-approve) — enabling it also resolves the prompts that are
already pending.

### The agent shows "Working" for hours and my message is not delivered

The turn shows no observed progress signals. In our tests, Codex waited with no time limit on a
model response that never finished, and on a model service it could not reach. After 20 minutes the Workspace shows
**No progress for N min** with an **Interrupt** button. Click it, or press Esc in the terminal:
in our tests the turn stopped, and once the CLI was ready again it took the waiting messages. See
[A turn that makes no progress](/workspace#a-turn-that-makes-no-progress).

### The terminal looks connected but nothing moves

The page replaces a connection when the browser comes back online, when the tab becomes visible after a minute or more, and after a suspended page resumes;
see [When the connection drops](/workspace#when-the-connection-drops). If the network changed
while the tab stayed in front and the browser did not notice, switching to another tab and back
after a minute, or reloading the page, starts a new connection.

## Provider login

### `/login` is unavailable in the Workspace interface

This happened on 1.0.0-rc.1, where a Workspace session could lack a terminal. Since 1.1.0,
Claude Code and Codex show a sign-in card in the Workspace, and every agent can sign in through
**Terminal** in the session bar. Update to a current release; see [Provider login](/provider-login).

## Local continuation and MCP

For missing archives, incompatible transcripts, and HTTP 409 during a return upload, see
[local transfer troubleshooting](/local-sessions#troubleshooting). For HTTP 503, OAuth
redirect errors, and stdio token configuration, see [MCP checks](/mcp#first-checks).

## Reading the logs

```bash
kubectl -n agenthub logs deploy/agenthub-backend --tail=200
kubectl -n agenthub logs deploy/agenthub-backend --since=5m | grep -i telegram
```

Bot tokens and client secrets are kept out of these logs deliberately. If you ever see a
credential in there, that is a bug worth reporting.

## Collect diagnostics for support

An operator can create a local JSON [support bundle](/support-bundle), review it, and choose
whether to share it. Logs are excluded by default. Nothing is uploaded automatically.
