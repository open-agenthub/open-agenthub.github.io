# Skill library

The skill library keeps reusable agent skills — a `SKILL.md` with instructions, plus helper
scripts and other files — for all your sessions. Every save is a new version, and older versions can
be restored. Sessions put the matching skills into the agent's own skill directory and keep it up
to date while they run, and agents can search, read and save skills themselves, so what one session
works out is there for the next.

**Edition:** Community · Enterprise for sharing with other users, groups or everyone ·
**Who:** every user for their own skills; admins for sharing and publishing settings

## See what your agents know

From version 1.48, **Skills** in the sidebar shows everything your agents have learned so far. A skill is a short guide for
one kind of task. Agents write one when they have solved something, and read it by themselves the next time.

![The page "What your agents know" of a made-up web shop. On the left the libraries with their number of skills: All, three projects, Personal and Organisation. On the right the search field, then "Recently learned" with five skills, for example "Checkout double invoice after payment retry", improved 2 hours ago by the session "Two invoices for order 10482".](/img/skills/overview.png)

- **Recently learned** comes first: skills that are new or were improved in the last seven days, with who did it.
- Below it are all skills from A to Z. Each one says what it is good for and where it was learned. Names are shown as words;
  the real name, which the agent uses, stands beside them.
- On the left you choose one library: a project, **Personal**, **Organisation** (shared with everyone) or **Shared with you**.
  On a phone this is a list above the search. Skills of a project that was deleted are under **From a deleted project**. They
  are kept, but no session uses them.
- **Search** covers all libraries, or the one you chose. If the operator set up [search by meaning](#for-operators), the field
  says **Describe what you need** and your own words are enough. Otherwise it finds the words you type. It returns the 50 best
  hits.

You see only skills you may read: your own and those shared with you. In a project that somebody shares with you, you do not
see the project's skills unless they are shared with you as well.

### Read a skill

Click a skill to read its guide. Its files are next to it. The page has its own address, so you can bookmark it.

**What changed** lists every version with its time, who saved it and why. Choose a version to see what is different from the
one before, or pick another one to compare with. Added lines are green, removed lines are red. Very long comparisons are shown
in parts.

![The tab "What changed" of one skill. On the left seven versions with time and author, version 7 is in use. On the right version 7 compared with version 6, the reason for the change, and the guide with removed lines in red and added lines in green.](/img/skills/compare-versions.png)

**Restore this version** brings an older version of your own skill back. It becomes the newest version, with its text and
files, and nothing is lost.

A version saved by a session names that session if you may open it. Otherwise it says *a session*.

### The skills of one session

Open **Files** in a session. The line below the files, for example *177 skills, 1 saved here*, leads to the skills this
session can use and those it saved itself.

To add, edit, share or delete a skill, use Settings, as described next. **Add a skill** leads there, and
**Edit in Settings** opens the form of the skill you are reading.

## Managing skills in Settings

Open **Settings → Skills**. The list shows each skill with its version (`v3`), its project if it
has one, and *shared · owner* (with the owner's name) for skills other users shared with you. **Search skills…** filters
the list.

**Add skill** opens the form:

| Field | Meaning |
| --- | --- |
| **Name** | kebab-case: lowercase letters, digits, hyphens, e.g. `review-checklist` |
| **Description** | When the agent should use it — this is what the agent sees when choosing a skill |
| **Scope** | **Personal (all my sessions)** or **Project:** and the project name — a project skill is only loaded into that project's sessions |
| **Content** | The `SKILL.md` Markdown |

**Edit** changes a skill and takes an optional **Change note** for the history. Files that came
with the skill (scripts, assets) are listed and kept on save; agents manage them through the
library tools. **Delete** removes the skill. Skills shared with you are read-only.

### Versions and restore

**History** lists every version with time, author and change note. **View** shows that version's
content; **Restore** makes it the new latest version, content and files together, so restoring is
itself a new version and nothing is lost.

### When somebody saves the skill while you edit it

From version 1.46, the form notices when another window or a session saved the same skill after you opened it. Nothing is
overwritten. You see the saved text beside yours, who saved it and which files differ:

- **Use the saved version** puts that text into the form. What you typed is dropped.
- **Keep my text** keeps what you typed. Press **Save** to store it as the next version. The other text stays in the history.

Files always stay as they are in the saved version, because the form does not change them.

If the skill was deleted meanwhile, your text stays in the form. **Make it a new skill**, then **Save**, stores it again with
its files and in the same scope. The old history is gone.

## Which skills a session gets

There is no per-session list to manage. A session receives:

- your personal skills,
- the skills of the session's project, if it has one,
- skills shared with you (Enterprise).

When two have the same name, the project skill wins over a personal one, and your own skill wins
over a shared one.

## Skills stay in sync while sessions run

The session writes its skills into `~/.claude/skills` at start (Codex, Cursor and OpenClaw read the
same directory as `~/.agents/skills`) and checks the library for changes every minute. A skill saved
in Settings or by another session therefore reaches running sessions:

| Agent | A new or changed skill appears |
| --- | --- |
| Claude Code | On the next turn |
| Codex | On the next turn |
| OpenCode | When the agent is idle, before its next turn |
| OpenClaw | At the next start of the session |
| Cursor | Not verified — assume the next start |

If the agent edits a library skill in place, the session keeps its edit rather than overwriting it
with the library's version; the agent is told to save the edit with `upload_skill` to share it.

### Skills the agent creates

A skill the agent creates as a new directory under `~/.claude/skills` is imported into the library
automatically — within about a minute and when the session ends. It lands in the session's project,
or in your personal library when the session has none. Unchanged skills do not create new versions.

If a folder matches an earlier version, automatic sync leaves the library unchanged.
To publish that undo, ask the agent to use `upload_skill`. A further edit still uses
the version you started from.

### The end-of-turn reminder

Claude Code, Codex and Cursor sessions get a reminder at the end of a turn that edited files or ran
commands: is there a reusable procedure or script that belongs in the library? The agent saves it
or says in one line that there is nothing. Turns that only answered a question are left alone.

## The agent's library tools

Every session gets the built-in `skill-library` MCP server:

| Tool | What it does |
| --- | --- |
| `search_skills` | Search project, personal and shared skills by keywords — and by meaning if the operator configured embeddings |
| `get_skill` | Read a skill, a single file of it, or an older version; with `out_dir`, write the whole skill to disk |
| `upload_skill` | Create or update a skill, with an optional change note; takes a local `path` (a directory, a file or a `.tar.gz`) so large scripts never pass through the agent's context |
| `list_skill_versions` | A skill's history, newest first |
| `restore_skill_version` | Restore an older version of one of your own skills as the new latest |

Uploads go to the session's project, or to your personal library when the session has no project.

## When two sessions edit the same skill

In both editions, a downloaded skill in the session’s skill folder follows library updates.
An unchanged older copy cannot roll the library back. The check includes helper files and
their names. Local edits to a library copy stay in the session until you upload them.

If the library has moved on, the agent gets the current version number. Your local edit
and the library version are both kept. To discard your edit to a managed skill, delete
that skill’s folder from the session’s skills directory and the next sync will restore
the current library version.

1. Ask the agent to read the latest version with `get_skill` into a **different directory**.
2. Compare the instructions and helper files. Apply the changes you want to that fresh copy.
3. Upload the combined copy with `upload_skill`. The session normally supplies the starting
   version. If it cannot identify the copy, give `base_version` explicitly after comparing.

A comparison folder keeps its starting version across proxy restarts. Downloading into
it again replaces an untouched copy, including renamed helpers. If you edited or added
files, choose an empty folder instead. A skill created in the session also receives
updates while unchanged and continues to upload your next edit automatically.

To deliberately replace the current version with your copy, use `replace: true` after
comparing. To bring back a saved version of your own skill, use `restore_skill_version`.
Both actions create a new version. Shared skills remain read-only for recipients.
Use a new name to save a separate copy or recover an edit to a deleted skill.

After a restart, a folder without version information that matches an earlier version
gets the latest copy. If the contents differ and the name already exists, compare the
local files before uploading. Older sessions without version tracking can still send
edits without a conflict check. Restart on an updated runtime to get that check.

## Sharing skills (Enterprise)

On the Enterprise edition, admins see **Sharing** on their own skills in Settings → Skills: **Share
with everyone**, with selected **Users**, or with **Groups** from your OIDC provider. Recipients get
the skill read-only, in Settings and in their sessions.

From version 1.48, people a skill is shared with see the version that was current when the sharing began, and every later one.
You see all versions of your own skills. Changing the list keeps this for everyone who stays on it. If you remove somebody and
add them again, it starts anew. For skills that were shared before the update, it starts with the version that is current at
the update. If you restore an older version, it becomes a new one, and the people you share with see it.

Under **Settings → Skill publishing**, an admin can tick **Allow users to publish skills to
everyone**. Users then see **Publish to everyone** on their own skills. Without an Enterprise
licence these controls show a licence notice instead.

## For operators

Update the hub first, then the sessions. Until a session runs the new runtime,
it can send changed text without the starting version needed for conflict checks.

With object storage, the hub also writes a copy
for older hub versions. If that copy fails or is still being written, an older
hub can show stale instructions or missing helpers. Read the skill on the
updated hub before editing it.

| Value | Default | Meaning |
| --- | --- | --- |
| `skillLibrary.mcp` | `true` | Give sessions the `skill-library` MCP server |
| `skillLibrary.embeddings.endpoint` | `""` | An `/embeddings` HTTP endpoint for search by meaning; empty means keyword search only |
| `skillLibrary.embeddings.model` | `""` | The embedding model to request |
| `skillLibrary.embeddings.apiKey` | `""` | Key for that endpoint |

See [Chart values](/chart-values).
