# Connections

**Settings → Connections** shows everything your agents may use on one page: their accounts, the
places they clone from and push to, their tools, and the apps in which they can reach you. Each line
says what is set up and has at most one button.

**Edition:** Community; Slack is Enterprise · **Who:** every signed-in user, for their own account.
Available from version 1.40.

| Group | What is listed | The button leads to |
| --- | --- | --- |
| **Agents** | Every agent your administrator allows, with its sign-in or API key | [Settings → Credentials](/settings#credentials) |
| **Code** | Connected GitHub, GitLab and Forgejo accounts, access tokens and your SSH key | The sign-in, or its page under **Settings**; see [Git](/git) |
| **Tools** | The [integrated browser](/browser) and your [MCP servers](/mcp-servers) | Settings → MCP servers |
| **Messages** | [Telegram and Signal](/chat) and [Slack](/slack) | [Settings → Notifications](/settings#notifications) |

It is the first page of the [settings](/settings), at `/settings/connections`: the overview, and the way into
the pages that hold each connection. **New task** links to it under **Developer settings**.

## What the states mean

- **API key stored** or **Subscription sign-in stored** means just that. Open AgentHub does not try
  a key when you store it, so an expired key shows up only when an agent uses it.
- **The sign-in is no longer accepted** means a provider has refused the stored sign-in. Sign in
  again; sessions get no access from it until then.
- **Could not be loaded** means the page could not ask the hub. The connection may well be in place;
  choose **Try again**.
- **Not set up on this hub** means an administrator has to enable it first.

The page does not show a stored key again.

## Add another Git server

Under **Code**, use **Another Git server** for a GitLab, GitHub or Forgejo server you are not
connected to:

1. Choose the **Type** and enter the **Server**, for example `git.example.com`. Give the host name,
   with a port if it needs one, without `https://` or a path.
2. Paste an **Access token** and choose **Add server**.

There is one unlabelled token per server. If one is stored already, the form says so before you save
and the button reads **Replace token**; the type of the stored token stays. To keep both, or to use
another type, add a token with a label under [Settings → Credentials](/git). While the page cannot
read your stored tokens it does not let you add one, so nothing is replaced by accident.

If a token for the same server was added, replaced or removed in another tab after you opened the page,
Open AgentHub does not store yours and tells you what changed. What you typed stays in the form. Press
the button again if your token should be used.
