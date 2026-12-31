# Your first agent, step by step

An agent is an AI tool — Claude Code or Codex — that works on a task for you: it researches,
compares, writes drafts, uses a browser or changes code, and asks you when it needs a decision.
Open AgentHub runs these agents on your organisation's server, with **your own** AI account
or a model server in your own network.

This page walks you through the getting-started guide in the app, screen by screen. You don't
need to be a developer. For a short reference of the guide itself (when it opens, how to skip
it, what it stores) see [First steps in the app](/first-steps). The short picture version is
[First steps at a glance](/walkthrough).

**Edition:** Community. Sharing a project with colleagues and Slack are Enterprise. **Who:** every
user. You can follow the guide as a regular user once your instance is set up. Your
administrator may need to enable an agent or chat integration.

**What you need:** the address of your Open AgentHub (ask your administrator, or
[install it yourself](/getting-started)) and a model: a Claude plan, a ChatGPT plan, an API key, or
[your own model server](/sessions#own-endpoint).

Agents that keep working while your laptop is closed need more than the guide: your
organisation's server and the chosen model endpoint (local or provider-hosted) must remain
available, and the server must run independently of your laptop.

## 1. Choose what you want to get done

The guide opens by itself the first time you open the Inbox. You can also open it at any time with
**Getting started** in the sidebar.

![The first screen of the getting-started guide asks "What would you like to get done first?" and offers three cards: Set up a personal work assistant (marked Suggested), Build or improve something, and Get a recurring browser task done.](/img/walkthrough/choose-a-goal.png)

| Choose | If you want | You need |
|---|---|---|
| **Build or improve something** | An agent that works on your app and shows you what it changed. | Code that already lives on a service such as GitHub or GitLab. |
| **Get a recurring browser task done** | Research or data collection on web pages — once, or on a schedule. | Nothing else. |
| **Set up a personal work assistant** | Research, drafts and follow-ups that keep going when your laptop is closed. | Nothing else. |

Not sure? Start with the work assistant. You can come back and try another path later; paths you
have looked at are marked **Viewed**, paths you started a task from **Done**.

## 2. Connect your AI account

Choose **one** account. You sign in when your first session opens; the guide shows whether you
are signed in already (**Not yet** in the picture).

![The "Connect your AI account" screen with two cards. Claude: with a plan (Pro, Max or Team) open the sign-in page, sign in and paste the code; with an API key, add it under Settings, Credentials. Codex (OpenAI): with a plan (ChatGPT Plus, Pro or Team) open the link and enter the one-time code. Above the cards: "A ChatGPT plan signs in the Codex agent — it is not the ChatGPT app."](/img/start/connect-your-ai-account.png)

- **Claude with a plan** (Pro, Max or Team): your first session shows a sign-in card. Open the
  sign-in page, sign in, and paste the code you get back into the session.
- **Codex with a ChatGPT plan** (Plus, Pro or Team): open the link the session shows and enter the
  one-time code. Your ChatGPT plan signs in the **Codex agent**. It is not the ChatGPT app.
- **With an API key** (pay per use): add the key under **Settings → Credentials**.
- **With your own model server:** the guide shows no card for it. Choose **Own endpoint** on
  **New task**; see [Your own model server](/sessions#own-endpoint).

Your administrator decides which agents are available; the guide only shows those. More detail:
[Sign in to an agent provider](/provider-login).

## 3. Try a demo (optional)

The browser path and the work-assistant path offer a short demo, so you can see an agent work
before you write your own task.

- **Demo · Browser** opens example.com in the agent's own browser and describes the page. You can
  watch it, and click into the browser yourself, in the Browser pane. If the built-in browser is
  not switched on for your organisation, the guide explains the demo instead of starting it.
- **Demo · Assistant** introduces itself and asks you one question.

### Before it starts: what it costs

A demo is a real session on your AI account, so nothing starts until you confirm it.

![The demo confirmation for the work assistant. It reads: "The demo uses your AI account. You sign in to your plan when it opens; it then counts against your plan's usage limits. It deletes itself two hours after its last activity." Below it: a choice between Claude and Codex (OpenAI), the checkbox "Let the demo act without asking", and the buttons Start demo and Cancel.](/img/start/demo-confirm.png)

The confirmation shows:

- **Which account the demo runs on.** If you have stored a login or an API key, you pick it here;
  otherwise you pick Claude or Codex and sign in when the demo opens.
- **How it is billed.** With a plan it counts against your plan's usage limits; with an API key
  you pay per use.
- **Let the demo act without asking.** This switch starts out the way your administrator set the
  default for new sessions. On: tool calls that Open AgentHub would ask you to approve are
  approved automatically; the agent's own checks and restrictions on its tools still apply.
  Off: tool calls that require approval wait for your approval. The agent can still take steps
  that do not require approval. See [Auto approve](/auto-approve).

Each demo deletes itself two hours after its last activity, and the last screen of the guide has
**Remove demo sessions**. A bar above the demo tells you what it is doing and takes you **Back to
the guide**.

### The assistant asks you something

This demo shows how an agent can ask you for a decision. The question appears in your **Inbox**. Click an answer (or type your own) and the
agent carries on.

![The Inbox with the headline "One agent needs an answer". A card from "Demo · Assistant" asks "Which of these do you want first?" with three answers: A short research summary, A draft e-mail, A weekly to-do list, and a field to answer in your own words.](/img/start/needs-you.png)

## 4. Give an agent its first real task

Every path ends with one task you can use straight away. **Edit this task** opens **New task**
with the text filled in: replace the parts in [brackets] and start it. **Copy** puts the text
on your clipboard, **Continue without starting** moves on.

![The screen "Your first real task" with the work assistant's task in a text box and the buttons "Edit this task", "Continue without starting" and "Copy".](/img/start/first-task.png)

These task texts tell the agent when to ask you. Review its work and use tool approvals for
actions you want to check before they run.

**Work assistant**

```text
Compare [3 concrete options] for [my goal]. First ask me about missing
must-have criteria. Deliver a table with cost, fit and sources and a
reasoned recommendation. Get my decision before you contact anyone, buy or
publish anything.
```

**Browser task**

```text
Collect five suitable offers for [what you need] from public pages. Make a
comparison table with price, key facts and the source link for each. Do not
sign in anywhere and do not buy anything.
```

In the browser an agent can read and compare web pages, fill in forms, collect data into a table
or a file (you find it under [Files](/files)), and hand over to you for a login or a security code
before it carries on.

![The screen "What an agent can do in the browser" lists: read and compare web pages; fill in forms; collect data into a table or a file, which you find under Files; hand over to you for a login or a security code, then carry on.](/img/start/browser-can-do.png)

**Build or improve something** — for people who already have code. A repository is the folder
with your app's code, kept on a service such as GitHub or GitLab. If your administrator has
connected one, you can use it; otherwise you can add a personal access token under **Settings →
Credentials** (see [Git](/git)).

![The screen "Connect where your code lives". It explains that a repository is the folder with your app's code, that the administrator has not connected GitHub or GitLab, and offers "Add a token under Credentials" and "How to create a token". Below: "No code yet? Choose another goal — the work assistant needs no repository."](/img/start/connect-your-code.png)

```text
Look at this repository and suggest the three smallest improvements with the
biggest benefit. Explain each in two sentences. Ask me before you change
anything.
```

## 5. Make it regular

A browser task or an assistant task can run on a schedule — for example every Monday — and
report back. **Give an agent a scheduled task** opens New task as a routine with a weekly
version of the task filled in.

![The screen "Make it regular" with a weekly browser task in a text box, the note that each run uses your AI account, "Runs every Mon at 8:00 your time", the button "Give an agent a scheduled task", and a box "Where to find my answer tomorrow" with the button "Open Routines".](/img/start/make-it-regular.png)

Every run uses your AI account. Start weekly and look at [Usage and cost](/usage) after the first
runs before you make it more frequent.

## 6. Answer from anywhere

When an agent needs a decision, it asks you in your [Inbox](/needs-you) — so you can
leave it working and check in when it suits you. You can also answer from your phone:

- **In your phone's browser**: open your Open AgentHub address; the Inbox works the same there.
- **In Telegram or Signal** — if your administrator has enabled them. See [Chat](/chat).
- **In Slack** — Enterprise, if your administrator has enabled it. See [Slack](/slack).

![The screen "Answer from anywhere": when an agent needs a decision, it asks you in your Inbox, and you can also answer from your phone. Button "Open Inbox". Note: chat apps such as Telegram or Slack are not set up here; your administrator can enable them; until then, open AgentHub in your phone's browser.](/img/start/answer-from-anywhere.png)

The guide tells you whether chat apps are set up on your instance.

## 7. Later: a team of agents

Start with one agent. When you want more, a [project](/projects) bundles related sessions, and
the agents in it can work together as a team: they send each other messages, and they ask you
in the Inbox.

### A small team for one decision

The guide shows a small example team with one purpose — preparing a well-reasoned product
decision. These are example roles; you can name and shape your own.

![An org chart titled "Example: prepare a well-reasoned product decision", marked "example roles". At the top a Lead who writes a one-page decision; below it a Research agent that finds sources and options and a Reviewer that checks the counter-arguments. Below the chart the button "Copy the lead's instructions".](/img/start/team-small.png)

- **Lead** — writes the one-page decision and talks to you.
- **Research** — finds sources and options.
- **Reviewer** — checks the options for weak points and counter-arguments.

Helpers can only start if starting sessions is among the tools your sessions may use and your
instance has capacity for them. If not, choose **none** when the lead asks: it then does the
research and the review itself.

To build it, create a project, start a new session in it, and give it the lead's instructions
below (or use **Copy the lead's instructions** in the guide). Replace [question] with your own
question:

```text
You lead a small team with one job: prepare a well-reasoned decision on
[question]. Work in this project.
1. First ask me for the must-have criteria and how many helpers you may
   start: none, one or two. Start no helper before I answer.
2. With none, do the research and the review yourself. With one, start one
   helper that finds the options and then checks them for weak points. With
   two, start a "Research" helper that finds 3 to 5 options with sources,
   and a "Reviewer" helper that checks them for weak points and
   counter-arguments. Start helpers in this project and let them delete
   themselves after one day.
3. Have the helpers message you their results. Then write me a one-page
   decision: the options, a table with cost, fit and sources, your
   recommendation and the open risks.
4. Do not contact anyone outside this team, buy anything, sign in anywhere
   or publish anything without asking me first.
5. When you are done, delete the helpers and tell me.
```

The lead asks you first — for your criteria and how many helpers it may start. That limits how
many helpers may start; actual usage still depends on their work. Every helper is another agent
on your AI account.

### How far it can go

**Show how far it can go** in the guide draws a larger team. It is an illustration, not a
promise:

![An illustration marked "example, not a promise": a Lead who sets goals and reports to you, with four team leads below — a Development lead who plans the work (with a Coder and a Tester), a Marketing lead who plans campaigns (with a Writer), a Sales lead who prepares offers (with a Researcher) and a Support lead who answers questions (with a Helper). Caption: "Grow a team step by step and check the results and costs along the way."](/img/start/team-large.png)

A team like this is many agents working at once, each on your AI account. Grow a team step by
step: add one helper, check its results and the cost under [Usage and cost](/usage), then decide
on the next.

Sessions in a project are not shared with other people automatically. Sharing a project with
colleagues is part of the Enterprise edition — see [Sharing](/sharing).

## In short

- Pick one outcome, sign in with one account, start one task.
- Write into the task when the agent should ask you ("ask me before…"), review its work, and use
  tool approvals for actions you want to check first. Its questions wait for you in the Inbox.
- Everything runs on your AI account: demos clean up after two hours, schedules and teams cost
  with every run — check [Usage and cost](/usage) early.
