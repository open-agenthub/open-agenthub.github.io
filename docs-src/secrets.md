# Secrets

The secret store hands an agent API keys, tokens and key files without pasting them into the
conversation, where they would stay in the transcript, the scrollback and every chat message. You
store a secret once, choose which projects and sessions receive it, and the session gets it as an
environment variable, as a file in `~/.secrets`, or by name for browser sign-in. An agent that is missing one can ask you for it.

**Edition:** Community · **Who:** each user manages their own secrets; the session owner grants
them and answers requests

## Storing a secret

Open **Settings → Secrets** and click **+ Add secret**.

| Field | Meaning |
| --- | --- |
| **Name** | The variable or file name the agent sees, e.g. `DEPLOY_TOKEN` or `service-account.json` |
| **Delivered as** | **Environment variable**, **File in ~/.secrets** or **Typed into the browser** |
| **Value** | Write-only: it is never shown again. When changing a secret, leave it empty to keep the stored value |
| **What it is for** | Optional, shown to you and in the session dialogs |

### Signing in with a browser secret

Choose **Typed into the browser** for a password you want the agent to use
on specific sites. The agent asks for it by name. AgentHub types it into
the selected field without putting the value in the session’s files or
environment. This works in Community and Enterprise when the integrated
browser is enabled.

1. Give the secret a name such as `shop-login` and enter its value.
   Use a strong password. Typing by name requires at least eight characters.
2. Enter each allowed HTTPS address on its own line. Check the address of
   the sign-in form itself. Allowing `https://example.com` covers every path
   on that site. It does not cover `https://login.example.com` or a different
   port. A form embedded from another site needs its own address.
3. Leave ordinary text fields disabled for passwords. Enable them only if
   the site needs the value in a visible field, such as a username.
4. Save the secret, grant it to the session and ask the agent to sign in
   using `shop-login`. The conversation shows where AgentHub typed it.
   Complete any second factor yourself in the browser pane.

The owner chooses sites and can change them later. When the agent asks
for a new value, a Collaborator may approve the requested site for a value
they enter themselves. Viewers cannot approve requests. For a routine,
grant the secret and allow its sites before the run starts.

**Allow only sites you trust.** The site receives the value. AgentHub covers
the field in tool screenshots and masks the value in page text on allowed
sites, including in other tabs. Text on other sites is outside that protection.
A site that repeats what you enter can reveal clues about the value.

**Screenshots.** Up to 1.50, a screenshot can show a value displayed elsewhere on
the page. From 1.51, AgentHub also covers it there, on every site, with a grey box.
If it cannot check a picture, the agent gets a message instead. It does not find a
value in an image, a canvas, a video or a PDF, in letters that a style sheet draws,
or in a spelling it does not know. It does not cover what you type into the browser
yourself. You still see the page as it is.

If you grant access after the browser starts, [the first use can restart it](/browser).
Save unfinished work before you continue.

Pausing keeps sign-in cookies. If you change or delete a secret while the
browser is stopped, a page still showing the old value can display it
without masking after restart. If AgentHub cannot prepare page text,
you can still use the browser pane. Retry the tool once the hub is available.

### The value of a file secret

With **File in ~/.secrets**, **Value** is a multi-line field for a whole key or config file:

- It is masked by default. **Show** reveals the text, **Hide** masks it again. While it is
  masked, the field cannot be copied.
- Paste the complete file. Line breaks are kept exactly as pasted: Windows line endings (CRLF),
  blank lines and the final newline included. The session's file has the same bytes.
- **Load from file…** reads a file from your computer into the field. The file is read in the
  browser, so nothing is uploaded before you save. It must be UTF-8 text without NUL characters.
  For a binary file, store it base64-encoded and decode it in the session.
- Below the field you see the size and the number of lines, measured against the 16 KiB limit.
  Saving is not possible while the value is over the limit.

An **Environment variable** keeps a one-line masked field.

The value is never kept in a draft or in your browser's storage. If you close the form without
saving, it is gone.

Limits: 32 secrets per user, 16 KiB per value, names up to 64 characters. Variable names use letters,
digits and `_`; file names may not start with a dot. Names the runtime sets itself are refused —
`AGENTHUB_*`, `HOME`, `PATH`, the agent CLIs' own variables such as `CLAUDE_*` or `CODEX_*`, `BUN_*` (from 1.47.0), and
others that change how processes load. If a tool insists on such a name, deliver the secret as a file or under
another name.

An update can reserve a name that one of your secrets already has. From 1.47.0 such a secret stays in
the list with the notice **This name is reserved now**, and no session receives it. Rename it or
deliver it as a file.

**Change** edits a secret, rename included. A renamed secret stays selected wherever it was.
**Remove** asks again and says how many sessions lose it.

### Add a secret while setting up a session

On **New task** (under **More options**) choose **+ New secret**; when editing a session you own, it is below
**Project**. Enter the name, choose how to deliver it and enter the masked value.
For **File in ~/.secrets** the value is the same multi-line field as in Settings, with **Show**
and **Load from file…** (see [The value of a file secret](#the-value-of-a-file-secret)).
Choose **Save secret**.

- **Personal** gives this session access by default. Child sessions do not inherit it.
- With an existing project selected, choose **Project** to add it to the project's selection
  immediately. Other sessions following that project and their children can receive it too.

Check the access level, then start the session or save your changes. The secret stays in
**Settings → Secrets** even if you cancel the session dialog. Cancelling also leaves any
project selection you saved in place. If the project update fails, check the selection under
**Projects** before retrying. You can use the stored secret again without re-entering it.

This option is available in Community and Enterprise. Viewers and collaborators cannot
grant secrets to a shared session. For an existing schedule, manage secrets in Settings.

### The same name twice

Two secrets may share a name — a production and a staging `API_KEY`, say — as long as no single
session would receive both. The project and session dialogs show the clash and refuse to save; so
does a rename that would create one.

### Where a secret is used

Under each secret, Settings → Secrets lists the **Projects** that select it and the **Sessions**
that receive it, with how: *via project …*, *selected for it*, *granted directly*, *inherited from
its parent*, *requested by the agent*, and *passed to child sessions*. A secret nobody uses shows
*Not used by any project or session.*

## Choosing who gets a secret

Selection works on two levels: the project picks, and each session can narrow it or add to it.

### For a project

Open **⋯ → Project settings** on a project in the sidebar. Under **Secrets**, each secret is either **Not
allowed** or **Sessions in this project**. Sessions in the project — and the child sessions they
start in it — receive what is allowed here, including secrets you add to the project later.

From version 1.50, the project owner can choose **Add secret** to create one here. Enter a name, choose
an environment variable or a file, and enter the value. For a file, paste several
lines or use **Load from file**. You can add a description. If the name already
exists, **Add existing secret** lets you reuse it. Two secrets cannot provide the
same variable or the same file in one project.

**Save and add** stores the secret in your library and adds it to the project
immediately. Other edits still need **Save**. **Cancel** does not undo the addition.
If the secret was saved but the project update failed, choose **Retry adding**.
You do not need to enter the value again.

The form shows how many running sessions follow the project. They receive files
within about a minute and variables at their next start. Sessions with their own
selection keep it. Sharing a project does not let others add secrets to it.

### For a session

On **New task** and in **⋯ → Edit session**, open **Developer settings**. Secrets the session
can use appear first, including those selected by its project. The duplicate dialog uses the
same list.

Choose **Add a secret from your library** to see the rest. The number counts secrets still
available to add. Search by name, then select **This session** or **Also child sessions**.
The list closes and the secret moves up. Choose **Not allowed** to return it to the library.
This keeps the stored secret intact. Start the session or save your changes to apply the
selection. For a schedule, changes apply from the next run.

For a new value, use **+ New secret** above the list when available. Saving it stores it
immediately, even if you cancel the session dialog.

To change what a running or scheduled session gets, open **⋯ → Edit session** and press **Save**. Each secret has one of three levels:

| Level | The session gets it | Its child sessions get it |
| --- | --- | --- |
| **Not allowed** | No | No |
| **This session** | Yes | No |
| **Also child sessions** | Yes | Yes |

Inside a project, the project's secrets start at **Also child sessions**. Lower one and the session
stops following the project; the dialog says so, and setting every project secret back follows it
again. Outside a project, a session starts with nothing. **This session** and **Also child
sessions** can also give a session a secret its project does not select.

A session started by another session never gets more than its parent holds.

For a scheduled session, changes apply from its next run; a run in progress keeps its variables.
If the hub refuses a choice (for example a secret outside a limited token's scope), Edit session stays
open and says why. The hub checks your changes before it saves them, but it saves the session's settings
and these levels one after the other. If something else changes in between, the settings can be saved
without the new levels. After an error, reopen **Edit session** to see what is stored.

To see what a session holds without changing it, open **⋯** in its bottom bar: **Secrets (n)**
lists each secret with its delivery, where it comes from and whether child sessions get it.
Viewers and Collaborators of a shared session do not see this list. A share link never shows it.

## How the agent receives it

| Delivery | Where | Changes in a running session |
| --- | --- | --- |
| File | `~/.secrets/<name>`, read-only | Appear, change or disappear within about a minute |
| Environment variable | `$NAME` in the agent's process | Take effect at the next start |

When a variable changed, the session's **⚠** indicator lists *Restart to apply secret changes*
with **Restart now**. The sessions list marks the session, and Settings → Secrets shows a note.
A restart interrupts a turn in progress, so it asks once more. If recent progress has not been
saved, it also asks you to confirm. A short message confirms the restart, and the conversation
continues afterwards. Only a session running interactively is offered the restart. Pausing the session takes a value away at once.

The agent can use `secrets_list` to check a secret's name, delivery, location and availability.
The tool never returns the value. For a variable, `present: true` means the session started
with that name. If you grant a new variable while the session is running, the agent can see
the name but must wait for a restart to use it. Changing a value under the same name also
requires a restart, even if the name is already present.

In both editions, `secret_request` can say `provided` while the running session
still has the previous value. When the session's variables have changed,
`secret_request` and `secrets_list` include `restartRequired: true` and a note
for variables. The hub checks all variables together, so the warning can also
appear beside an unchanged variable. Ask the session owner to restart before
relying on a new value. For a running interactive session, the owner can select
**Restart now** under **Restart to apply secret changes**. Other sessions receive
the update at their next start. Files update separately without a restart.

Both the hub and the session runtime need the update. Older runtimes can miss
a change under the same name.

## When an agent asks for a secret

An agent that needs a secret it does not have calls `secret_request` with a name, file or variable,
and what it is for, instead of asking in the chat. You are notified like for a question:

- In the session, directly above the message field: *The agent asks for the secret `NAME`*. Enter the
  value there and choose **Give it to the agent**, or **Refuse**. From version 1.40; before, the
  session showed a link to the form.
- In Settings → Secrets, under *Asked for by your sessions*.
- In [Slack](/slack), [Telegram or Signal](/chat), as a message with a link to the pre-filled form.
  The value never goes through a chat.

What you enter in the session does not go into the conversation. It is stored like any other secret.
If you already have a secret with that name, it is listed with its description, and **Use the stored
one** gives it without typing it. A value you type becomes a new secret for this session. To replace a
stored one wherever it is used, choose it under **Save the new value as**.

In a [shared session](/sharing), a collaborator can enter the value or refuse as well. It is stored
with the session owner's secrets, for this session only, and the owner sees who entered or refused it,
and when. If two people answer at once, the first answer counts. A viewer only sees that a secret is waiting.

**Open in Settings**, like the link in a chat message, opens the form with the name, delivery and
purpose filled in. Both ways store the secret and grant it to **the requesting
session only**, not to its children or the project. You can widen that later.

The form starts with a new secret. If one is already stored under that name, choose **Use or replace this
one** to give it as it is, or to replace its value wherever it is used. What you have typed stays in the field.

If the agent stops waiting while your answer is on its way, the page says what is known: your entry may have
been in the session for a moment, or is still being removed. A stored secret that you chose to replace can keep
its new value, also in other sessions that use it; the page says so. Who answered earlier requests is in the session's **⋯** menu
under **Secret requests**.

The agent waits up to 10 minutes by default (at most 30) and then learns only *provided* — with the
name and where to find it — or *not provided*. It never sees the value through the tool. A file
appears in the running session; a variable needs a restart, which is offered right after you answer.

In an interactive session you may first see an ordinary tool approval for `secret_request`. A
session can have at most five open requests.

## Scheduled sessions

Scheduled sessions follow secret changes: a new project selection, a rename or a grant reaches the
next run; a run already in progress keeps its variables. If the schedule could not be updated, the
session shows a note with **Update schedule**.

## Deleting a secret fails closed

Removing a secret, narrowing a project or deleting a project rewrites the copies every affected
session reads. If a session's copy cannot be rewritten, all of that session's secrets are withdrawn
rather than leaving the old value behind; the session shows a notice with **Retry**. Only if even
that fails does Settings → Secrets report the removal as pending, with **Retry**.

What this does not cover: a process that already loaded a deleted value as a variable keeps it until
it restarts (the restart is offered), and copies the agent made itself — files it wrote, output it
uploaded — are not touched.

## Values stay out of the records

- No page or API response ever returns a value.
- Values of eight characters or more are replaced with `[secret:NAME]` in stored scrollback,
  transcripts, shared views and chat messages.
- The **live terminal is not masked**. Anyone with terminal input on a [shared](/sharing) session can
  read `~/.secrets` and the session's variables; the share dialog says so.
- An agent that has a secret can use it, copy it or send it wherever its network allows. Give
  secrets only to sessions you trust with them.

## Personal API tokens

A restricted personal API token lists which secrets it may hand to the sessions it creates; a token
that names none hands out none. See [External MCP clients](/mcp) and [Settings](/settings).
