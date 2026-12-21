---
aside: false
---

# First steps at a glance

The getting-started guide in the app, as one picture story: follow the line from choosing a goal
to a team of agents. Click or tap a screenshot to enlarge it; Escape closes it again. Every step
is explained in full in [Your first agent, step by step](/first-agent), and
[First steps in the app](/first-steps) is the reference for the guide itself.

**Edition:** Community. Sharing a project with colleagues and Slack are Enterprise. **Who:** every
user, once your instance is set up. **Screenshots:** Open AgentHub 1.36.0.

<Walkthrough>

<WalkthroughStep
  id="choose-a-goal"
  title="Choose what you want to get done"
  src="/img/walkthrough/choose-a-goal.png"
  src-dark="/img/walkthrough/choose-a-goal-dark.png"
  width="954"
  height="588"
  alt="The first screen of the getting-started guide, “What would you like to get done first?”, with three cards: Set up a personal work assistant (marked Suggested), Build or improve something, and Get a recurring browser task done. Below them, “Or start from a ready-made task” with the first two task cards, Office and Sales."
>

For users without sessions of their own, the guide opens on Home; you can reopen it any time from
**Getting started** in the sidebar. Pick one of three goals — the work assistant is suggested,
because it needs neither code nor the built-in browser. Words with a dotted underline, such as
*agent*, show a one-sentence explanation.

</WalkthroughStep>

<WalkthroughStep
  id="connect-your-ai-account"
  title="Connect your AI account"
  src="/img/walkthrough/connect-your-ai-account.png"
  src-dark="/img/walkthrough/connect-your-ai-account-dark.png"
  width="964"
  height="378"
  alt="The screen “Connect your AI account” with two cards, Claude (marked API key stored) and Codex (OpenAI) (marked Not yet). Each explains signing in with a plan or adding an API key, and shows what you will see in the session. Above the cards: “A ChatGPT plan signs in the Codex agent — it is not the ChatGPT app.”"
>

Agents run on your Open AgentHub server with **your own** AI account. Choose one: a Claude plan
(Pro, Max or Team), a ChatGPT plan (Plus, Pro or Team) for the Codex agent — it is not the
ChatGPT app — or an API key, paid per use. You sign in when your first session opens.

</WalkthroughStep>

<WalkthroughStep
  id="try-a-demo"
  title="Try a demo — and see what it costs first"
  src="/img/walkthrough/demo-confirm.png"
  width="824"
  height="418"
  alt="The demo confirmation: “The demo uses your AI account. You sign in to your plan when it opens; it then counts against your plan’s usage limits. It deletes itself two hours after its last activity.” Below it a choice between Claude and Codex (OpenAI), the checkbox “Let the demo act without asking”, and the buttons Start demo and Cancel."
>

The work-assistant path offers a short demo; the browser demo is available only if the
integrated browser is enabled. Before it starts, you confirm which account it runs on and how it
is billed — against your plan's usage limits, or per use with an API key — and whether Open
AgentHub auto-approves the demo's tool-approval requests, preset to your instance's default.
Each demo deletes itself two hours after its last activity.

</WalkthroughStep>

<WalkthroughStep
  id="needs-you"
  title="Answer the agent under Needs you"
  src="/img/walkthrough/needs-you.png"
  width="1192"
  height="530"
  alt="Home with the Needs you panel: a decision card from Demo · Assistant asks “Which of these do you want first?” with three answers — A short research summary, A draft e-mail, A weekly to-do list — and a field to type your own answer. A bar at the top says the demo agent is starting and offers Back to the guide."
>

The demo assistant asks you one question. It appears under [Needs you](/needs-you) on Home: click
an answer or type your own, and the agent carries on.

</WalkthroughStep>

<WalkthroughStep
  id="first-real-task"
  title="Give an agent its first real task"
  src="/img/walkthrough/first-task.png"
  src-dark="/img/walkthrough/first-task-dark.png"
  width="984"
  height="368"
  alt="The screen “Your first real task”: the work assistant’s task in a text box, the buttons Edit this task, Continue without starting and Copy, and below it one row of a result table — option, cost, fit and source — marked example."
>

Every path ends with one task. **Edit this task** opens New session with the text filled in:
replace the parts in [brackets] and start it. The example row below shows the kind of result
you ask for.

</WalkthroughStep>

<WalkthroughStep
  id="ready-made-task"
  title="Or start from a ready-made task"
  src="/img/walkthrough/ready-made-task.png"
  width="954"
  height="750"
  alt="“Or start from a ready-made task” with four cards: Office, Sales, Research and Personal. On the Personal card, Keep an eye on a price, “Run on weekdays at 8:00 your time” is ticked; the note below says it runs on weekdays at 8:00 your time (9:00 after the clocks change), Mon–Fri at 07:00 UTC, and that scheduled runs work unattended."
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
  width="994"
  height="568"
  alt="The screen “Make it regular”: a weekday-morning summary task in a text box, the cost note, the schedule note “Runs on weekdays at 8:00 your time (9:00 after the clocks change). In UTC: Mon–Fri at 07:00 UTC”, the button Give an agent a scheduled task, and a box “Where to find my answer tomorrow” with the button Open Home."
>

A scheduled task is set to run unattended; open its session from Home, by the task's title, to
check the result. The guide's weekday option converts 8:00 your time once to a fixed UTC
schedule; its preview uses your browser's time zone, so your local run time may change when the
clocks change (for example 9:00 instead of 8:00). Whether Open AgentHub's tool-approval requests
are approved automatically follows [Auto approve](/auto-approve); the agent's own checks and MCP
restrictions still apply, and task instructions are not a technical restriction — so start with
one manual run and check [Usage and cost](/usage).

</WalkthroughStep>

<WalkthroughStep
  id="answer-from-anywhere"
  title="Answer from anywhere"
  src="/img/walkthrough/answer-from-anywhere.png"
  src-dark="/img/walkthrough/answer-from-anywhere-dark.png"
  width="944"
  height="178"
  alt="The screen “Answer from anywhere”: when an agent needs a decision, it asks you under Needs you on Home, and you can also answer from your phone. The button Open Needs you and the note that chat apps such as Telegram or Slack are not set up on this instance."
>

When an agent sends a decision request to Open AgentHub, it appears under Needs you — open your
Open AgentHub address in your phone's browser to answer on the go. [Telegram and Signal](/chat) or [Slack](/slack)
(Enterprise) work too if your administrator has enabled them; the guide tells you whether they
are set up.

</WalkthroughStep>

<WalkthroughStep
  id="team-of-agents"
  title="Later: a team of agents"
  src="/img/walkthrough/team.png"
  src-dark="/img/walkthrough/team-dark.png"
  width="944"
  height="528"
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
- [Needs you](/needs-you) and [Usage and cost](/usage) — where questions wait and what your
  agents cost.
