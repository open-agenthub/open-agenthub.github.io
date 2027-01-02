# Projects and organizing sessions

Projects group your sessions in the sidebar. A project also decides which stored secrets and
MCP servers its sessions receive, lets its sessions read each other's files, and makes its sessions a fleet that
can find and message each other. This page covers creating projects, ordering and moving
sessions, and finding them again.

**Edition:** Community · **Who:** the project owner. Sharing a whole project with other people is
an Enterprise feature, see [Sharing](/sharing#share-a-whole-project).

## Create a project

- In the sidebar, click **+ New project**, enter a name and choose **Create project**.
- Or, while creating a session, choose **Project → New project…** on **New task**
  and enter a **Project name**. The project is created with no colour and no selected secrets.
  If the session itself then fails to start, the project is kept and stays selected, so a retry
  does not create a second project.

Project names must be unique per owner, ignoring case.

## Project controls

To start a session in a project you own, point to its name and click **+**. On a touch
screen the button is always visible. With a keyboard, focus the project name, press **Tab**
and then **Enter**. On **New task**, check the **Project** selection and the secrets it
provides. You can change the project before starting the session.

Click the project name to collapse or expand it. Open **⋯** beside **+** for the other controls.

| Control | What it does |
| --- | --- |
| **Move up** or **Move down** | Change the order of the projects |
| **Rename** | Rename the project |
| **Color** | Pick a named colour or enter a six-digit hex colour such as `#15803d`. Choose **Clear** to remove the marker. Finish with **Save color**. |
| **Project settings** | Choose which stored [secrets](/secrets) and which [MCP servers](/mcp-servers#for-a-project) the project's sessions get. |
| **Share project** | Share the project with a user or group (Enterprise). See [Sharing](/sharing). |
| **Delete project** | Delete the project. Its sessions stay, ungrouped. If a step fails, the project shows *Being deleted*: **Finish deleting** tries again, **Keep project** stops the deletion. |

## What a project gives its sessions

- **Secrets:** the project's secret selection is the default for every session in it and for the
  child sessions they start in it. A session can narrow the selection or receive extra grants of
  its own. See [Secrets](/secrets).
- **MCP servers:** the servers selected in the project are added to every session in it at its next start.
  See [MCP servers](/mcp-servers#for-a-project).
- **Files:** sessions of one project can list and fetch each other's files. See
  [Session files](/files).
- **A fleet:** sessions of one project can list each other and send each other messages with the
  built-in tools. The session **Description** tells the other agents what a session is for. See
  [Built-in tools inside a session](/session-tools).

## Reorder sessions

Drag a session in the sidebar and drop it before another session to change the order. The order is
saved on the server for your account, so it is the same on every device, and new sessions follow
it.

Without a mouse, use the **Organize session** button on a session row: it offers **Move session
up**, **Move session down** and **Move to project** as ordinary buttons and a dialog, which works
with the keyboard and on touch screens.

Only your own sessions can be reordered or moved. Sessions shared with you stay in their own
group.

## Move a session to another project

Drop a session on a project header, or use **Organize session → Move to project**. The dialog says
what changes before you confirm:

- **Secrets:** how many project secrets are removed and added. A session whose selection you
  narrowed stays narrowed, and grants made for this session stay with it.
- **Files:** access to the old project's files ends and the destination project's files become
  available at once. The session's own files stay with it.
- **Settings:** the destination project's secrets and settings apply on the next start.

A **running session is paused first**, after you confirm. Environment variables cannot be removed
from a running process, so it would otherwise keep the old project's secrets next to the new
project's files. If the hub cannot confirm that the conversation was saved, it asks before it stops the
session, as described under [Pause and Resume](/sessions#pause-and-resume). **Keep running** leaves the session
in its project; **Pause and move anyway** moves it and may lose work since the last save. Resume a moved session to load the new configuration. If the move fails after the
pause, the session stays paused and you can retry.

### Scheduled sessions

A scheduled session moves without pausing. Its schedule is suspended while the move rewrites it,
then continues unchanged; the next run starts with the destination project's secrets only, and
earlier runs keep their history.

If a run is in progress, the move is refused at first and the dialog offers **Stop run and move**.
Stopping ends that run, and its unfinished work is lost. If a move stops part-way, the sidebar
shows *Move unfinished · schedule paused* and the dialog offers **Finish move**; no run starts
until the move is finished.

## Find sessions

- The search button next to **New task** (Ctrl+K / ⌘K) searches your sessions as you type: by title,
  repository and, for a shared session, the person who shared it or its project. Each result
  shows the session's title on the first line, wrapped onto a second line when it is long, and
  below it in smaller text the status, "shared by …" for a shared session, the agent and sign-in,
  the repository and the date it was created. Arrow keys and Enter open a result. On a phone the results
  use the full width of the screen.
- The **Sessions** page groups the list by **Project**, **Repository**, **Status** or **None**, and
  filters it by **All**, **Running**, **Your turn**, **Question open**, **Scheduled**, **Paused**,
  **Done** or **Failed**. **Your turn** also finds sessions with an open question.
- If your sessions or projects cannot be loaded, a notice at the top says so, and Open AgentHub keeps
  trying. Until then the list may be out of date. **Try now** asks again at once. If your sign-in has
  expired, the notice offers **Sign in** instead.
- The home page lists what **needs you**: sessions with an open question or waiting for your reply.

## Related pages

- [Sessions](/sessions)
- [Secrets](/secrets)
- [Sharing](/sharing) (Enterprise)
