---
name: code-dev
description: Run software work through four gated stages — requirement clarification, implementation planning, coding with a passing test report, and code review — writing a report at each stage and waiting for the user to agree before moving on. Use this skill for any coding task — implementing a feature, fixing a bug, refactoring, changing scripts or configuration, or building something from scratch. Also use it when the user says 走开发流程, 开发功能, 修 bug, 重构, 需求澄清, 制定开发计划, 代码评审, 帮我实现 X, 帮我评估这段改动, or asks for a review of changes already made.
---

# Code Dev — Four Gated Stages

Every coding task runs the same path — **requirement clarification → planning → coding → code review** — and it moves on only when you confirm the current stage is done. What the order buys is cheap correction: the earlier a wrong direction is caught, the less work is thrown away, so each stage ends at a point you can judge rather than one that merely feels finished.

## Workflow

**How it operates.** Four stages in a fixed order, each with one job: Stage 1 fixes what to build and what counts as done; Stage 2 cuts it into ordered tasks that each carry their own acceptance criteria; Stage 3 writes only what the plan says and proves it with a passing test run; Stage 4 reviews the diff against the plan and those criteria. Each stage ends with a report — clarification, plan, test, review — so the boundary is a decision rather than a pause, and the run advances only on your confirmation, raised with `ask_question` so the gate is an explicit choice. A report that cannot be judged means the stage is not finished: rewrite it in place instead of pressing on. Before the first question of Stage 1, load the matching reference files (see *Loading References*), then read the project's documentation (see *Project Documentation*).

**Decide the size of the change before deciding how many gates to pass.** Grading is not about doing less work; it is about spending confirmation effort where it matters — a one-line config edit should not drag four reports behind it, while a change to a core data structure should not skip any.

| Tier | Test | Stages |
|---|---|---|
| L1 | Single-file local change, no behavioral spread, diff readable in a minute | Clarification and planning merged into one brief; coding and review unchanged |
| L2 | Multi-file change, new feature, touches an interface or data structure | All four stages |
| L3 | Cross-module, affects other people, migration or refactor, security or data involved | All four, and the plan must include rollback and verification order |

- When unsure, round up: one extra gate costs a conversation, one missing one can cost a rewrite.
- Grading only merges reports, never skips a confirmation: an L1 brief is confirmed once, and testing and review still run.

### Stage 1 · Requirement Clarification

This stage only clarifies: no code is written, no file is touched.

**Clarify in rounds** — repeat until nothing uncertain or conflicting is left, five rounds at most:

1. **Collect the uncertainty.** Before asking anything, list what is undetermined or contradictory: unstated purpose, competing readings, conflicting constraints, missing acceptance criteria, scope that could be read two ways.
2. **Ask a cluster of related questions per round.** One round resolves one cluster together — not a single question, and not a whole form filled in at once. Produce the whole cluster up front: the questions are mutually independent, none requiring another's answer first, so fix all of them before asking instead of discovering the next one mid-round. That is deliberate: the cluster is settled as a set, and each answer is a decision rather than a guess harvested along the way.
3. **Restate and judge after each round.** Rewrite the requirement as it now stands, then decide: stop when nothing uncertain or conflicting remains; open another round when the answers introduced new ambiguity or contradict each other.
4. **Stop at five rounds.** If the requirement is still not pinned down, it is not a clarification problem — the requirement itself needs to be cut or decided elsewhere, so say that instead of opening round six.

**How to ask**: never hand the user a blank open-ended prompt — that pushes the job of designing the requirement back onto them. Instead, for each question, state the reading you currently hold, propose a recommended answer, and let them confirm or correct it.

- **Form comes from enumerability.** Wherever options can be listed, put the reading to confirm and the candidate scope choices into a `single` or `multi` select with your recommendation first. Reserve `text` for what genuinely has no enumerable options.
- **One call per question.** Deliver each question in its own `ask_question` call, sequentially, so the user answers them one at a time and a round costs several turns.

**End state**: the user agrees on what to do, what not to do, and what counts as done. "Counts as done" must be decidable, otherwise the Stage 3 test report has nothing to compare against.

**Report sections**: core purpose / usage scenario / scope boundary (explicitly listing what is out of scope) / acceptance criteria / open questions (each with a recommended answer) / references loaded and the constraints that shaped scope / project documentation read / conclusion pending confirmation.

**Advance condition**: user confirms → Stage 2. Resolve disagreement inside this stage; do not carry open questions forward, because they resurface as rework during coding.

### Stage 2 · Planning

This stage only plans: how the work is cut, and what counts as done for each piece. No code is touched.

Planning succeeds or fails on the cut. A clean cut lets coding reason about one thing at a time; a vague one turns coding into designing while writing.

1. **Analyze function first.** Answer "which behaviors must come out right" — inputs, outputs, state and data flow, failure conditions, and where this connects to existing code. What this produces is behaviors, not files; register each behavior as a candidate task.
2. **Cut the candidates into tasks and order them.**
   - Order by dependency, serial by default: one task's output is the next task's input.
   - Every task carries its own acceptance criteria — a statement of "done" that can be verified alone and reviewed as a diff on its own.
   - Tasks connect only through agreed interfaces; how each is implemented internally is coding's problem.
   - Size each task to "one thing you can hold in your head"; as a rule of thumb a single task's diff should fit one review pass.
3. **Check the cut before leaving.** A task list that reads "edit a.ts / edit b.ts" is a signal that the functional analysis has not happened yet. If the work will not break down, or a task yields no acceptance criteria, the feature is not understood — go back to Stage 1 rather than carrying a vague cut into coding.
4. **Settle the plan's own decisions.** Trade-offs name the rejected alternative and why; the test strategy is decided now rather than improvised while coding; any new logic the plan introduces (tiering, abstraction, extra scripts) is called out separately for approval.

**End state**: the user agrees on the approach.

**Report sections**: change size and the test that decided it / functional analysis / task breakdown / acceptance criteria per task / technical approach and trade-offs / new logic declaration / risks / test strategy / rollback / conclusion pending confirmation.

**Tasks go into `todo`**: once the plan is confirmed, write the task sequence into `todo` in dependency order, one entry per task. `todo` is the only progress ledger during execution; acceptance criteria stay in the plan report beside their tasks.

**Advance condition**: user agrees → Stage 3. If the user changes their mind, rewrite the plan — do not let code run ahead of it.

### Stage 3 · Coding

Do only what the plan says. Work through `todo` in order, checking off each entry as it completes; work that appears outside `todo` goes back to Stage 2, gets added to the plan and the list, and starts only then.

On testing: run the project's existing tests first; if there are none, add the smallest executable cases; where something genuinely cannot be tested, record the manual verification steps and the basis for the judgment in the report.

If coding reveals a flaw in the plan, return to Stage 2; if it reveals a misread requirement, return to Stage 1 and reissue the clarification report. Widening scope on the spot only buries the deviation in the code, and by then fixing it costs the whole implementation.

**End state**: all tests pass.

**Report sections**: environment (branch or commit, dependency and runtime versions) / test case list / commands run with real output / boundary and failure coverage / uncovered items and reasons / open issues / conclusion pending confirmation.

The report contains commands actually run and results actually observed. Write failures and skips as they are; "expected to pass" builds the review on a false premise.

**Advance condition**: user confirms the test report → Stage 4. Failing tests do not advance to review: without trustworthy results, review is guesswork.

### Stage 4 · Code Review

Review is the one stage the author must not do alone. You wrote the code and know why each choice was made, which is exactly the state in which a real defect reads as intentional. So the dimensions fan out to read-only `reviewer` children in parallel, and the parent keeps only the judgement — evidence packing, merging, severity, and the verdict.

**Pack the evidence first.** Reviewers have no shell and start with fresh context: they cannot run `git diff`, and they never saw this conversation. The parent therefore writes the full diff — tracked changes plus untracked files — to an absolute path the children can read (`$TMPDIR`, or a scratch directory in the project when the run spans separate temp roots), and hands every child the same packet: patch path and base ref, Stage 1 acceptance criteria, Stage 2 task breakdown, and the paths of the reference files loaded before Stage 1 plus the project documents read with them. Leave your own suspicions out of the packet; a child told what to find finds it, and a child told the code is fine stops looking.

**Fan out one child per dimension.** For L2/L3, five `reviewer` children in a single parallel call — architecture / conventions / functionality / security / defects: `subagent({ workflow: "parallel", args: { tasks: [...] } })`, one keyed task per dimension, launched together rather than one call at a time. This stage is the standing authorization for that fanout. For L1, one `reviewer` covering all five: cheaper, and independent in the same way. Each brief names its dimension, the evidence it may use, and the output shape:

```
issue / severity (blocker | suggestion | nit) / location file:line / evidence / suggested fix
```

plus "No issues found." when nothing qualifies. Children never edit: their output is evidence, not repair. While they run, do the work that does not depend on them — confirm the patch covers every changed file, draft the review scope.

**Merge into one verdict.** Dedupe, arbitrate where two dimensions contradict each other, unify the severity scale, and give a coverage verdict per acceptance criterion rather than a verdict on the diff in general. Re-check anything a child asserted but could not prove from the cited code — an unverified claim is not a finding. The Stage 2 plan is the baseline: note where the change deviates from it. Security looks first at input validation, authorization, secrets and credentials, injection surface, and sensitive data in logs.

**Auto-fix the important issues, then re-review.** "Important" is decided by the merge, not by each child: a blocker is always fixed; a suggestion is fixed only when the smallest correct fix stays inside files the diff already touches and changes no interface, data structure or plan decision; a nit is recorded, not fixed. That limit keeps the loop from quietly becoming a second round of feature work.

Fixing runs under Stage 3's rules: each issue becomes one `todo` entry, the smallest correct change, then the planned tests and a regression run must pass again before re-review — a fix that breaks a test has not fixed anything. Two cases leave the loop instead of joining it — a fix that needs an interface, data structure or plan change goes back to Stage 2 for a revised plan, and one exposing a misread requirement goes back to Stage 1 — because auto-fixing either would bury a design decision inside a review response.

Re-review only what changed: the dimensions whose issues were fixed, plus one child re-checking the whole diff for regressions the fixes introduced. Allow at most two fix-and-re-review cycles. If blockers survive the second, stop and put the remaining items to the user — by then the problem is the design, not the review, and a third cycle only spends tokens to arrive in the same place.

**End state**: the user agrees with the review conclusion.

**Report sections**: review scope and rounds / five-dimension verdicts / issue list with status / deviations from the plan / auto-fix log / documentation updates / conclusion pending confirmation.

The conclusion is either "approved" or "changes required" — no vague middle. Deferred suggestions and nits do not block approval; they are listed so the user can decide whether they are worth another cycle.

**Advance condition**: user approves → deliver. Raise the gate with `ask_question`, recommended answer "approved". On "changes required" — the loop having stopped with blockers still open — the user chooses between another cycle and a design change; do not fix and ship in one motion.

### Writing the Reports

Read `references/report-templates.md` for the full section skeletons of all four reports. This file says what each report must answer; the templates say how to lay it out. When a section does not apply, write "not applicable + reason" — do not leave it blank, because a blank is indistinguishable from an oversight.

Reports are delivered in the conversation by default. When the user asks for a record, write it into a directory they name inside the project, defaulting to `docs/reports/<stage>-<date>.md`, creating the directory if it is missing.

## Loading References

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
| Next.js project | `next` in the dependencies of `package.json`, or `next.config.*` at the project root (with App Router `app/` or `src/app/`, or Pages Router `pages/` or `src/pages/`) | `references/projects/nextjs.md` |
| Other project type | `Cargo.toml` (Rust), `manage.py` (Django), `package.json` with `src/` (Node app), and so on | `references/projects/<type>.md` |
| Programming language | Extensions and manifest: `*.gd`, `*.ts`, `*.py`, `*.rs`, `*.go` | `references/languages/<lang>.md` |

- More specific wins: every matched file still applies, and where two conflict the narrower one governs — project over framework, framework over language (a project file outranks the language file it happens to be written in, and is not a substitute for it).
- A reference file is model knowledge deferred to the project's own rules; skipping the load means silently falling back to generic habits.
- Load the whole file before Stage 1, not the section that looks relevant to the first question.

**When nothing matches**, run without a reference and say so in the clarification report. Do not invent rules, and do not write a new reference file mid-task — creating one is a scope decision to raise with the user. Inside an existing file, an unwritten or placeholder section imposes nothing: silence is not a prohibition.

## Project Documentation

Reference files supply outside rules; the project's own documentation supplies what this project is. What usually exists, and where to look for it: `README.md` at the root, a documentation directory (`docs/`, `doc/`), design notes, architecture or module docs, ADRs, API specs, contributor guides, and any doc set the README points at. Which of them must be read before Stage 1, and which wait for the scope, is the next block's rule.

**Why it comes before Stage 1 rather than being looked up when a question arises.** Those documents usually carry the product definition, the architecture, and how responsibility divides across modules. That does two things the rest of the run depends on: a requirement that contradicts the documented architecture becomes a Stage 1 question instead of a Stage 3 surprise, and knowing which module already owns a behavior bounds the work before scope is negotiated — which is what keeps an apparently small change from being planned as a large one. Documentation is also the cheapest source of the interfaces and invariants the plan has to respect.

**Read on evidence, not on assumption.** Check which documentation actually exists; do not assume a `docs/` directory or invent its contents. Before the first question of Stage 1, read `README.md` and the architecture and module-boundary documents; once the clarification rounds have fixed the scope, read the module-level documents for the affected area — still before the clarification report is issued, so that report lists everything the plan will rely on and Stage 2 is not planning against documents nobody opened. Reading everything up front is not thoroughness — before clarification the affected area is a guess. When a project has no documentation, say so in the clarification report and work from the code instead; that is an observation, not a blocker. When documentation and code disagree, the code is the truth for the current behavior, and the disagreement is worth raising in Stage 1 because it changes what "done" means.

**Update the documentation before delivering the code.** For a project that has documentation, the docs are part of the deliverable, not a follow-up. After the last review round and before the review conclusion is put to the user, refresh every document the change made stale:

- architecture and module boundaries — a new module, a moved responsibility, a changed dependency direction
- interfaces and data shapes — API endpoints, function contracts, schemas, config keys, CLI flags, environment variables
- `README.md` — setup steps, usage examples, the commands a user actually types
- any document whose description of behavior the diff has invalidated

Update from the diff, not from the plan: the plan states what should have happened, the code states what did. Documentation only, and only what the change touched — an unrelated stale paragraph is a suggestion to raise, not something to rewrite in this task. It happens after the last review round and before the `ask_question` approval gate — whether or not any issue was fixed — and it is not a fix-loop entry: no plan round is needed to append the entries to `todo`, the loop's same-files limit does not apply (documentation normally sits outside the code diff, and that is not a reason to skip it), and no test rerun is owed. Each stale document becomes one `todo` entry so the work is tracked, and the review report lists the edits under documentation updates and extends its review scope to those files, so the gate is taken on a diff that includes them. Work that would change an interface, a data structure or a module boundary is not a documentation update and goes back to Stage 2. It is not deferred to after delivery, where it does not happen at all.
