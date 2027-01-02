# Sign in to an agent provider

Sessions with **Subscription** billing use your own login at the agent's provider. You sign in
once, inside a session; AgentHub stores the resulting login for your account and restores it into
later sessions. Signing in to the AgentHub web app is a separate login.

**Edition:** Community · **Who:** every user, for their own provider logins.

You need no provider login for a session on [your own model server](/sessions#own-endpoint).

When you pause or stop a session, Claude Code, Codex, OpenCode and Cursor check
once more for a renewed subscription sign-in. This happens automatically and
can take up to six seconds. If the session ends abruptly or the hub is unreachable,
you may need to sign in again the next time you start.

## Sign in from the Workspace

For **Claude Code** and **Codex**, the sign-in happens in the Workspace of an Interactive session:

1. Create an Interactive session with the agent and **Subscription** billing.
2. When the CLI needs a login, a sign-in card appears in the conversation: *The agent CLI is
   waiting for its owner to sign in.* For Claude Code, type `/login` if the card does not appear
   by itself.
3. Open the link on the card and complete the sign-in in your browser. For a device code, the card
   shows the one-time code to enter there; when the provider shows you a code instead, paste it
   into the card.
4. The CLI continues by itself. **Settings → Credentials** now lists the stored account.

The card has one main action per step; **Open terminal**, cancel and copy are secondary. Values
shown during sign-in are kept out of the saved session state, and saving resumes once sign-in has
completed.

### Automatic sign-in for Claude sessions

A Claude session with no subscription login, no API key and no own model endpoint shows the
sign-in card at start, without typing `/login`. An expired or invalid stored login is not detected
this way: such a session starts as usual, and the CLI asks you to sign in again.

## Sign in from the terminal

Cursor, OpenClaw and OpenCode sign in in the session's terminal. Open the Terminal interface, or
**Terminal** in the session bar, and run:

| Agent | Login in the session terminal |
| --- | --- |
| Claude Code | `/login` inside Claude Code |
| Codex | `codex login --device-auth` |
| Cursor | `agent login` |
| OpenClaw | `openclaw models auth add` |
| OpenCode | `opencode auth login`; choose the provider and complete its sign-in or enter its key |

For OpenCode Go, get the key from the OpenCode console and use it in the session's login
flow. OpenCode Go and Zen use a key even when your billing is a subscription.

For **API-key** billing, store the key in **Settings → Credentials** and choose API-key mode when
creating the session. A personal AgentHub `oah_` token is for the hub API, not an agent provider
key.

Do not copy a workstation's credential files into the pod or paste login tokens into an agent
chat.

## Claude setup token

**From version 1.49** in Community and Enterprise. A setup token belongs to your Claude plan and works
for about a year without being renewed. You can store it as an account next to your sign-ins, for
example for routines.

1. On your own computer, run `claude setup-token` and sign in.
2. In AgentHub, open **Settings → Credentials → Provider logins** and choose **Add setup token**
   under Claude.
3. Give it a name and paste the token. **Expires** is filled in with one year from today; change it
   if you created the token earlier. AgentHub cannot read the date from the token.
4. Choose **Store token**. Nobody can read the token on this page again, not even you.

You then pick the account like any other, or **make default**.

::: warning
- A command that runs in the session can read the token, like the agent's other credentials. Use it
  only for sessions whose code you trust. To make a token invalid, use your Claude account settings;
  removing it from AgentHub does not do that.
- When you update from an older version, store tokens only after the update is complete. A sign-in in
  a session that the older version started can overwrite the token.
:::

What is different from a sign-in:

- It can only ask Claude for answers. Remote Control and the name of your plan are not available.
- Claude Code does not know your plan, so it may start with another default model. Choose the model in
  the task if that matters.
- It counts against the same usage limits as your plan.
- If an organisation's policy or the token keeps AgentHub's extension for Claude Code from running,
  messages from other sessions arrive when the agent has finished its turn. The session tells you
  once.

**Replace a token.** Choose **replace token** next to the account. Running sessions on it restart with
the new token and go on with their conversation.

**When it ends.** The list shows a warning from 30 days before the date you entered. When Claude no
longer accepts the token, the list and the session say so. AgentHub does not move the session to
another account for that reason, because you decide which plan pays. If you use a chat app or a
webhook, you also get [one message](#usage-limits-and-account-failover) in the last seven days and one
when the token is refused, as long as a session runs on the account.

**Remove a token.** Running sessions on it go on until they are restarted or switched. After that, a
session for which you chose this account needs a new choice. The others use your default account or
another one that is available, and its plan pays.

A setup token is not used for sessions with [your own model server](/sessions#own-endpoint).

## Several accounts per provider

**Settings → Credentials → Provider logins** lists your stored logins per agent. For each one you
can **rename** it, **make default** for new sessions, or remove it. When you have more than one
login for an agent, **New task** offers an **Account** choice.

To move a running session to another login, open the **⋯** menu in its session bar and pick it
under **Account** (owner only, subscription sessions with more than one login). The list shows
each login by the name you gave it — or the part of its e-mail before the @ — with the full
e-mail of the current login underneath. The agent restarts on the other login and resumes the
conversation.

## Usage limits and account failover

When a stored login reaches its provider's usage limit, AgentHub marks the account as at its limit
until the window resets. The mark shows in **Settings → Credentials**, and **clear limit** removes
it by hand.

- A running session that hits the limit is moved to another available login of the same
  provider, and you are notified. Turn this off per session with **Edit session → Switch account
  automatically at usage limit**; the account is then still marked, so new sessions avoid it.
- New sessions avoid an account at its limit, unless you picked that account yourself.
- From version 1.49, Slack, Telegram or Signal tells you when an account needs you: a limit at which
  the session stays on its account, a Claude sign-in or setup token that is no longer accepted, or a
  setup token that ends within seven days. You get one message per event, in the conversation of a
  running session on that account. If there is no such conversation yet, there is no message. People you
  share a session with do not get it. The notification webhook gets these events too.
- Agents can check and switch accounts themselves with the `account_status` and `account_switch`
  tools (see [Built-in tools inside a session](/session-tools)).

How AgentHub notices the limit differs per agent: Claude Code reports its rate-limit windows; for
Codex, OpenClaw and OpenCode the CLI's own usage-limit notice is recognised. For Cursor, detection
uses conservative output patterns that are not verified against the CLI.

## Troubleshooting

Sign-in was tested with the pinned CLIs and test identities, not with real provider accounts; setup tokens
were tested with made-up tokens. See
[Troubleshooting](/troubleshooting#provider-login) if login is unavailable, and
[MCP clients](/mcp) for signing an external client into AgentHub.
