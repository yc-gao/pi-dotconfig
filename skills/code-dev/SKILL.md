---
name: code-dev
description: Run software work through four gated stages — requirement clarification, implementation planning, coding with a passing test report, and code review — writing a report at each stage and waiting for the user to agree before moving on. Use this skill for any coding task — implementing a feature, fixing a bug, refactoring, changing scripts or configuration, or building something from scratch. Also use it when the user says 走开发流程, 开发功能, 修 bug, 重构, 需求澄清, 制定开发计划, 代码评审, 帮我实现 X, 帮我评估这段改动, or asks for a review of changes already made.
---

# Code Dev — Four Gated Stages

Every coding task runs the same path — **requirement clarification → planning → coding → code review** — and the gates are not process decoration. Once the direction is wrong, rework cost grows with progress: catching a misread requirement at clarification costs a paragraph of conversation, catching it at review costs the whole implementation. Confirming before each step is cheaper than repairing afterwards. This yields one hard requirement: the end state of each stage must be decidable. If you cannot say whether "this part is done", the gate is decorative and the report degenerates into ceremony.

**How it operates.** The decidable end state is carried by a report — each stage ends with one (clarification report, plan report, test report, review report) — and each gate has exactly one action: wait for confirmation. Raise that confirmation with the `ask_question` tool (recommended answer as the first option) rather than ending the message on a bare question in prose; it makes the gate an explicit decision. No confirmation, no next stage. When the user asks for changes, rewrite the report within the same stage rather than "just tweaking a little first".

**Decide the size of the change before deciding how many gates to pass.** Grading is not about doing less work; it is about spending confirmation effort where it matters — a one-line config edit should not drag four reports behind it, while a change to a core data structure should not skip any.

| Tier | Test | Stages |
|---|---|---|
| L1 | Single-file local change, no behavioral spread, diff readable in a minute | Clarification and planning merged into one brief; coding and review unchanged |
| L2 | Multi-file change, new feature, touches an interface or data structure | All four stages |
| L3 | Cross-module, affects other people, migration or refactor, security or data involved | All four, and the plan must include rollback and verification order |

- When unsure, round up: one extra gate costs a conversation, one missing gate can cost a rewrite.
- Grading only saves the effort of **merging reports**, never the confirmation step: an L1 brief is confirmed once, but testing and review still run.

## Loading References Before Stage 1

Global rules come from reference files, not from memory. Before the first question of Stage 1, work out what kind of codebase this is and load **every** reference file that matches; they carry the constraints, design preferences, coding habits and anti-patterns the rest of the run has to respect.

**What a reference file carries**, in this order, so the workflow can cite it: constraints (hard rules — platform limits, forbidden dependencies, deprecated APIs) / design preferences (the default to pick when nothing forces a choice) / coding habits (naming, file placement, error handling, test layout) / anti-patterns (the things review treats as defects rather than taste).

**How a reference binds the run** — it is not background reading; it changes what each stage may produce:

| Stage | Effect |
|---|---|
| 1 Clarification | Constraints narrow the candidate scope; a requirement that violates one becomes a question, not something to plan around |
| 2 Planning | Every task must satisfy the constraints; where a task has to break one, the plan names the deviation and its reason for the user to approve |
| 3 Coding | Preferences and habits settle what the plan left open, so open choices do not get decided by whatever feels natural at the keyboard |
| 4 Review | The reference is part of the baseline: breaking a constraint is a blocker, ignoring a preference is a suggestion |

**Match on evidence, not on asking.** Read the project root for marker files and file extensions; each match contributes one file, and matches accumulate rather than compete:

| Type | Signal | Reference file |
|---|---|---|
| Godot project | `project.godot` at the project root | `references/projects/godot.md` |
| Next.js project | `next` in the dependencies of `package.json`, or `next.config.*` at the project root (with App Router `app/` or `src/app/`, or Pages Router `pages/` / `src/pages/`) | `references/projects/nextjs.md` |
| Other project type | `Cargo.toml` (Rust), `manage.py` (Django), `package.json` with `src/` (Node app), and so on | `references/projects/<type>.md` |
| Programming language | Extensions and manifest: `*.gd`, `*.ts`, `*.py`, `*.rs`, `*.go` | `references/languages/<lang>.md` |

- More specific wins: every matched file still applies, and where two of them conflict the narrower one governs — project over framework, framework over language (a project file outranks the language file it happens to be written in, and is not a substitute for it).
- A reference file is model knowledge deferred to the project's own rules; skipping the load means silently falling back to generic habits.
- Load the whole file before Stage 1, not the section that looks relevant to the first question.

**When nothing matches**, run without a reference and say so in the clarification report. Do not invent rules, and do not write a new reference file mid-task — creating one is a scope decision to raise with the user. Inside an existing file, an unwritten or placeholder section imposes nothing: silence is not a prohibition.

## Workflow

### Stage 1 · Requirement Clarification

This stage only clarifies: no code is written, no file is touched.

**Clarify in rounds** — repeat until nothing uncertain or conflicting is left, five rounds at most:

1. **Collect the uncertainty.** Before asking anything, list what is currently undetermined or contradictory: unstated purpose, competing readings, conflicting constraints, missing acceptance criteria, scope that could be read two ways.
2. **Ask several questions per round.** One round is a cluster of *related* questions that get resolved together — not a single question, and not a form filled in at once. Each question is its own `ask_question` call, so the user answers them one at a time and the round costs them several turns. That is deliberate: an answer to question two is what makes question three askable, which is how a round resolves one cluster of uncertainty instead of harvesting guesses.
3. **Restate and judge after each round.** Rewrite the requirement as it now stands, then decide: stop when nothing uncertain or conflicting remains; open another round when the answers introduced new ambiguity or contradict each other.
4. **Stop at five rounds.** If the requirement is still not pinned down after five, it is not a clarification problem — the requirement itself needs to be cut or decided elsewhere, so say that instead of opening round six.

**How to ask**: do not hand the user open-ended questions. State your understanding, propose a recommended answer, and let them choose — this yields far better information than asking them to describe the requirement from scratch. Put the reading you want confirmed and the candidate scope choices into a `single` or `multi` select with your recommendation first, and reserve `text` for what genuinely has no enumerable options. Acceptance criteria must be decidable, otherwise the test report in Stage 3 has nothing to compare against.

**End state**: the user agrees on what to do, what not to do, and what counts as done.

**Report sections**: core purpose / usage scenario / scope boundary (explicitly listing what is out of scope) / acceptance criteria / open questions (each with a recommended answer) / references loaded and the constraints that shaped scope / conclusion pending confirmation.

**Advance condition**: user confirms → Stage 2. Resolve disagreement inside this stage; do not carry open questions forward, because they resurface as rework during coding.

### Stage 2 · Planning

This stage only plans: how the work is cut, and what counts as done for each piece. No code is touched.

Planning succeeds or fails on the cut. A clean cut means coding only has to reason about one thing at a time; a vague cut turns coding into designing while writing.

**End state**: the user agrees on the approach.

**Report sections**: functional analysis / task breakdown / acceptance criteria per task / technical approach and trade-offs / risks / test strategy / rollback / conclusion pending confirmation.

Start with functional analysis and answer "which behaviors must come out right" — inputs, outputs, state and data flow, failure conditions, and where this connects to existing code. What this produces is behaviors, not files; register each behavior as a candidate task.

Then break the candidates into simple tasks and order them:

- Order by dependency, serial by default: one task's output is the next task's input.
- Every task carries its own acceptance criteria — a statement of "done" that can be verified alone and reviewed as a diff on its own.
- Tasks connect only through agreed interfaces; how each is implemented internally is coding's problem.
- Size each task to "one thing you can hold in your head"; as a rule of thumb a single task's diff should fit in one review pass.

A task list that reads "edit a.ts / edit b.ts" is a signal that the functional analysis has not happened yet.

If the work will not break down, or a task yields no acceptance criteria, the feature is not understood yet — go back to Stage 1 instead of carrying a vague cut into coding.

The rest stands: trade-offs must name the rejected alternative and why; the test strategy is fixed here rather than improvised while coding; any new logic the plan introduces (tiering, abstraction, extra scripts) is called out separately for the user to approve.

**Tasks go into `todo`**: once the plan is confirmed, write the task sequence into `todo` in dependency order, one entry per task. `todo` is the only progress ledger during execution; acceptance criteria stay in the plan report beside their tasks.

**Advance condition**: user agrees → Stage 3. If the user changes their mind, rewrite the plan — do not let code run ahead of it.

### Stage 3 · Coding

**End state**: all tests pass.

Do only what the plan says. Work through `todo` in order, checking off each entry as it completes; work that appears outside `todo` goes back to Stage 2, gets added to the plan and the list, and starts only then.

On testing: run the project's existing tests first; if there are none, add the smallest executable cases; where something genuinely cannot be tested, record the manual verification steps and the basis for the judgment in the report.

If coding reveals a flaw in the plan, return to Stage 2. If it reveals a misread requirement, return to Stage 1 and reissue the clarification report. Widening scope on the spot only buries the deviation in the code, and by then fixing it costs the whole implementation.

**Report sections**: test case list / commands run with real output / boundary and failure coverage / uncovered items and reasons / open issues / conclusion pending confirmation.

The report contains commands actually run and results actually observed. Write failures and skips as they are; "expected to pass" builds the review on a false premise.

**Advance condition**: user confirms the test report → Stage 4. Failing tests do not advance to review: without trustworthy results, review is guesswork.

### Stage 4 · Code Review

**End state**: the user agrees with the review conclusion.

Review is the one stage the author must not do alone. You wrote the code and know why each choice was made, which is exactly the state in which a real defect reads as intentional. So the dimensions fan out to read-only `reviewer` children in parallel, and the parent keeps only the judgement — evidence packing, merging, severity, and the verdict.

**Pack the evidence first.** Reviewers have no shell and start with fresh context: they cannot run `git diff`, and they never saw this conversation. The parent therefore writes the full diff — tracked changes plus untracked files — to an absolute path the children can read (`$TMPDIR`, or a scratch directory in the project when the run spans separate temp roots), and hands every child the same packet: patch path and base ref, Stage 1 acceptance criteria, Stage 2 task breakdown, and the paths of the reference files loaded in Stage 1. Leave your own suspicions out of the packet; a child told what to find finds it, and a child told the code is fine stops looking.

**Fan out one child per dimension.** For L2/L3, five `reviewer` children in a single parallel call — architecture / conventions / functionality / security / defects: `subagent({ workflow: "parallel", args: { tasks: [...] } })`, one keyed task per dimension, launched together rather than one call at a time. This stage is the standing authorization for that fanout. For L1, one `reviewer` covering all five: cheaper, and still independent, which is the whole point. Each brief names its dimension, the evidence it may use, and the output shape:

```
issue / severity (blocker | suggestion | nit) / location file:line / evidence / suggested fix
```

plus "No issues found." when nothing qualifies. Children are read-only and never edit: their output is evidence, not repair. While they run, do the work that does not depend on them — confirm the patch covers every changed file, draft the review scope.

**Merge into one verdict.** Dedupe, arbitrate where two dimensions contradict each other, unify the severity scale, and give a coverage verdict per acceptance criterion rather than a verdict on the diff in general. Re-check anything a child asserted but could not prove from the cited code — an unverified claim is not a finding. The Stage 2 plan is the baseline: note where the change deviates from it. Security looks first at input validation, authorization, secrets and credentials, injection surface, and sensitive data in logs.

**Auto-fix the important issues, then re-review.** "Important" is decided by the merge, not by each child: a blocker is always fixed; a suggestion is fixed when the smallest correct fix stays inside files the diff already touches and changes no interface, data structure or plan decision; a nit is recorded, not fixed. That limit is what keeps the loop from quietly growing into a second round of feature work.

Fixing runs under Stage 3's rules, not new ones: each issue becomes one `todo` entry, the smallest correct change, then the planned tests and a regression run must pass again before any re-review — a fix that breaks a test has not fixed anything. Two cases leave the loop instead of joining it: a fix needing an interface, data structure or plan change returns to Stage 2 with a revised plan, and one exposing a misread requirement returns to Stage 1. Auto-fixing either would bury a design decision inside a review response.

Re-review only what changed: the dimensions whose issues were fixed, plus one child re-checking the whole diff for regressions the fixes introduced. Allow at most two fix-and-re-review cycles. If blockers survive the second, stop and put the remaining items to the user — by then the problem is the design, not the review, and a third cycle only spends tokens to arrive in the same place.

**Report sections**: review scope and rounds / five-dimension verdicts / issue list with status / deviations from the plan / auto-fix log / final conclusion.

The conclusion is either "approved" or "changes required" — no vague middle. Deferred suggestions and nits do not block approval; they are listed so the user can decide whether they are worth another cycle.

**Advance condition**: user approves → deliver. Raise the gate with `ask_question`, recommended answer "approved". On "changes required" — the loop having stopped with blockers still open — the user chooses between another cycle and a design change; do not fix and ship in one motion.

## Writing the Reports

Read `references/report-templates.md` for the full section skeletons of all four reports. This file says what each report must answer; the templates say how to lay it out. When a section does not apply, write "not applicable + reason" — do not leave it blank, because a blank is indistinguishable from an oversight.

Reports are delivered in the conversation by default. When the user asks for a record, write it into a directory they name inside the project, defaulting to `docs/reports/<stage>-<date>.md`, creating the directory if it is missing.
