# Chart values for operators

The Helm chart has many values; this page covers the ones an operator of Open AgentHub 1.14.1
most often needs to set or change. Defaults are those of `helm/open-agenthub/values.yaml` at
v1.14.1. For everything else, read the
[values file](https://github.com/open-agenthub/open-agenthub/blob/main/helm/open-agenthub/values.yaml)
itself; its comments explain each key.

**Edition:** Community (Enterprise-only values are marked) · **Who:** operator

::: tip Keep a values file
Pass your settings with `-f my-values.yaml` rather than `--reuse-values`, so new defaults
arrive with each upgrade. See [Upgrading](/upgrading).
:::

## Images

| Value | Default | What it does, when to change it |
| --- | --- | --- |
| `image.registry` | `ghcr.io/open-agenthub/open-agenthub` | Base path of every component image. Change it for a mirror or your own build. |
| `image.tag` | empty (= the chart's `appVersion`) | Selects the backend, frontend, browser, renderer and all five agent runtimes at once, so they always move together. Empty installs exactly the release the chart belongs to, and a chart upgrade moves every image. Set it only to deviate on purpose; quote a commit-SHA tag, or YAML may read it as a number. |
| `agent.pullPolicy` | `IfNotPresent` | Use `Always` (with `image.pullPolicy: Always`) only if you set a moving tag such as `latest`, so nodes do not keep a stale image. |
| `agent.defaultAutoApprove` | `true` | New sessions run tools without asking unless turned off. An admin override in **Settings → Session defaults** takes precedence. [Auto approve](/auto-approve) |
| `agent.autoUpdateRuntimeImages` | `false` | Replaces an outdated runtime image in a running session automatically, but only when the session confirms it is idle. Interactive sessions only; autonomous runs are never restarted, and object storage is required. Sessions can override it under **Edit session → Automatic runtime image updates**. Otherwise the owner uses **Update now**. |

## Backend and database

| Value | Default | What it does, when to change it |
| --- | --- | --- |
| `backend.replicas` | `2` | Backend pods. Telegram or Signal ([Chat](/chat)) need exactly `1`; the chart refuses to render otherwise. |
| `backend.database.maxPoolSize` | `20` | Shared Postgres pool per replica. Overrides a `Maximum Pool Size` in `externalDatabase.connectionString`. |
| `backend.database.lockPoolSize` | `10` | Separate pool for connections that hold a database lock (integrated browser starts, token refreshes, sweeps, role changes). |
| `externalDatabase.connectionString` | empty | Your own Postgres, used when `postgres.enabled=false`, e.g. `Host=db.your-org.example;Database=agenthub;Username=agenthub;Password=...`. |
| `postgres.enabled` | `true` | Runs the bundled Postgres. Requires `postgres.password`. |
| `postgres.persistence` / `postgres.storage` | `true` / `5Gi` | PVC for the bundled database. `persistence: false` uses an emptyDir and loses data on restart: testing only. |
| `postgres.appArmorUnconfined` | `false` | Last resort, see below. |

### Shared protection keys

**Community and Enterprise · operator.** The release containing
[issue #458](https://github.com/open-agenthub/open-agenthub/issues/458) stores the backend's
Data Protection key ring in Postgres. Replicas and replacement pods use the same keys for
stored MCP secrets, webhook secrets, gateway tokens and cleanup previews.

| Value | Default | What it does |
| --- | --- | --- |
| `dataProtection.existingSecret` | empty | Empty: Helm generates and retains `agenthub-data-protection`. Set a Secret name to supply your own RSA PEM certificate (`tls.crt`) and matching private key (`tls.key`), at least 2048 bits. The Secret must be in the backend namespace. |

Normal `helm install` / `helm upgrade` reuses the generated Secret. It is deliberately
retained on uninstall: keep it if you intend to restore or reconnect the same database.
**Back up Postgres and this Secret together.** Losing or replacing the wrapping identity
prevents the backend from reading the existing ring; startup stops with an error.

For a declarative deployment or offline `helm template`, create and manage a stable Secret
first, because an offline render cannot look up an existing generated Secret:

```yaml
dataProtection:
  existingSecret: my-data-protection
```

Create the Secret from your certificate and private-key files:

```sh
kubectl -n agenthub create secret tls my-data-protection --cert=certificate.pem --key=private-key.pem
```

This certificate wraps stored keys; it does not need to be your ingress TLS certificate.
Restrict access to the private key. Restart backend pods after changing Secret input. Do not
replace the certificate as a routine rotation: historical ring entries and database backups
still need the old private key. Overlapping decryption certificates require operator-provided
backend configuration; see the
[rotation decision](https://github.com/open-agenthub/open-agenthub/blob/main/docs/data-protection.md).

Outside the chart, every backend requires the same `DataProtection__CertificatePem` and
`DataProtection__PrivateKeyPem` environment values. No key directory in HOME is needed.
See [upgrade recovery](/upgrading#shared-protection-keys-and-secret-recovery).

### The connection budget

Each replica uses at most `maxPoolSize + lockPoolSize + 2` connections: one for change
notifications, and one for the schema migration lock during startup. With the defaults that is 32 per
replica, **64 for two replicas, and briefly 96** while a rolling update runs one extra (surge) pod.
In practice a replica holds about 3 connections after startup and about 20 under load, but the
database has to allow for the ceiling.

Many managed Postgres plans allow only `max_connections=100`, a few of them reserved by the
provider. Backups, migrations and other clients come on top. On such a plan, lower `maxPoolSize`
(say to 15) or raise `max_connections` **before** you add a replica.

`lockPoolSize` caps how many locked operations one replica can run at the same moment. A request
that finds the lock pool full waits up to 15 seconds, then fails.

### Bundled Postgres

The bundled database is meant for evaluation and small installs. Since 1.14.0 it is initialised in
an init container, which avoids a shutdown signal that some hosts' AppArmor profile denies. A
volume whose data directory already has a non-empty `PG_VERSION` file is left alone, so
existing databases are not initialised again.

On such a host, later operations that need the same signal can still fail: a manual `CHECKPOINT`
and crash recovery, and probably backups that request a checkpoint. **For production, use an
external database.** `postgres.appArmorUnconfined: true` runs the bundled Postgres pod without
AppArmor confinement. That weakens its security profile, so use it only as a last resort. The
decision record
[postgres-startup.md](https://github.com/open-agenthub/open-agenthub/blob/main/docs/postgres-startup.md)
explains the trade-off.

## Object storage and session egress

Object storage holds session state, scrollback, transcripts and files. Without it, sessions run,
but cannot be resumed and have no history.

| Value | Default | What it does, when to change it |
| --- | --- | --- |
| `objectStorage.enabled` | `false` | Deploys a single-node S3-compatible store in the cluster and wires `s3.*` to it. It needs a one-time bootstrap (layout, bucket, key); the README's object storage section has the commands. |
| `s3.serviceUrl` | empty | Your own S3-compatible endpoint, as the backend reaches it. Set values win over the bundled store. |
| `s3.publicUrl` | empty | Leave empty to stream browser uploads and downloads through the API. |
| `agent.storageEgress.cidrs` | `[]` | Destination networks for external storage reached **by DNS name on a port other than 80 or 443**. |
| `agent.extraEgressPorts` | `[]` | Extra TCP ports session pods may reach, to **any** destination. Ports 53, 80, 443 and 22 are always open. |
| `agent.modelEndpoints` | `[]` | Model servers inside the cluster that sessions with [Own endpoint](/sessions#own-endpoint) may reach: `namespace`, `podLabels` and `ports`. Use the container port, not the port of the Service. |
| `trustedCa.pem` | empty | Inline PEM CA bundle for the backend and all session workloads. Use it alone or leave it empty to reference existing maps. See [Your organisation’s CA](/trusted-ca). |
| `agent.trustedCaConfigMap` | empty | ConfigMap in the sessions namespace with your organisation's PEM CA bundle under `ca.crt`. Trust is configured for the agent container, the repository clone, helper containers and the integrated browser, in addition to the public roots of `agent.gitCloneImage`; images or tools that ignore these settings are not covered. See [Your organisation's CA](/trusted-ca). Applies when a session pod, browser or helper starts. |

Session pods talk to object storage directly. The chart opens the bundled store and an external
store at a literal IP address automatically. A Kubernetes network policy cannot match a DNS name,
so for `s3.serviceUrl: https://s3.your-org.example:9000` set `agent.storageEgress.cidrs` to the
endpoint's networks. If you cannot, `agent.extraEgressPorts: [9000]` opens that port to every
destination. `helm install` and `helm upgrade` print a warning when neither is set. Sessions that
cannot reach storage cannot save or restore their state.

## Sign-in and network trust

| Value | Default | What it does, when to change it |
| --- | --- | --- |
| `oidc.authority` | empty | Issuer URL of your OIDC provider. Empty means the API key below guards the instance. |
| `oidc.clientId` / `oidc.audience` | `agenthub` / `agenthub` | Client and expected `aud` claim. Empty audience skips that check. |
| `oidc.emailsManaged` | `false` | From version 1.50. States that your organisation assigns the email addresses, for providers that never send `email_verified`. Used only for [messages about shared sessions in Slack](/getting-started#confirmed-email-addresses). |
| `auth.apiKey.existingSecret` | empty | Empty: the chart generates the key into Secret `agenthub-api-key`. Set it for GitOps (`helm template`). |
| `auth.apiKey.owner` | empty | The user the key acts as, always an admin. |
| `auth.insecureDevMode` | `false` | No login at all. Local development only. |
| `backend.forwardedHeaders.knownProxies` | `127.0.0.1,::1` | Proxies whose `X-Forwarded-For` the backend trusts, for example to throttle wrong API keys per client. |
| `backend.forwardedHeaders.knownNetworks` | private ranges | Narrow both to your ingress controller's source range. |

The API key, rotation and GitOps setup are described in [Upgrading](/upgrading#installs-without-oidc-the-api-key).

## Sessions

| Value | Default | What it does, when to change it |
| --- | --- | --- |
| `agent.maxCpu` / `agent.maxMemory` | `2` / `4Gi` | Limit of every session that sets none. |
| `agent.cpuLimitCeiling` / `agent.memoryLimitCeiling` | empty | Highest limit a session may set for itself. Empty means `maxCpu` / `maxMemory`. Raise them to let single sessions use more. |
| `agent.minCpu` / `agent.minMemory` | `50m` / `256Mi` | Smallest request a session may ask for. A new session requests 500m CPU and 1Gi memory unless its owner changes that. |
| `agent.stalledTurnNoticeMinutes` | `20` | After this many minutes without observed progress signals, the Workspace says a Codex turn may be stuck and offers Interrupt ([details](/workspace#a-turn-that-makes-no-progress)). `0` turns off this notice. Codex sessions only for now; applies to sessions on the new runtime (from 1.26.0). |
| `agent.stalledTurnInterruptMinutes` | `60` | After this many minutes without observed progress signals, an autonomous or scheduled Codex run is interrupted and ends as failed; this can also stop legitimate quiet work. Interactive sessions are never interrupted by this watcher. `0` turns off the automatic interruption. Codex sessions only for now; applies to sessions on the new runtime (from 1.26.0). |
| `agent.historyMaxMiB` | `8` | MiB of each session's transcript kept as its readable history in the [Workspace](/workspace#the-conversation), shared links, the API and the MCP tools (1–64; 8 MiB is about 1,400 messages). Pods upload only this newest part, and the backend reads no more than this. Larger values cost the backend memory on every read: at 8 MiB and the default 512 Mi backend limit, eight people opening a long session at once peaked at about 430 MB. Lowering it trims stored history further; raising it later does not bring trimmed history back. The agent's own state, which resume uses, is never cut. |
| `agent.historyTrimExisting` | `true` | Trims stored histories above `historyMaxMiB` to their newest part: two minutes after the backend starts, then daily, one replica at a time. Sessions with a running pod or a schedule are skipped and retried. Each trimmed session is logged. `false` keeps stored copies as they are; they are still shown only up to `historyMaxMiB`. |
| `maxRunningSessionsPerOwner` | `50` | Concurrent non-terminal sessions per user. More are refused with HTTP 429. |
| `agent.allowRootSessions` | `true` | Lets users run a session as root, to install tools. It needs Pod Security "baseline" on the sessions namespace; set `false` to allow "restricted". |
| `agent.allowCustomImage` | `true` | Lets users pick their own container image per session. |
| `spawnMcpEnabled` | `true` | The in-session sessions MCP: child sessions, messages between sessions. [Session tools](/session-tools) depend on it, and so do helper containers. |
| `telemetry.enabled` | `true` | Claude Code usage export for the [Usage page](/usage). |
| `telemetry.otlpEndpoint` | `""` | Empty sends metrics to the internal backend. A custom collector receives no session callback credential and does not feed AgentHub usage. |

## Features

| Value | Default | What it does, when to change it |
| --- | --- | --- |
| `browser.enabled` | `true` | The integrated browser ([Browser](/browser)). |
| `browser.previewPorts` | `[3000, 4173, 5173, 8000, 8080]` | Ports on the session's own pod the browser may open. `[]` disables it. See [Preview](/preview). |
| `browser.scheduled.enabled` | `true` | Owners may allow the browser in their [routines](/browser#routines). |
| `browser.scheduled.maxRunning` | `5` | Routine runs that may have a browser at the same time, for the whole instance. |
| `mcp.enabled` | `false` | Remote MCP endpoint at `/mcp` for external clients. See [MCP](/mcp). |
| `mcp.publicUrl` | empty | External HTTPS origin of that endpoint. Empty means it is derived from `ingress.host`. |
| `sharing.userSuggestionsEnabled` | `true` | Enterprise. The share dialog suggests users after two typed characters. `false` allows only an exact username or email. |
| `ee.admins` | empty | Comma-separated usernames that are always admins. With OIDC, set at least one: nobody is an admin by default. See [Administration](/admin#designating-the-first-admin). |
| `ee.groups.source` | `accessToken` | Where identity-provider groups are read from: `accessToken`, `idToken` or `userinfo`. Anything else fails the install. See [Groups](/admin#groups). |
| `ee.groups.claim` | `groups` | The top-level claim that holds the groups. |
| `ee.groups.refreshSeconds` | `300` | How often a user's groups are read again (at most). |
| `ee.groups.userinfoTimeoutSeconds` | `5` | How long a userinfo call may take. |
| `ee.groups.userinfoEndpoint` | empty | Overrides the userinfo endpoint from your provider's discovery document. |
| `ee.groups.maxStaleMinutes` | `60` | How long the last identity-provider groups stay in force while the source cannot be read. `0` drops them at the first failure. |

## Licence report warning

`ee.license.reportWarningDays` controls how many days before the current signed licence token
expires the Admin license page warns (default `7`, range `0`–`365`). Zero warns at expiry.
It does not change entitlement validity or report frequency. See [renewal health](/admin#check-renewal-health).

## Backend private CA trust

To share one bundle with sessions and the integrated browser, use [`trustedCa.pem`](/trusted-ca).

`backend.trustedCaConfigMap` defaults to empty (runtime trust unchanged). Set it to an
existing ConfigMap in the release namespace with a PEM bundle at `ca.crt` to trust a
private issuer or another outbound TLS service. The chart mounts the bundle read-only
and sets `SSL_CERT_FILE` for the backend process. Restart the backend after replacing
the bundle. This cluster-operator setting is available in both editions; it does not
configure browser or session-pod trust; that is [`agent.trustedCaConfigMap`](/trusted-ca). See [team login](/getting-started#move-the-quickstart-to-team-login).

## Telemetry collectors

Telemetry configuration is deployment-wide and available in both editions. Leave
`telemetry.otlpEndpoint` empty to record Claude Code usage in AgentHub. Session telemetry uses
the session callback credential when exporting to the internal backend.

Administrators can set `telemetry.otlpEndpoint` to an external OTLP/HTTP collector base URL;
the exporter appends `/v1/metrics`. That collector receives no session callback credential,
and those exports do not count toward AgentHub's Usage page or recorded budgets. Forwarding
from a custom collector to AgentHub is not supported. Network policy must also permit the
chosen collector destination.

After updating the server and runtime images, restart existing Claude sessions so they receive
the telemetry environment needed to keep recording usage. New sessions receive it at startup.

## Persistent session workspaces

From **1.25.0** (experimental), `agent.repositoryProviderSwitchEnabled` defaults to `false`. Opt in to allow owner-reviewed
provider switches on temporary workspaces using clean, pushed repository commits and configured
object storage; it does not allocate PVCs. See [Switch provider](/provider-switching).

`agent.workspaceVolume.persistent` defaults to `false`. Enabling it gives new supported
Claude/Codex interactive terminal sessions a claim of `agent.workspaceVolume.size` (default
`10Gi`). `agent.workspaceVolume.storageClass` defaults to an empty string, using the cluster
default. Read [Switch provider](/provider-switching#operator-storage-settings) for lifecycle,
backup requirements, existing-session limits and reclaim-policy costs.
