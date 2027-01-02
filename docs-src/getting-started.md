# Install

## You have a Kubernetes cluster

Prebuilt images come from `ghcr.io/open-agenthub/open-agenthub/*`, the chart from the project's Helm
repository. Your settings go into a file of your own.

**1. Create `agenthub-values.yaml`** and replace every example value:

```yaml
postgres:
  # Generate it once: openssl rand -hex 16
  password: "replace-with-a-generated-password"

ingress:
  host: hub.your-org.example
  className: nginx              # list yours: kubectl get ingressclass
  tlsSecretName: agenthub-tls   # Secret with the certificate, in the namespace agenthub
  # clusterIssuer: your-issuer  # with cert-manager: it creates that Secret for you

# Object storage you already run. The bucket must exist.
s3:
  serviceUrl: https://s3.your-org.example
  region: us-east-1
  bucket: agenthub
  accessKey: "replace-with-your-access-key"
  secretKey: "replace-with-your-secret-key"

# Login through your identity provider. Without this block you sign in with a generated API key.
# oidc:
#   authority: https://identity.your-org.example
#   clientId: agenthub
#   audience: agenthub
# ee:
#   admins: "your-username"
```

**2. Install:**

```bash
helm repo add agenthub https://open-agenthub.github.io/open-agenthub
helm repo update
helm install agenthub agenthub/open-agenthub --namespace agenthub --create-namespace -f agenthub-values.yaml
```

::: warning Keep this file, and keep it private
- **The Postgres password has to stay the same for every upgrade.** Postgres keeps the one it was first
  started with. With another one in the file, the hub can no longer open its database.
- **The file contains passwords and keys.** Do not put it into a public repository.
:::

For a later change or a new version, edit the file and run
`helm repo update && helm upgrade agenthub agenthub/open-agenthub -n agenthub -f agenthub-values.yaml`. Read
[Upgrading](/upgrading) first. If you follow a command with `--set` elsewhere in these docs, add the value to
the file too: the next upgrade with the file alone drops it otherwise.

Without object storage of your own, replace the `s3` block with this one. The chart then runs
[Garage](https://garagehq.deuxfleurs.fr/) in your cluster:

```yaml
objectStorage:
  enabled: true
  accessKey: "GK..."    # GK followed by the output of: openssl rand -hex 12
  secretKey: "..."      # openssl rand -hex 32
  rpcSecret: "..."      # openssl rand -hex 32
  adminToken: "..."     # openssl rand -hex 16
```

Garage needs one setup step after the installation: run the commands from `kubectl … rollout status` on in the
[README](https://github.com/open-agenthub/open-agenthub#object-storage), with `AK` and `SK` set to the
`accessKey` and `secretKey` from your file. Skip the `helm upgrade` there, because it would generate other keys.

::: tip Object storage is strongly recommended
Without S3-compatible object storage the hub runs, but sessions cannot be resumed in a fresh
pod, finished sessions keep no history, and uploaded files and artifacts disappear with the
agent pod. If you want to start without it, leave out both blocks. The quickstart below sets it up
automatically.
:::

## You don't have Kubernetes

The all-in-one quickstart sets up a single-node cluster and deploys Open AgentHub with
persistent Postgres **and** object storage. Recommended: 4 vCPU / 6 GB RAM, which
comfortably serves about six users.

Linux (installs k3s) and macOS (k3d in Docker Desktop):

```bash
curl -fsSL https://open-agenthub.github.io/install.sh | sh
```

Windows (k3d in Docker Desktop; Windows PowerShell 5.1 or PowerShell 7):

```powershell
iwr -useb https://open-agenthub.github.io/install.ps1 | iex
```

The scripts are safe to re-run — generated passwords and storage keys are kept — and never
deploy into whatever cluster your current kubectl context points at. To deploy into an
existing cluster instead, set `AGENTHUB_KUBE_CONTEXT=<context>` (Linux/macOS).
`AGENTHUB_OBJECT_STORAGE=0` skips object storage, which is not recommended.

## The installation stops with "not ready" {#image-pull-limit}

If `kubectl -n agenthub get pods` shows `ImagePullBackOff`, run `kubectl -n agenthub describe pod postgres-0`. The error
`429 Too Many Requests` means that Docker Hub refuses more downloads for now. PostgreSQL and Garage come from there,
and Docker Hub counts downloads without a sign-in by internet address, so a company behind one address shares the
limit. Wait and run the installation again, or avoid the limit:

- **k3s (Linux quickstart):** sign in to Docker Hub. Create `/etc/rancher/k3s/registries.yaml` on every node with the
  lines below, then run `sudo systemctl restart k3s`. The same file can name a mirror instead, see the
  [k3s documentation](https://docs.k3s.io/installation/private-registry).

  ```yaml
  configs:
    registry-1.docker.io:
      auth:
        username: your-docker-id
        password: "replace-with-an-access-token"
  ```

- **Your own cluster:** copy both images to a registry that your nodes can read, and name them in your values file as
  `postgres.image` and `objectStorage.image`.

## First steps

### 1. Open the UI

With an ingress, browse to `https://<your-host>`. Without one (the quickstart default),
forward the port and open `http://localhost:8080`:

```bash
kubectl -n agenthub port-forward svc/agenthub-frontend 8080:80
```

The quickstart prints this command with the right `--context`. The frontend proxies `/api`
and `/ws` to the backend, so this one port-forward is all you need.

### 2. Sign in

Without an OIDC provider, the chart generates a random API key into the Secret
`agenthub-api-key`. The UI asks for it once per browser session, and it acts as the admin user
`admin`. `helm status agenthub -n agenthub` prints the same command:

```bash
kubectl -n agenthub get secret agenthub-api-key -o jsonpath='{.data.api-key}' | base64 -d; echo
```

Scripts send it as `Authorization: Bearer <key>`. The backend refuses to start with no login
configured at all; `auth.insecureDevMode=true` turns the login off, for local development only.

Open AgentHub speaks standard OIDC: the frontend runs the Authorization Code Flow with
PKCE (public client, no secret), the backend validates the JWT access token against
`oidc.authority` / `oidc.audience`. The user's `preferred_username` claim is the tenant
key. Register the following in your provider:

- **Redirect URI:** `https://<host>/auth/callback`
- **Post-logout redirect URI:** `https://<host>`
- **Allowed web origins / CORS:** `https://<host>`

Register a public OIDC client with Authorization Code Flow and PKCE method `S256`.
Configure the provider to issue JWT access tokens for this application's audience and to
include a stable `preferred_username` claim. If it requires a dedicated API scope, add
that scope to `oidc.scope` alongside `openid profile email`. The browser also always requests
`offline_access` to renew sessions after idle periods; allow it and issue refresh tokens for
this public client. Providers must return JWT access tokens, publish discovery and signing keys,
and allow browser requests to their token endpoint. Support depends on these capabilities;
providers that return opaque access tokens need a compatible identity broker.

```bash
helm upgrade agenthub agenthub/open-agenthub -n agenthub --reset-then-reuse-values \
  --set oidc.authority=https://identity.example.com \
  --set oidc.clientId=agenthub \
  --set oidc.audience=agenthub \
  --set-string ee.admins=<your-username>
```

`ee.admins` names the first administrator by their OIDC username (`preferred_username`); nobody
is an admin until one is named. Later admins can be promoted in the app. Data created with the API
key stays with its user and becomes visible to the OIDC user with the same username — read
[Switching from the API key to OIDC](/admin#switching-from-the-api-key-to-oidc) before you switch.

#### Confirmed email addresses {#confirmed-email-addresses}

AgentHub takes each person's email address from your provider. It finds people by it in the
[share dialog](/sharing#share-with-a-named-user) and matches it with their [Slack](/slack#who-can-answer)
account. **From version 1.49** it also reads whether the provider has confirmed the address. Set up two
things at your provider:

- Require people to confirm their email address, also after they change it.
- Send the claim `email_verified` in the **access token**, next to `email`. The ID token alone is not enough.

| `email_verified` | What works |
| --- | --- |
| `true` | Everything. If several accounts have the same address, it belongs to the one with the confirmed address. |
| `false` | Sign-in and sessions work as usual. The person is found by name or username only, gets no direct messages in Slack and cannot answer there. |
| not sent | Everything, as long as only one account has the address. The exception is [messages about shared sessions in Slack](/sharing#messages-for-collaborators) (from version 1.50): they are not sent. |

**Does my provider send it?** After people have signed in, open **Settings → Users & seats**. If the page
says "AgentHub does not know whether the email address is confirmed" for people who have used AgentHub since
the update, the provider does not send the claim. Nothing stops working then. That is fine if your
organisation manages the addresses itself. If people can register or change their address themselves, set up
both points above.

**Your organisation assigns the addresses, and the provider does not send the claim?** From version 1.50 you can
state that with the Helm value `oidc.emailsManaged=true` (default `false`). People without the claim then also get
messages about shared sessions in Slack. `email_verified: false` still means no. Do not set it if
people can register or change their address themselves.

A changed setting at the provider counts from the person's next sign-in.

### 3. Follow the guide in the app

After you sign in for the first time, the app opens a short guide: what you want to get done, how
to connect your AI account, and a first task to copy. See [First steps](/first-steps), or
[Your first agent, step by step](/first-agent) for a walk-through with screenshots.

### Move the quickstart to team login

Team login is available in both editions. Each signed-in user owns their sessions.
Before sharing the instance with your team:

1. Give the instance a stable hostname, for example `hub.example.com`, with DNS pointing at
   your ingress and a trusted TLS certificate. Set `ingress.enabled=true`, `ingress.host`,
   `ingress.tlsSecretName` to your certificate Secret. On the quickstart cluster, also set
   `ingress.className=traefik`; on another cluster, select its installed ingress class
   (`kubectl get ingressclass`). The chart default does not select the quickstart controller. Update
   `frontendOrigin` to `https://hub.example.com`. Keep the existing release name and namespace.
2. Register the HTTPS redirects and origin above at the issuer. Both the browser and backend
   must reach the issuer hostname and trust its TLS certificate; cluster-only DNS is insufficient.
3. Save these settings with the OIDC values in your values file, then run `helm upgrade agenthub
   agenthub/open-agenthub -n agenthub --reset-then-reuse-values -f team-values.yaml --wait --timeout 5m`.
   OIDC takes precedence over the quickstart API key. Sign in as a configured administrator
   (`ee.admins`) before sharing the URL with your team. Existing API-key-owned sessions keep
   their original owner; changing login does not migrate ownership.
4. Hand the quickstart data to its owner: once that person has signed in, an admin moves it under
   **Settings → Users & seats → Hand over data from API-key mode**, see
   [Hand over data from API-key mode](/admin#hand-over-data-from-api-key-mode).

If the issuer uses a private CA, create a ConfigMap in the **release namespace** with a
PEM CA bundle under `ca.crt`, then include it in the same Helm upgrade:

```bash
kubectl create configmap backend-trusted-ca -n agenthub --from-file=ca.crt=./internal-ca-bundle.pem
# Add this value to the team-login helm upgrade above:
# --set backend.trustedCaConfigMap=backend-trusted-ca
```

The bundle is mounted read-only and adds trust for the backend's outbound TLS, including
issuer discovery and signing keys. It does not disable certificate checks or make the
browser trust the issuer: install the CA in team members' browsers separately. The
ConfigMap must exist before the upgrade. After updating the bundle, restart the backend
with `kubectl rollout restart deployment/agenthub-backend -n agenthub`. This setting is
available in both editions and is managed by the cluster operator. Session pods use the
separate `agent.trustedCaConfigMap` value in the sessions namespace.

`oidc.requireHttpsMetadata` defaults to `true`. Keep it enabled for team deployments.
For an isolated HTTP issuer in a local test only, set it to `false`; this changes backend
metadata retrieval, not browser mixed-content restrictions or TLS trust. The backend validates
issuer metadata and signing keys before serving traffic. If it cannot fetch them within 20
seconds, it exits with one startup error. Check `kubectl logs -n agenthub deployment/agenthub-backend`
for DNS, TLS and issuer configuration; correct the values and retry the upgrade.

If an interrupted upgrade leaves the release in `pending-upgrade`, stop the original upgrade
process first. Run `helm history agenthub -n agenthub`, identify the previous successful
revision, then `helm rollback agenthub <revision> -n agenthub --wait --timeout 5m`. Correct the
OIDC values before upgrading again. Do not delete release Secrets to bypass the lock.

Opaque access tokens are not supported. An identity broker can supply compatible JWT
access tokens when an upstream provider cannot. An ID token alone does not satisfy the
backend's access-token validation.


::: warning Upgrading an existing release
Note the `--reset-then-reuse-values` above rather than the more familiar `--reuse-values`.
The difference matters and it will eventually break an upgrade for you — see
[Upgrading](/upgrading).
:::

### 3. Store your credentials

Under **Settings → Credentials**: an SSH key or a GitHub/GitLab token for repository
access, plus an Anthropic, OpenAI, or Cursor API key if you bill by API key. These fields
are write-only — status responses only ever tell you whether a value is stored, never what
it is.

For repository access you can skip the manual token entirely and connect an account over
OAuth instead; see [Git integrations](/git).

### 4. Start a session

Pick an agent (Claude Code, Codex, Cursor, OpenClaw, or OpenCode), the billing (subscription, API
key, or [your own model server](/sessions#own-endpoint) for Claude Code, Codex and OpenCode), and a session mode:

| Mode | What it does |
| --- | --- |
| Interactive | You drive it in the terminal or the chat pane. |
| Autonomous | Runs a prompt to completion under a policy allowlist. |
| Scheduled | Creates a CronJob that starts the task on a schedule. |

Complete the first provider login in an Interactive session.
See [Provider login](/provider-login) for sign-in cards, terminal commands and stored accounts. To continue a conversation on your workstation, see
[Continue locally](/local-sessions); to control sessions from an external client, see [MCP](/mcp).

The home screen's **Shared with me** section lists direct, inherited and project-shared
sessions with owner, role, status and, for a project share, the project; Viewer questions do
not raise the number next to **Inbox**.

### 5. Connect an external MCP client (optional)

Prefer the built-in [HTTP MCP endpoint](/mcp) with browser sign-in. Configure HTTPS and
opt in with `mcp.enabled: true`, then open **Settings → Connect to AgentHub** for ready-to-paste
client setup. A local stdio process with a personal API token is the alternative when needed.

## Where configuration lives

Everything — host, TLS issuer, images, S3, OIDC, resource limits — is in
[`helm/open-agenthub/values.yaml`](https://github.com/open-agenthub/open-agenthub/blob/main/helm/open-agenthub/values.yaml).

S3-compatible object storage — recommended for every install — unlocks session resume,
history for finished sessions, persistent session files and artifact uploads.

Keep your environment-specific values in a file rather than a growing pile of `--set`
flags. It makes upgrades reproducible and sidesteps the `--reuse-values` trap entirely:

```bash
helm upgrade agenthub agenthub/open-agenthub -n agenthub -f agenthub-values.yaml
```
