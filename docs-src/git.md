# Git integrations

There are two ways to give a session access to your repositories. The manual one works out
of the box; the OAuth one is nicer for more than one user.

## Option 1 — a token or SSH key

Under **Settings → Credentials**, store an SSH private key, or a GitLab, GitHub or Forgejo token, plus
optionally `known_hosts` for the server. Values are written to a per-user Kubernetes
secret, never kept in the database, and never returned by the API.

The session configures Git for HTTPS remotes and sets up `gh`, `glab` or `gt` for the token’s host. A GitLab token needs `write_repository` for
clone and push, or `api` if you want `glab` to open merge requests.

## Forgejo

Both editions support Forgejo. For a manual token, open **Settings → Credentials → Personal access tokens**,
choose **Forgejo**, enter the host including any nonstandard port (for example
`git.example.com:8443`), label and token, then add it. Grant repository access for the
work you want the agent to do and `read:user` so `gt` can verify your account.
Use a dedicated non-admin account. Forgejo 17 OAuth grants are not scope-limited.

For account connections, an administrator registers a confidential OAuth application
with redirect URL `https://hub.example.com/api/git/callback/forgejo` (replace the hub
host). Set the provider ID and type to `forgejo`, display name to `Forgejo` and
base URL to a dedicated HTTPS origin without a path. Supply the client ID, client
secret and shared `Git:StateKey` through deployment secrets. Then each user can
choose **Connect** in **Settings → Git accounts**. Review the access notice and choose
**Connect** to continue in the same tab, or **Cancel** to stay here. A connected account takes precedence
over a manual token on the same host.

Packaged sessions sign in to `gt` automatically. Run `gt api user` to check the account.
Outside a repository the first successfully authenticated host is the default.
If login times out, check network access and the port before changing permissions.
To start a session on pull requests, [configure a webhook](/settings#webhooks).

A repository can bring its own MCP servers, hooks and plugins for the agent. You choose for each session
[whether they are used](/repository-settings).

## Option 2 — connect an account over OAuth

Users click **Connect** on the Account page and authorize once; sessions then clone and
push without anyone handling a token. Tokens are stored in a per-user Kubernetes secret and
refreshed automatically.

### Scheduled runs

In both editions, an administrator configures the Git provider. As the session
owner, connect your account under **Settings → Git accounts**, then select that
account for the repository when you create a scheduled session.

With background renewal enabled, the hub keeps the schedule’s Git credentials
current between runs, even if the first run is hours away. This also applies to
existing schedules. Renewal requires a provider that issues a refresh token.
Replace expired manual tokens yourself.

If the provider refuses renewal, open the session’s **⚠** details and reconnect
the account under **Settings → Git accounts**. The next scheduled run uses the new
sign-in. Reconnecting does not retry a run that already failed.

### Your callback URL

Register this as the redirect URI at the provider:

```
https://<your-host>/api/git/callback/<provider-id>
```

The last path segment is the `id` you give the provider in the values file — so with
`id: gitlab` and host `hub.your-org.example`:

```
https://hub.your-org.example/api/git/callback/gitlab
```

::: tip Not the same as your login callback
OIDC **login** uses `https://<your-host>/auth/callback`. That is a different thing from Git
account connections. Registering one where the other belongs is the most common mistake
here.
:::

The URL is built from the configured frontend origin, not from the incoming request, so it
stays correct behind a proxy.

### Configure the provider

```yaml
git:
  # Signs the OAuth "state" parameter. Random, 32+ characters, and stable across
  # restarts and replicas — a generated-per-start key breaks the flow on every restart.
  stateKey: "<random 32+ chars>"
  providers:
    - id: gitlab
      type: gitlab          # github | gitlab
      displayName: GitLab
      baseUrl: ""           # e.g. https://gitlab.example.com for self-hosted
      clientId: "<application id>"
      clientSecret: "<secret>"
      scopes: ""            # empty = sensible defaults, see below
```

Apply it with `helm upgrade -f`, and the **Connect** buttons appear on the Account page.
The UI only shows that section when at least one provider has both a client id and a
secret.

### At the provider

::: code-group

```text [GitLab]
User Settings → Applications → Add new application

Redirect URI:  https://<your-host>/api/git/callback/gitlab
Confidential:  yes — the token exchange sends a client secret
Scopes:        tick "api" and "read_user"
```

```text [GitHub]
Settings → Developer settings → OAuth Apps → New OAuth App

Authorization callback URL:  https://<your-host>/api/git/callback/github
Scopes:                      nothing to tick — the request decides
```

:::

::: warning GitLab rejects scopes it was not registered with
GitLab pins the allowed scopes **when you create the application**, and refuses anything
beyond them:

> The requested scope is invalid, unknown, or malformed.

If you see that on the GitLab consent screen, the application is missing a tick — not your
configuration. Open the application in GitLab, tick `api` and `read_user`, save, and try
again. Whatever you tick has to be a superset of what the values file requests.

GitHub works the other way round: an OAuth App declares no scopes up front, so the
authorize request alone decides and this failure mode does not exist there.
:::

Leaving `scopes` empty uses the provider defaults — `api read_user` for GitLab,
`repo read:user` for GitHub — which is enough to browse repositories, clone, and push.

### Scopes for agents that maintain their own repository

If you want sessions to open pull requests, cut releases, and read CI results with `gh`,
the GitHub defaults are not quite enough:

```yaml
scopes: "repo workflow read:org read:user"
```

| Scope | Why |
| --- | --- |
| `repo` | Commits, pushes, releases, and reading Actions runs — all repo-scoped |
| `workflow` | **Required to push any commit that touches `.github/workflows/`.** Without it GitHub rejects the push outright, so an agent cannot change its own CI |
| `read:org` | Lets `gh` see organisation repositories |
| `read:user` | Identifies the account; part of the default |

The narrower GitLab equivalent, if you would rather not grant the broad `api` scope, is
`read_api read_repository write_repository read_user` — tick exactly those in the
application too.

Changing scopes later does not affect accounts that are already connected: existing tokens
keep the scopes they were issued with. Disconnect and reconnect to pick up new ones.

### Making `gh` and `glab` work inside a session

In all editions, the session owner can use a saved token or a connected account.
For OAuth, ask your operator to configure the provider, then connect your account
and choose the repository through the repository picker. Pasting a URL alone
doesn’t tell the session which connected account to use. A saved personal access
token works without the picker.

Git, `gh` and `glab` use one credential per host. If the session has both a connected
account and a saved token for the same host, the connected account takes precedence.
On self-hosted GitLab, run `glab api user` from the repository to check which account
is active. The session updates the CLI configuration when it refreshes the OAuth
token. You don’t need to run `glab auth login`.

### Self-hosted instances

Set `baseUrl` to the instance root, for example `https://gitlab.example.com`. The authorize,
token, and API endpoints are derived from it.

## Network access

No extra egress configuration is needed for gitlab.com, github.com, or a self-hosted
instance on 443 or 22 — agent pods may already reach those ports. Only a Git server on a
non-standard port needs an entry in `agent.extraEgressPorts`.

## Optional commit trailer

Open AgentHub can add one line to commits made by agents or by you in the session terminal.

```text
Generated-with: Open AgentHub (https://open-agenthub.github.io)
```

Anyone who can read the commit can see this line. It identifies the tool without naming a co-author or including your server address, user ID or session details.

In Community Edition, the line is on by default.

- Open **Settings → Interface** and turn off **Commit trailer** to opt out for all your sessions.
- On **New task**, turn off **Commit trailer** under **Developer settings → Git access** to opt out for that session. In **Edit session** it is in the same place.
- Administrators can turn it off for everyone under **Session defaults**. Turning it back on respects both opt-outs.

In Enterprise Edition the trailer is off by default. Administrators set it for everyone
in **Settings → Session defaults → Commits**. The disabled checkbox in **New task**,
**Edit session** and **Settings → Interface** shows whether it is on or off for the instance.
Administrators can open the setting in a new tab without losing a draft.

Changes apply when a session starts, including the next scheduled run. Restart a running session to pick up a change. Existing commits keep their original messages.

The session checks ordinary `git commit -m` commands. It skips merge, fixup and squash commits and leaves existing attribution alone. It can also skip the line when a repository uses message hooks, templates or custom trailer rules. Commands that open an editor, read a message from a file or bypass the session Git command can omit it too.
