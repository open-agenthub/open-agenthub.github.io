---
aside: false
---

# First steps at a glance

The getting-started guide in the app, as one picture story: follow the line from choosing a goal
to a team of agents. Click or tap a screenshot to enlarge it; Escape closes it again. Every step
is explained in full in [Your first agent, step by step](/first-agent), and
[First steps in the app](/first-steps) is the reference for the guide itself.

**Edition:** Community. Sharing a project with colleagues and Slack are Enterprise. **Who:** every
user, once your instance is set up. **Screenshots:** Open AgentHub 1.40.0.

<Walkthrough>

<WalkthroughStep
  id="choose-a-goal"
  title="Choose what you want to get done"
  src="/img/walkthrough/choose-a-goal.png"
  src-dark="/img/walkthrough/choose-a-goal-dark.png"
  width="948"
  height="231"
  alt="The first screen, “What would you like to get done first?”, with three cards: Set up a personal work assistant (suggested), Build or improve something, and Get a recurring browser task done."
>

For users without sessions of their own, the guide opens in place of the Inbox; you can reopen it any time from
**Getting started** in the sidebar. Pick one of three goals — the work assistant is suggested,
because it needs neither code nor the built-in browser. Words with a dotted underline, such as
*agent*, show a one-sentence explanation.

</WalkthroughStep>

<WalkthroughStep
  id="connect-your-ai-account"
  title="Connect your AI account"
  src="/img/walkthrough/connect-your-ai-account.png"
  src-dark="/img/walkthrough/connect-your-ai-account-dark.png"
  width="948"
  height="415"
  alt="The screen “Connect your AI account” with a card for Claude, marked API key stored, and one for Codex, marked Not yet. Each explains the sign-in with a plan and with an API key."
>

Agents run on your Open AgentHub server with **your own** AI account. Choose one: a Claude plan
(Pro, Max or Team), a ChatGPT plan (Plus, Pro or Team) for the Codex agent — it is not the
ChatGPT app — or an API key, paid per use. You sign in when your first session opens. A model server in
your own network works too: see [Your own model server](/sessions#own-endpoint).

</WalkthroughStep>

<WalkthroughStep
  id="try-a-demo"
  title="Try a demo — and see what it costs first"
  src="/img/walkthrough/demo-confirm.png"
  src-dark="/img/walkthrough/demo-confirm-dark.png"
  width="948"
  height="366"
  alt="The confirmation before a demo starts: it uses your AI account, is billed per use to your API key and deletes itself two hours after its last activity. Below, the choice Let the demo act without asking and the buttons Start demo and Cancel."
>

The work-assistant path offers a short demo; the browser demo is available only if the
integrated browser is enabled. Before it starts, you confirm which account it runs on and how it
is billed — against your plan's usage limits, or per use with an API key — and whether Open
AgentHub auto-approves the demo's tool-approval requests, preset to your instance's default.
Each demo deletes itself two hours after its last activity.

</WalkthroughStep>

<WalkthroughStep
  id="needs-you"
  title="Answer the agent in your Inbox"
  src="/img/walkthrough/needs-you.png"
  src-dark="/img/walkthrough/needs-you-dark.png"
  width="904"
  height="333"
  alt="The Inbox with the headline “One agent needs an answer” and a card from Demo · Assistant: “Which of these do you want first?” with three answers — A short research summary, A draft e-mail, A weekly to-do list — and a field to answer in your own words."
>

The demo assistant asks you one question. It appears in your [Inbox](/needs-you): click
an answer or type your own, and the agent carries on.

</WalkthroughStep>

<WalkthroughStep
  id="first-real-task"
  title="Give an agent its first real task"
  src="/img/walkthrough/first-task.png"
  src-dark="/img/walkthrough/first-task-dark.png"
  width="948"
  height="396"
  alt="The screen “Your first real task”: the work assistant’s task in a text box, the buttons Edit this task, Continue without starting and Copy, and below it one row of a result table — option, cost, fit and source — marked example."
>

Every path ends with one task. **Edit this task** opens New task with the text filled in:
replace the parts in [brackets] and start it. The example row below shows the kind of result
you ask for.

</WalkthroughStep>

<WalkthroughStep
  id="ready-made-task"
  title="Or start from a ready-made task"
  src="/img/walkthrough/ready-made-task.png"
  src-dark="/img/walkthrough/ready-made-task-dark.png"
  width="948"
  height="675"
  alt="“Or start from a ready-made task” with four cards: Office, Sales, Research and Personal. On the Personal card, Keep an eye on a price, “Run on weekdays at 8:00 your time” is ticked; the note below says that scheduled runs work unattended and that auto approve is on by default here."
>

The first screen also offers four tasks by job: a morning briefing (office), possible customers
with sources (sales), a question answered with sources (research) and a price to keep an eye on
(personal). Each run uses your AI account and counts against your plan's limits or incurs API
usage charges.

</WalkthroughStep>

<WalkthroughStep
  id="make-it-regular"
  title="Make it regular"
  src="/img/walkthrough/make-it-regular.png"
  src-dark="/img/walkthrough/make-it-regular-dark.png"
  width="948"
  height="538"
  alt="The screen “Make it regular”: a weekday-morning summary task in a text box, the cost note, “Runs on weekdays at 8:00 your time”, the button Give an agent a scheduled task, and a box “Where to find my answer tomorrow” with the button Open Routines."
>

A scheduled task is set to run unattended; open it under **Routines**, by the task's title, to
check the result. The guide now keeps weekday tasks at 8:00 in your browser’s time zone.
You can [change the zone](/sessions#scheduled-sessions)
in New task or Edit session. Whether Open AgentHub's tool-approval requests
are approved automatically follows [Auto approve](/auto-approve); the agent's own checks and MCP
restrictions still apply, and task instructions are not a technical restriction — so start with
one manual run and check [Usage and cost](/usage).

</WalkthroughStep>

<WalkthroughStep
  id="answer-from-anywhere"
  title="Answer from anywhere"
  src="/img/walkthrough/answer-from-anywhere.png"
  src-dark="/img/walkthrough/answer-from-anywhere-dark.png"
  width="948"
  height="179"
  alt="The screen “Answer from anywhere”: when an agent needs a decision, it asks you in your Inbox, and you can also answer from your phone. The button Open Inbox and the note that chat apps such as Telegram or Slack are not set up here."
>

When an agent sends a decision request to Open AgentHub, it appears in your Inbox — open your
Open AgentHub address in your phone's browser to answer on the go. [Telegram and Signal](/chat) or [Slack](/slack)
(Enterprise) work too if your administrator has enabled them; the guide tells you whether they
are set up.

</WalkthroughStep>

<WalkthroughStep
  id="team-of-agents"
  title="Later: a team of agents"
  src="/img/walkthrough/team.png"
  src-dark="/img/walkthrough/team-dark.png"
  width="948"
  height="571"
  alt="The screen “Later: a team of agents”: an example org chart, marked example roles, for preparing a well-reasoned product decision — a Lead who writes a one-page decision, with Research and Reviewer below. Under it the button Copy the lead’s instructions, and the note that sharing a project with colleagues is part of the Enterprise edition."
>

Start with one agent. When you want more, a [project](/projects) groups related sessions — it
does not automatically [share](/sharing) them with other people — and its agents can work together as a team,
like the guide's example of a lead with a research and a review helper. Helpers need permission
to start sessions and available capacity, and you can choose none; every helper is another agent
on your AI account, so grow step by step and check [Usage and cost](/usage).

</WalkthroughStep>

</Walkthrough>

## Next

- [Your first agent, step by step](/first-agent) — the same journey in full, with every task text.
- [First steps in the app](/first-steps) — when the guide opens, ready-made tasks, schedules and
  demos in detail.
- [The Inbox](/needs-you) and [Usage and cost](/usage) — where questions wait and what your
  agents cost.
