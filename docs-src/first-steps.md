# First steps: the getting-started guide

The first time you sign in, Open AgentHub opens a short guide. It asks what you want to get done,
helps you connect your AI account, and ends with one real task you can copy and give to an agent.
You don't need to be a developer. For a walk-through with screenshots, see
[Your first agent, step by step](/first-agent).

**Edition:** Community. Sharing a project with colleagues is Enterprise. **Who:** every user; no
step needs an administrator.

## When it appears

- **Automatically** the first time you open Home, if you don't have any sessions of your own yet.
  If you already work with Open AgentHub, it stays out of your way.
- **Any time later** from the sidebar (**Getting started**, or **?** when the sidebar is
  collapsed), from **Settings → Interface → Show the getting-started guide**, or at
  `/getting-started` on your Open AgentHub address.

You can skip it on every screen (**Skip guide**; on the first screen also the Escape key) and go
back one step at a time.
Your progress is saved with your account, so your phone and your computer show the same state.

## Choose what you want to get done

| Path | What you get |
|---|---|
| **Build or improve something** | For people who already have code: an agent works on your app and shows you what it changed. |
| **Get a recurring browser task done** | An agent uses a real browser for research or data collection — once, or on a schedule. |
| **Set up a personal work assistant** | Research, drafts and follow-ups. It keeps working when your laptop is closed. |

Not sure? Start with the work assistant.

## Connect your AI account

Agents are AI tools such as Claude Code and Codex. They run on your Open AgentHub server and use
**your own** account at the AI provider. Choose one account; you sign in when your first session
opens. The guide shows whether you are already signed in.

- **With a plan** (Claude Pro, Max or Team; ChatGPT Plus, Pro or Team): your first session shows a
  **Sign in** card. For Claude, open the sign-in page, sign in and paste the code you get. For
  Codex, open the link and enter the one-time code. A ChatGPT plan signs in the Codex agent — it is
  not the ChatGPT app. See [Provider login](/provider-login).
- **With an API key** (pay per use): add it under **Settings → Credentials**.

Only the agents your administrator allows are shown.

## Try a demo

The browser and assistant paths offer a short demo:

- **Demo · Browser** opens example.com in the agent's own browser and describes it. You can watch
  and click into the browser in the Browser pane. See [Integrated browser](/browser). If your
  administrator has not switched the built-in browser on, the guide explains the demo instead of
  offering it.
- **Demo · Assistant** introduces itself and asks you one question. The question appears under
  [Needs you](/needs-you) on Home. Once you have answered it, the guide says so and continues.

Before a demo starts you confirm it, because it uses your AI account. The confirmation shows:

- **which account** it runs on — each stored plan login and API key of the agents your
  administrator allows. With nothing stored yet, you pick Claude or Codex and sign in when the demo
  opens;
- **how it is billed** — against your plan's usage limits, or per use on an API key;
- **Let the demo act without asking** — preset to your instance's default for new sessions
  ([Auto approve](/auto-approve)). Off means the agent asks you before each step.

Demos are normal sessions: your administrator's limits apply. A bar over the demo session tells you
what it is doing (starting, opening its browser, waiting for your answer) and takes you **Back to
the guide**. Each demo deletes itself two hours after its last activity, and the last screen of the
guide has **Remove demo sessions**.

## Your first real task

Every path ends with one task. **Edit this task** opens the New session form with it filled in:
replace the parts in [brackets] and start it. **Cancel** there takes you back to the guide, and
**Continue without starting** skips it. A path you started a task from shows **Done** on the first
screen; one you only looked at shows **Viewed**. The work assistant's task, for
example:

```text
Compare [3 concrete options] for [my goal]. First ask me about missing must-have criteria.
Deliver a table with cost, fit and sources and a reasoned recommendation. Get my decision
before you contact anyone, buy or publish anything.
```

The browser path also explains what agents can do there (read and compare pages, fill in forms,
collect data into a file, hand over to you for a login), the assistant path how to answer from your
phone ([Telegram and Signal](/chat), [Slack](/slack) if your administrator enabled them). Both have
a **Make it regular** step: **Give an agent a scheduled task** opens New session in Scheduled mode
with a weekly version of the task. Every run uses your AI account, so start weekly and check
[Usage and cost](/usage) after the first runs.

## Later: a team of agents

Start with one agent. When you want more, a [project](/projects) bundles related sessions, and its
agents can work together as a team: they send each other messages and ask you under Needs you.

The guide shows an example team for one purpose — preparing a well-reasoned product decision: a
**lead** who writes a one-page decision, a **research** agent that finds sources and options, and a
**reviewer** that checks the counter-arguments. These are example roles. **Copy the lead's
instructions**, replace [question], and paste them into a new session inside a project. The lead
first asks you for the criteria and how many helpers it may start — none (it works alone), one
(research and review in one) or two — lets the helpers delete themselves, and does not contact
anyone, buy, sign in or publish without asking you. The full text is under **Show the full
instructions**.

**Show how far it can go** draws a larger example — a lead with team leads for development,
marketing, sales and support, each with workers. It is an illustration, not a promise: every agent
uses your AI account, so grow a team step by step and check results and costs along the way.

Sessions in a project are not shared with other people automatically. Sharing a project with
colleagues is part of the Enterprise edition — see [Sharing](/sharing).
