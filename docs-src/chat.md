# Chat integrations

Telegram and Signal notify you when a session waits for input or finishes, and let you
reply, approve permission prompts and start new sessions from your phone. Both are part of
the free core — [Slack](/slack) is an Enterprise feature.

Interactive Claude, Codex, Cursor and OpenCode sessions can ask for input in chat.
Cursor handles permissions with its own allowlist. OpenClaw has no interactive turn
hook. Signal still needs a conversation before it can announce the end of a session.

**Edition:** Community · **Who:** the operator enables the bots; each user links their own chat.

Long answers are split across several messages. Permission prompts expire after about
30 minutes; after that, answer in the web terminal.

## Which answers reach the chat

You get the agent's answer when its turn ends. Codex and OpenCode send it at once, Claude
when it has waited at its prompt for a minute. Cursor sends a short notice without the text.

After a turn that changed something, AgentHub asks Claude, Codex and Cursor whether a part of
it belongs in the [skill library](/skills). From version 1.48, the agent's reply to that does
not reach Telegram, Signal or Slack, also when the agent saved a skill. You still see it in
the session. This holds for autonomous and scheduled sessions too: their "done" message shows
what the run answered.

You still get a message when the agent asks something at that point, or when you or another
agent wrote in the meantime. Claude then sends its first answer and the new one together. If
both are too long for one message, the first is shortened and says "full answer in the session".

Update the runtime images together with the hub. A session that still runs an older image
behaves as before until it is restarted.

## Answer a question from chat

In a linked Telegram or Signal chat, or in a Slack session thread on Enterprise,
reply to a single-choice Codex or OpenCode question with the option number or
its exact label, including capitalization. For example, send `2` to choose the
second option. If two labels are identical, use the number. For a single
Claude Code question you can still type your own answer.

If the chat cannot answer a dialog, your reply stays unsent. Open the session
from the link in the notice, or find it in AgentHub, and answer there. You need
permission to interact with the session. A Viewer cannot answer in AgentHub.
Update the session runtime as well as the hub so it can check the dialog just
before each write.

## One replica only {#one-replica-only}

Both integrations require `backend.replicas=1`. Telegram's `getUpdates` and the Signal
receive socket each allow exactly one consumer, and a second poller would fight the first
for every update. The chart refuses to render otherwise:

```
Error: chat.telegram/chat.signal require backend.replicas=1
```

The backend default is **2**, so enabling chat halves it. That is a real availability
trade-off: no failover, and a brief gap during rolling updates. Nothing is lost when the
pod restarts — Telegram buffers updates by offset for roughly 24 hours.

## Telegram

### 1. Create the bot

Talk to [@BotFather](https://t.me/BotFather), create a bot, and copy the token. It looks
like `123456789:AAF…`.

### 2. Enable it

```bash
helm upgrade agenthub agenthub/open-agenthub -n agenthub --reset-then-reuse-values \
  --set chat.telegram.enabled=true \
  --set-string chat.telegram.botToken=<token> \
  --set backend.replicas=1
```

Use `--set-string` for the token: it contains a colon, and `--set` would try to be clever
about it.

Without Helm, the equivalent environment variables are `Chat__Telegram__Enabled=true` and
`Chat__Telegram__BotToken=<token>`.

### 3. Verify it works {#verify-telegram}

The backend is quiet on success, so "no errors in the log" is the expected state and not
much of a signal. Ask Telegram instead — the backend publishes the bot's command menu at
startup, so if the commands are registered, the connection works end to end:

```bash
curl -s "https://api.telegram.org/bot<token>/getMyCommands"
```

```json
{"ok":true,"result":[
  {"command":"link","description":"Link this chat to your AgentHub account"},
  {"command":"new","description":"Start a new session: /new [+repo] <prompt>"},
  {"command":"repos","description":"List your GitHub/GitLab projects"},
  {"command":"sessions","description":"List sessions in this chat"},
  {"command":"use","description":"Choose the session for plain replies; it stays chosen"},
  {"command":"unpin","description":"Plain replies follow the newest session again"},
  {"command":"status","description":"Show session status"}]}
```

An empty `result` means the backend never reached Telegram. Check the log for the giveaway
line:

```bash
kubectl -n agenthub logs deploy/agenthub-backend | grep -i telegram
```

`Telegram long polling not started (no bot token / disabled)` means the configuration did
not arrive. A `Conflict: terminated by other getUpdates request` warning means two pollers
are running — expected for a few seconds during a rolling update, a problem if it persists
(check `backend.replicas`).

### 4. Link your account

Each user links themselves: **Settings → Notifications → Telegram notifications →
Generate link code**, then click **Open in Telegram**, or send `/link <code>` to the bot
directly. The code expires after 10 minutes.

In Enterprise, you can also receive [messages for sessions shared directly with
you as a Collaborator](/sharing.md#messages-for-collaborators) in a private chat.

### Completion messages

Leave **Send me Telegram notifications** checked to hear when your autonomous or
scheduled runs finish, even if they never asked a question. This includes OpenClaw.
AgentHub uses your linked chat or the session topic. Sharing a session does not
subscribe anyone else. To stop Telegram updates, clear the checkbox and save.
[Slack](/slack) has its own switch.

When you reply in Telegram and the interactive agent finishes a turn without
answering through the relay, look for a short update after a few seconds. It gives
the session name, **done**, **failed** or **waiting for you**, a failure reason
when applicable, and a link if your operator configured the web address. When
available, the summary uses the last nonempty line of the assistant's answer,
masked for session secrets and shortened to 200 characters. Open the session
to read the full answer.

Rapid updates can arrive together as one notice. A successful answer through
the same relay replaces the notice. AgentHub cannot detect messages sent with
an agent's own bot token or through an external API, so you may receive both.

### Per-session forum topics

Optional, and worth it if you run several sessions at once. Create a Telegram group, turn
on **Topics**, add the bot as an admin with the **Manage topics** permission, and send
`/link <code>` in the group. Every session then gets its own topic.

::: warning
Everyone in a linked group can reply to sessions and approve permission prompts. A `/use`
choice applies to the whole group, not only to the person who sent it.
:::

### Commands

Each chat message names its session as `Name (#ab12)`. The `#ab12` part is the session's
tag: the first characters of its id.

| Command | Effect |
| --- | --- |
| `/link <code>` | Link this chat to your account |
| `/new [+repo …] <prompt>` | Start a new autonomous Claude session that works on the prompt. Leading `+name`, `+group/name`, `+name#branch` or `+https://…` tokens attach repositories. |
| `/repos [query]` | List the projects of your connected GitHub/GitLab accounts |
| `/sessions` | List this chat's sessions, most recent activity first, at most 15 |
| `/use #ab12` | Send plain replies to that session until you choose another. Works with or without `#`, any letter case. |
| `/unpin` or `/use auto` | Plain replies follow the newest session again |
| `/status` | Show the session's status, pending permission and link |

Telegram accepts every command except `/link` with a `!` prefix as well, so `!status` and
`/status` do the same thing.

### Which session a message goes to

Plain messages are typed into a session's terminal. The session is chosen in this order:

1. In a forum group, the session whose topic the message is in.
2. The session of the message you reply to.
3. The session you chose with `/use`.
4. Otherwise, the session that posted most recently.

`/use` keeps its choice even when other sessions post. `/new` moves an existing `/use` choice
to the session it just started.

### Send a photo or document

In your linked **private chat**, reply to a session message with a photo or
document. Add a caption to tell the agent what to do, or send just the file.
The bot uses the largest photo version available. Send the original as a
document if you want to avoid photo compression. Only the owner can send
files through Telegram. Group chats cannot upload files.

This is included in the free core and uses the existing bot token. The file
appears in [Files](/files#uploading-files) and the agent gets its path and
your caption together. The same upload and session limits apply. Telegram
may also refuse a download. If that happens, use the Workspace composer.

### Continue a finished run in Telegram

In your linked private chat, reply to the bot's completion message with text or a file. As
the owner you can continue an autonomous session after success or failure. The bot
confirms the restart, switches the session to interactive mode and delivers your
reply when the agent is ready. It resumes the saved conversation when available.
Several quick replies share one restart.

For a scheduled run, the bot starts a fresh interactive copy. The schedule stays in
place. Replies to the schedule within three minutes use that copy.

Group chats cannot restart sessions. Use your private chat or the web app. Resume
paused sessions in the web app. Running-session and usage
limits and the administrator's agent settings still apply. If delivery is uncertain,
check the session before sending the same message again.

### Deleted sessions

When a session is deleted, its chat links are removed. A message meant for it gets a reply
saying it was deleted, with a pointer to `/sessions` and `/use`. In a forum group its topic
stays as history. If the deleted session was the one you chose with `/use`, the message is
not sent to another session: choose a new one, or `/unpin`.

## Signal

### 1. Enable it

This deploys [signal-cli-rest-api](https://github.com/bbernhard/signal-cli-rest-api) with
a persistent volume for the account keys:

```bash
helm upgrade agenthub agenthub/open-agenthub -n agenthub --reset-then-reuse-values \
  --set chat.signal.enabled=true \
  --set-string chat.signal.number=+15551234567 \
  --set backend.replicas=1
```

### 2. Register the sender number

Once, via port-forward: `POST /v1/register/<number>` followed by
`/v1/register/<number>/verify/<token>` with the SMS or voice code. You can also link it as
a secondary device by QR code. The exact commands are in the comment block of
[`templates/signal-cli.yaml`](https://github.com/open-agenthub/open-agenthub/blob/main/helm/open-agenthub/templates/signal-cli.yaml).

The image tag is pinned on purpose — the account registration and keys live on the PVC, so
check the signal-cli-rest-api release notes for migration steps before bumping it. Use a newer
image than the one in the chart only from version 1.50 on, and copy the account folder first: after the
first start of a newer version, the old one can no longer read it.

### 3. Link your account

Each user enters their number under **Settings → Notifications → Signal** and confirms the
six-digit code sent via Signal.

### When a Signal message does not arrive

Open the session in AgentHub. If Signal reports that a question, decision request or result
could not reach you, a notice appears above the conversation. You can answer a pending
question there. If delivery is **unconfirmed**, check Signal before answering again.
Other people and your other chats may still have received the message.

The notice is personal. It also applies to Collaborators who receive copies on Enterprise.
It clears after a successful notification or after an hour. Question and decision notices also clear
when that question or decision ends. If failures continue, check your linked number in Settings.
Older Signal services before 0.101 may omit delivery failures.

### Reply routing

**Quote** a session message to answer that session. Unquoted messages go to the session you
chose with `!use`, or else to the session that posted most recently. React 👍/👎 on a
permission prompt to allow or deny, and quote-reply `always` for allow-always.

Signal accepts commands with the `!` prefix only:

| Command | Effect |
| --- | --- |
| `!new [+repo …] <prompt>` | Start a new autonomous Claude session. Leading `+name` tokens attach repositories. |
| `!repos [query]` | List your GitHub/GitLab projects |
| `!sessions` | List your sessions, most recent activity first, at most 15 |
| `!use #ab12` | Send unquoted messages to that session until you choose another |
| `!unpin` or `!use auto` | Follow the newest session again |
| `!status` | Show the session's status |

Deleted sessions work as they do on Telegram.

In Enterprise, from version 1.50, you can also receive [messages for sessions shared directly with you as a
Collaborator](/sharing.md#messages-for-collaborators). Quote such a message to answer it, or quote it with `!off`
to turn the messages of that session off.

### Update of the Signal service {#signal-update}

Version 1.51 of AgentHub brings `signal-cli-rest-api` 0.102. You do not have to do anything for it. At the first
start, the new service changes the files of your Signal account, and the old service can no longer read them. So the
chart copies the account before that.

- The copy is the folder `data-before-0.14.8` on the same volume. It needs as much room as the account and 10 MB more.
- The copy is a way back only for an account that the old service could still read. If you had set a newer image yourself
  before, the account may already be changed, and so is its copy.
- If the copy fails, the service does not start and your account stays as it was. The reason is in the log:

  ```bash
  kubectl -n agenthub logs deploy/agenthub-signal-cli -c keep-account
  ```

- Delete the copy when Signal has worked for some days. It contains the keys of the account, and it gets less useful
  with every message.

**While AgentHub restarts,** messages now wait at Signal and arrive afterwards. Before, they were lost. If only the
Signal program inside the service restarts, messages can come up to 15 minutes late.

#### Go back to the old service

1. Stop the service and wait until its pod is gone:

   ```bash
   kubectl -n agenthub scale deploy/agenthub-signal-cli --replicas=0
   kubectl -n agenthub wait --for=delete pod -l app=agenthub-signal-cli --timeout=120s
   ```

2. Put the copy in place of the changed account. If there is no usable copy, this changes nothing and `kubectl wait`
   ends with a timeout. Do not go on with step 3 then:

   ```bash
   kubectl -n agenthub apply -f - <<'EOF'
   apiVersion: v1
   kind: Pod
   metadata: { name: signal-way-back }
   spec:
     restartPolicy: Never
     securityContext: { runAsNonRoot: true, runAsUser: 1000, runAsGroup: 1000, fsGroup: 1000 }
     containers:
       - name: move
         image: busybox:1.37
         command: [sh, -c, "cd /account && test -s data-before-0.14.8/accounts.json && mv data data-after-`date +%s` && mv data-before-0.14.8 data"]
         securityContext: { allowPrivilegeEscalation: false, capabilities: { drop: [ALL] } }
         volumeMounts: [{ name: account, mountPath: /account }]
     volumes:
       - name: account
         persistentVolumeClaim: { claimName: agenthub-signal-cli }
   EOF
   kubectl -n agenthub wait --for=jsonpath='{.status.phase}'=Succeeded pod/signal-way-back --timeout=120s
   kubectl -n agenthub delete pod signal-way-back
   ```

3. Set the old image. This also starts the service again. It works only until the release after 1.51, which no longer
   accepts the old image:

   ```bash
   helm upgrade agenthub agenthub/open-agenthub -n agenthub --reset-then-reuse-values \
     --set chat.signal.image=bbernhard/signal-cli-rest-api:0.94@sha256:e4bc92213b2a4da10fc429d16ed1754e90c2c169f186efbb9ce5f04da5322771
   ```

The old version lacks the security fixes of the new one, so use it only for as long as you need to. To update again, set
`chat.signal.image` to the image of the chart.

The account of the newer version stays in a folder that starts with `data-after-`. Delete it when you no longer need it.

After you go back, some chats may be unreadable for a while, because messages since the update have changed the keys.

Not tested: the update and the way back with a registered number. They were tested with a made-up account that cannot
sign in.

Not tested: delivery through a real Telegram or Signal account. These features were
tested against a recorded stand-in of the Telegram Bot API, and Signal's `!use` only in
unit tests.

## Desktop notifications

A browser notification when a session waits for input or finishes. Enable it per device
under **Settings → Notifications** — no cluster configuration needed.

## Values masked in session output

Masking is automatic; session owners do not need to enable it. Before a session's hook message
is sent to a chat integration, AgentHub replaces the session's file and environment secrets,
its callback token, and credential values in its inline MCP configuration. This includes custom
header and environment values, authorization tokens, complete URLs, and URL usernames,
passwords and query values in their encoded and decoded forms. The replacement appears as
`[secret:NAME]`, `[secret:AGENTHUB_CALLBACK_TOKEN]` or `[secret:MCP]`.

The same values are masked in transcript and scrollback uploads, live conversation history and
terminal reconnect replay. Commands and arguments remain readable. Owners and collaborators
with terminal access still see the normal live terminal and their own input echo. Shared
conversation history also masks these credentials, using `[redacted]`.

Values shorter than eight characters are left unchanged to keep ordinary output readable.
Masking matches literal values, their JSON-escaped form and long enough individual lines;
it does not cover arbitrary transformations or other encodings. Existing stored transcripts
are not rewritten. Keep credentials out of prompts and output where possible.

This behavior is included in the free core for the session runtime, Telegram and Signal hooks.
Slack hooks and shared session history require Enterprise. The same rules apply regardless of
who reads the delivered history; terminal access still follows the session's role permissions.
