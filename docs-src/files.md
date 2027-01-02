# Session files

Every session has a **Files** pane: a shared shelf for images, documents, videos and any other
file that you and the agent hand to each other. You upload into it from the browser, the agent
uploads into it through its built-in `agenthub_files` tools, and both sides can open, preview and
download what is there. Sessions of the same project can also read each other's files.

**Edition:** Community (collaborator access needs Enterprise sharing) · **Who:** session owner;
Collaborators of a shared session; Viewers read only

## Start a task with files

Available from 1.47.0 in both editions.

In **New task**, select **+** below the description, paste an image into the description
or drop files onto it. Check the names and sizes, then select **Start task**. The browser
sends the files to the new session. The agent gets their names and locations with your
first message. You can find them again in **Files**.

![Choose plus to attach files. Select the cross beside a name to remove the file.](/img/start/task-files.svg)

This works for one-time tasks with any agent. You can attach up to five
files totalling 50 MiB, with up to 20 MiB per image. The usual file type and storage limits
apply. Routines and webhooks need their own inputs for each run.

The files stay in the draft while you visit another page in AgentHub. No file is sent
before you start. Keep the tab open if the browser says it cannot save a local copy.
Otherwise it keeps a copy for recovery until confirmation, sign-out or 24 hours.
If you close the page during upload, open the same session again. Only its owner can
finish the upload, including after a change of owner.

Look for **Waiting for files** in the session list. If the task needs a file from
you, it also appears in your Inbox. Select **Choose file** to supply it again
or **Retry** to use the local copy. Both actions keep the same session.
If the browser cannot save a replacement, keep the tab open and choose that
file again. If it cannot record the change at all, reopening the page could
send the original file.
**Start without the file** (or **Start without the missing files**) tells the
agent which files are absent.
**Delete** removes the session. After 30 minutes the task ends without starting if
files are still missing. An upload in progress can finish within an hour of creation.
Pausing the session does not stop the countdown. If you resume without a saved
conversation, the new conversation needs the files again. If the agent received
the task just before a connection failure, check what it did before you resume.

Finish updating all hub replicas before starting or resuming tasks with attachments,
because an older replica can resume a task without its files. If the runtime image
is too old, ask your administrator to update it before trying again.

## Opening the Files pane

From version 1.48, a line below the files leads to [the skills of this session](/skills#the-skills-of-one-session).

Click **Files** in the session bar at the bottom. The pane opens beside the conversation, with the file
list on the left and a preview on the right. Drag the seam between the pane and the conversation
to resize it, and close it with **Files** again, with **Chat** in the bar or with Esc. On a phone the pane
covers the conversation: tap a file to open it, **‹** to go back to the list, and **Files** again to
return to the conversation.

From version 1.48, the newest file comes first and each file shows when it was last changed, which is when it was saved in Files, in your own
time zone; open it to see the exact date and time.

Your browser remembers whether you opened or closed Files for each session, even after
you switch sessions or reload. If you close it, new files and presentations leave it closed.
Click **Files** in the session bar to see them. Clearing site data resets the choice.

The per-file diff of the agent's work has its own button, **Changes**, in the session bar (see
[Workspace](/workspace#files-changes-and-the-browser)).

## Finding a file

**Search files** above the list filters it by name. Every word has to be in the name, in any order, so
`report march` finds `2026-march-report.pdf`. The number above shows how many files match. **×** or
Escape shows all files again. The search looks at names, not at what is in the files. Available from
version 1.40.

## Uploading files

| Where | How |
| --- | --- |
| Files pane | **Upload**, or drop files anywhere in the pane |
| Workspace composer | **＋** (*Attach files*), paste an image, or drag and drop |
| Agent terminal | Paste an image: it is uploaded and its path is pasted into the CLI |
| [Telegram](/chat#send-a-photo-or-document) | Reply privately to the bot with a photo or document as the owner |
| [Slack](/slack#send-files-in-a-thread) | Attach files to a session thread reply as the owner or a Collaborator (Enterprise) |

For chat replies, send a format the hub can verify from its contents, such as a
JPEG, PNG or PDF. Use the Files pane for other formats such as ZIP archives.
Chat uploads count towards the same session quota. If the bot reports a failed
delivery, check Files before resending. A file may already have arrived.

In Community and Enterprise, if you can attach files in the Workspace composer, you can
press **Send** without typing a message. Wait for the files to appear in the conversation.
If the Workspace cannot confirm the handover, it keeps your draft and files. Check the
conversation and the agent terminal before retrying. A file may still be in the input box.
Cursor gives AgentHub no such confirmation, so check the terminal there.

A terminal agent may receive an image or its path, depending on the CLI and model.
Image paste and video upload with Cursor have not been verified. In a plain shell tab,
Ctrl+V pastes text only.

Any file with a safe name can be uploaded — archives, source files, extensionless files. Files
without a known preview type are stored as opaque downloads; their content is never guessed into
a previewable type.

### Size limits

The defaults, which your operator can change in the chart (`files.*`):

| Limit | Default |
| --- | --- |
| Images, including SVG | 20 MiB |
| Documents and other files | 50 MiB |
| Video (MP4, WebM) | 100 MiB with object storage; 50 MiB without |
| Per message | 5 files, 50 MiB in total |
| Per session | 200 files, 1 GiB |

Uploads from the browser go through the ingress and the upload queue, which holds every file to
the 50 MiB message limit — a larger video can only come from the agent, which uploads inside the
cluster.

### When a pasted screenshot is too large

A full-page capture can be much larger than a selection. If the composer shows the **20 MiB**
image limit, remove the attachment and paste a smaller selection or attach a compressed image.
If it says the file is **too large for the server**, a proxy or the server may have a lower limit.
Retrying the same image will not reduce its size.

Operators can check the upload request for HTTP 413. Check the ingress controller and any
proxy in front of it. The chart sets `ingress.bodySize` to `55m` by default for the nginx
ingress annotation. Another controller may require its own setting. Raising a proxy limit
does not change the composer's per-image or per-message limits.

## Previews

| Type | Preview |
| --- | --- |
| PNG, JPEG, WebP, GIF | Image |
| SVG | Image only — scripts and external resources inside the SVG never run |
| PDF | The browser's PDF viewer |
| Markdown, plain text | Rendered text (first 1 MiB) |
| MP4 (H.264/AAC), WebM (VP8/VP9/AV1, Opus/Vorbis) | The browser's video player, with seeking |
| DOCX, PPTX, XLSX | A PDF preview, only if the operator enabled Office previews |
| Anything else | *No safe inline preview is available*, with a download link |

Videos are checked by content when the upload completes: a renamed file, an HEVC MP4 or a
Matroska file renamed to `.webm` is refused rather than shown as a broken player.

Office previews need a separate renderer. While it is off, the pane says *Preview for Office
documents is switched off* and offers the download. Operators enable it with
`files.officePreview.enabled: true` (see [Chart values](/chart-values)). The converted PDF belongs
to its document: it is deleted with it and cannot be deleted on its own.

## Where files are stored

With object storage configured, session files are persistent. Without it, a file lives only in
the running session pod; once the pod is gone it shows *This temporary file has expired*, and the
agent has to create or upload it again.

## Downloading

Use **↓** on a row, or **Download** in the preview toolbar. Every file can be downloaded,
whatever its type. Opaque files and SVG are always delivered as a download, never opened as a
page of the app.

## Deleting a file

At 80% of the session limit, Files shows how many slots are in use, for
example **180 of 200 files**. Pending and failed uploads also count,
so the number can exceed the visible list. The next cleanup after 24 hours
from the start of a failed upload frees its slot and tries to remove any remaining
content. The agent can remove its own failed uploads sooner. To free space, delete files you no longer need or ask the agent to remove its
own old uploads.

Choose **Select** and mark individual files or use **Select all shown**.
With a search active, this selects only matching files you can delete.
**Clear shown** keeps selections outside the search.

Choose **Delete**. Check the names, including any hidden by your search, then
confirm **Delete** or choose **Keep** to go back. With a keyboard, use
Space to mark a file and Escape to leave the confirmation. If only some
files could be deleted, the rest stay selected for another try.

Click **×** on a completed file. The row asks for confirmation — *Delete* followed by the file name and *It is removed for everyone
with access to this session.* — with **Keep** and **Delete**; Esc keeps the file.
The row also tells you if the file is being presented, has a PDF preview, or is visible to other
sessions of the project.

| Who | Can delete |
| --- | --- |
| Session owner | Yes |
| Collaborator (Enterprise direct share) | Yes |
| Viewer | No |
| Anyone opening a share link | No — share links are read-only |

Removing a row that is still uploading cancels the upload instead; only its uploader or the
session owner can do that.

**What a delete removes:** the file from the list, its stored content, its Office preview, and an
open presentation of it.

**What it does not remove:** copies the agent already has in its workspace, copies other sessions
of the project already fetched, older object versions on a versioned bucket, and backups.

### When the agent removes files

When the session reaches a limit or you ask for cleanup, the agent can permanently
remove up to 50 of its own uploads by id at a time, including failed uploads.
It should keep results you have not had a chance to fetch. It cannot remove a
person’s upload, a chat attachment, a browser download or another session’s file.
If the file or its preview is being shown, end the presentation first.

Removal is immediate and cannot be undone. Everyone who can see Files can see
the deletion time, count and up to ten shortened names. The conversation
shows each entry for 24 hours. Files keeps the history. Expand **Earlier deletions** for previous batches. Copies already
sent to a chat or saved elsewhere remain.

## Files from the agent

Every supported agent gets the same `agenthub_files` MCP tools:

| Tool | What it does |
| --- | --- |
| `list_display_capabilities` | Which types can be previewed, and the active limits and storage mode |
| `list_files` | Ready files and the agent's failed uploads, with id, name, type and size |
| `delete_files` | Permanently removes specified uploads by this session’s agent and reports each result |
| `read_file` | Copies a file onto the pod's disk and returns its path; small images and text also come back inline |
| `upload_file` | Uploads a file from the workspace into the Files pane |
| `present_file` | Shows a file to everyone watching — uploads it first if given a local path |
| `dismiss_presentation` | Ends the presentation |
| `list_project_files` | Files of the other sessions in this project |
| `fetch_project_file` | Copies one of those files onto this pod's disk |

**File names from the agent.** `upload_file` and `present_file` with a path take an optional
`displayName`, the name shown in Files. Characters that file names may not contain
(`< > : " | ? *`) become `_`, so `Before: main.png` is stored as `Before_ main.png`. A display name
without an extension takes the extension of the source file: `Login screen` for a PNG is stored
as `Login screen.png`, so it still gets an image preview. The type always follows the extension,
and the content has to match it: a PNG named `shot.jpg` is refused.

**When a file tool fails**, the agent gets the error together with the reason and the step that
failed, for example `content_type_mismatch` during `complete`. It also gets a hint, such as "keep
the real extension" or "this session has reached its file limit", so it can fix the call itself.

When the agent **presents** a file, the pane shows that file unless you have closed Files. The owner and Collaborators can close it for all with **Dismiss for
everyone**.

## Sharing files between sessions of a project

Sessions with the **same owner** and the **same project** can read each other's ready files with
`list_project_files` and `fetch_project_file`. Nothing has to be switched on: putting sessions into
one project is the opt-in. Fetched files land on disk as a path, not in the agent's context.

- Read-only: a session can never upload, delete or present another session's files.
- A session without a project has no siblings.
- A session that is shared with anybody (Enterprise) reads no project files at all, so a share
  never exposes files from sessions that were not shared. Other sessions can still read its files.
- The project's files are not shown in the Files pane; open the session that made them.

::: warning Untrusted input
An agent that is misled — say by a web page or repository it reads — can read its project
siblings' files. Keep sessions that handle untrusted input and sessions holding sensitive files in
separate projects. See [Projects](/projects).
:::

## Shared sessions

Through Enterprise [sharing](/sharing), Collaborators can upload, delete, and dismiss
presentations; Viewers and share-link visitors can list, preview and download.
