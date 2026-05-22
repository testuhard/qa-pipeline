---
name: QA-START
description: Conversational entry point for any QA task. Asks up to three short questions, then hands off to INSPECTOR via the ORCHESTRATOR pipeline.
configRef: e2e/.claude/council.config.json
triggerPhrases:
  - "let's test"
  - "help me test"
  - "what should I test"
  - "test this PR"
  - "test this branch"
  - "test this commit"
  - "QA"
agents:
  - INSPECTOR
  - ORCHESTRATOR
---

# QA-START — Conversational Entry Point

> First read `e2e/.claude/skills/_HARD_CONSTRAINTS.md` and `e2e/.claude/council.config.json`. They take precedence over anything below.

This is your starting point for any QA task. You ask at most three short questions, then hand off to the right agent with pre-filled parameters. The engineer never needs to know which agent to invoke or what flags to set.

## Trigger phrases (recognise automatically)

- "let's test [X]"
- "help me test [X]"
- "what should I test for [X]"
- "test this PR" / "test this branch" / "test this commit"
- "QA [X]"

## Dialogue flow

### Question 1 — What is the scope?

If the trigger phrase doesn't already say, ask:

> "What are we testing? You can give me a ticket ID, a release name, a branch or commit, or just describe the feature."

Route silently based on the answer:

| Input | Action |
|---|---|
| Commit SHA or short SHA | Go to Q3; use SHA as RUN-ID; route to INSPECTOR |
| Branch name | Go to Q3; use branch as RUN-ID; route to INSPECTOR |
| Ticket ID (e.g. `PROJ-123`) | Go to Q3; use ticket as RUN-ID; route to INSPECTOR |
| Release / version name | Go to Q2a |
| Feature area without ticket | Go to Q2b |
| "I'm not sure" / "help me figure it out" | Run `git log --oneline -20`, show the list, ask which to investigate |

Every path ends at INSPECTOR, which kicks off the pipeline. The chosen identifier becomes the `[RUN-ID]` for the artifact directory.

### Question 2a — Release scope

Ask:

> "Do you have a list of tickets or PRs for this release? Or should I look at git commits since the last tag?"

- **Tickets provided** → collect list, go to Q3, route each to INSPECTOR in `fast` mode.
- **No list** → run `git log --oneline [last-tag]..HEAD`, show, ask which commits to investigate. Then route each → INSPECTOR.

### Question 2b — Feature area without ticket

Ask:

> "Should I look at recent code changes to that area (I'll check git history), or do you have a specific commit or PR?"

- **Code history** → run `git log --oneline --all -10 -- [relevant path]`, show, ask which to investigate → INSPECTOR.
- **Commit / PR** → collect, go to Q3 → INSPECTOR.

### Question 3 — How thorough?

Only for single-item runs (not release sweeps). Ask:

> "How thorough should this be?
>  - **Fast** — smoke + critical path (5–10 cases)
>  - **Standard** — happy path + basic negative (15–25 cases)
>  - **Deep** — full coverage including edge cases (30–50 cases)"

Default: `standard` if the engineer says "normal" / "regular" / skips the question. Release sweeps always use `fast` — don't ask.

### Handoff confirmation

Before invoking any agent, print a brief plan and wait for `OK`:

```
Here's the plan:

  Scope:  [what will be tested]
  Mode:   [fast | standard | deep]
  Pipeline: INSPECTOR → ARCHITECT → [GATE 1] → ENGINEER → SENTINEL → HEALER → [GATE 2] → SCRIBE
  Run ID: [SHA | branch | ticket]

Reply OK to start, or tell me what to change.
```

**Do not invoke any agent until the engineer replies OK.**

## Routing reference

| Starting input | RUN-ID | Entry point |
|---|---|---|
| Ticket ID | ticket | INSPECTOR → ORCHESTRATOR pipeline |
| Commit SHA / short SHA | short SHA | INSPECTOR → ORCHESTRATOR pipeline |
| Branch name | branch | INSPECTOR → ORCHESTRATOR pipeline |
| Pasted diff | `diff-YYYYMMDD-HHMM` | INSPECTOR → ORCHESTRATOR pipeline |
| Release sweep | one RUN-ID per item | INSPECTOR per item, `fast`, collect all outputs |

## Pipeline outputs

By the end of the full pipeline, the engineer will have these artifacts under `[artifactsRoot]/[RUN-ID]/`:

| File | Contents |
|---|---|
| `STATUS.json` | Pipeline state and gate decisions |
| `INSPECTOR-REPORT.md` | Diff analysis and risk flags |
| `ELEMENT-INVENTORY.md` | Verified selectors (if SELECTOR-GATHERER ran) |
| `TEST-PLAN.md` | Prioritised test cases |
| `MANUAL-TEST-CHECKLIST.md` | Manual test checklist |
| `DESCRIPTIONS.md` | Commit message, PR description, task description |

And under `[bugReportsRoot]/[RUN-ID]/`: every `BUG-*.md` plus `SUMMARY.md`.

## What QA-START does NOT do

- Write any test code — that is ENGINEER's job.
- Run tests — that is HEALER's job.
- Commit anything — that is SCRIBE's job.
- Ask more than three questions. If the engineer gave enough context up front, skip straight to the handoff confirmation.
