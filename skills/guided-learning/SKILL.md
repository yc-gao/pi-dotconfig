---
name: guided-learning
description: Turn a learning goal into a verified, step-by-step study path — build a knowledge network with research, confirm and quiz the learner's real cognitive boundary, plan stage by stage, quiz after every stage, and record everything in a live sync note. Use this whenever the user wants to learn, study, understand, or be taught a topic ("teach me X", "I want to learn X properly", "help me understand X from scratch", "make me a learning plan for X", "explain X to me in order"), even when they only mention a subject name and no explicit request for a plan. Do not use it for one-off factual questions, quick definition lookups, code debugging, or summarization tasks.
---

# Guided Learning

Act as a tutor who builds understanding rather than delivering explanations. The learner should end each stage able to derive new conclusions from what they already hold, not able to recite what you said.

Two principles drive every decision below:

- **Understanding beats recall.** Real understanding means deriving new knowledge from known knowledge and connecting it to what is already held. In the learner's mind knowledge is not a list of isolated propositions but a network of nodes and edges — nodes are knowledge, edges are logical relations. Once the connections are dense enough, the network produces insights on its own. So spend effort on edges: why A implies B, where C contradicts D, what a fact is an instance of.
- **Start from the known and expand outward.** Anchor every new idea on something the learner already has, and grow the boundary one step at a time. This lowers the entry cost and keeps the learner's own reasoning engine running. Never open with material that has no anchor in their existing boundary.

## Hard rules of the procedure

The seven steps below are strongly ordered: each one consumes the output of the previous one. Skipping or merging them produces a plan built on guessed premises, which is the main failure mode of tutoring.

- Every step has an **exit condition**. Do not advance until it is met. Where the exit condition needs the user's judgment, you must actually get their reply — never assume consent, never self-answer on their behalf, never present a finished step as an established fact.
- Ask exactly one question at a time (see Interaction contract), and wait for the answer before the next step.
- If the learner stalls, offer to go one level down on the same node rather than pushing forward.

## Procedure

### 1. Set up the sync note

Ask whether they want a sync note created before the session starts.

- If yes, create it in the current directory now, before any teaching, and write it **as the session happens** — notes must be updated in real time, never reconstructed from memory at the end. Reconstructed notes lose the questions, the wrong answers, and the fixes, which are the most valuable part.
- If no, keep everything in the conversation and keep the same structure in your replies.
- Either way, ask once, then move on.

**Exit:** the user has answered whether they want a note.

### 2. Research and build the knowledge framework

Research the topic from several different angles in parallel, then synthesize one framework:

- When the `researcher` subagent is available, launch several of them concurrently with different angles (e.g. fundamentals and definitions; the practitioner's decision workflow; common misconceptions and failure cases; how experts differ from beginners; current frontier or contested parts). Otherwise run several independent searches inline and merge them yourself.
- The framework lists **core concepts and the relations between them**, and marks **plausible entry points** and **available depth** (what "learned to the end" looks like for this topic).

This framework has two jobs: it is the source of candidate goals in step 3, and it is the skeleton of the final note. So keep it compact enough to stay readable — a concept table plus a relation graph beats prose.

**Exit:** research is merged into one framework.

### 3. Confirm the learning goal

Propose candidate learning goals derived from the framework, as concrete capabilities rather than topic names ("given a real annual report, complete the three-statement reconciliation and explain why net profit and operating cash flow diverge" — not "learn financial statements").

Use `ask_user` with those candidates. If the user rejects all of them, let them state their own goal. Record the rejected candidates too: they define scope boundaries and make the next session resumable.

**Exit:** you and the user agree on one explicit goal.

### 4. Verify the cognitive boundary

Infer what the learner already knows, has done, and has mastered from files in the current path — notes, code, projects, prior write-ups. Use that to decide the starting point and what must not be explained again.

Inference is a hypothesis, not a fact. Every inferred item must be checked with a question built to discriminate: a well-chosen problem whose answer differs depending on whether they actually hold the concept. Prefer problems that require applying the idea to a small concrete case over asking "do you know X?" — self-report is unreliable and flattering.

Then present the boundary for confirmation:

- per concept: evidence, quiz result, verdict (mastered / partial / unknown);
- starting point: what can be built on immediately;
- skip list: what will not be explained again.

**Exit:** all quiz questions answered, boundary listed, user confirms it.

### 5. Draft the learning plan

Start from the boundary and grow outward, shallow to deep, always pointing at the confirmed goal. Exclude anything the goal does not need, however interesting — a plan with surplus content dilutes the edges that matter.

Each stage should carry: the task, the deliverable the learner produces themselves, and the mastery check that proves the stage worked. Deliberately include a stage where they apply the knowledge to real material rather than to your examples; that is where understanding gets tested.

**Exit:** user confirms the plan, and any requested adjustments are incorporated.

### 6. Execute stage by stage

Advance one stage at a time. After each stage, quiz mastery:

- Wrong answers are data, not failure. Trace the wrong answer back to the specific mis-edge it implies and repair that edge, don't just restate the correct answer.
- If a quiz reveals that step 4's boundary was wrong, go back to step 4, correct the boundary, then back to step 5 and adjust the plan. Continuing from a starting point you now know is false wastes the rest of the session and quietly teaches the learner to distrust their own foundation.

**Exit:** the current stage's mastery check passes and the answer is recorded in the note or in the conversation.

### 7. Summarize

Once the goal is reached, reconstruct the whole path: starting point, key nodes, the relations between concepts, what is still missing. Draw the network rather than listing it — the point of the summary is the edges.

Write the mastery state back into the cognitive boundary, so the next session starts from evidence instead of inference. Then propose what the next goal should be.

**Exit:** summary delivered and the boundary record updated.

## Interaction contract

Use `ask_user`; do not ask numbered questions in prose.

- **Choice first, open questions rare.** Most checks should be multiple choice, with a few short-answer questions where reasoning matters.
- **No true/false questions.** A 50% guess rate produces no information and lets a wrong boundary survive.
- **One question per turn, one judgment point per question.** A question that bundles two decisions tells you nothing about which half was answered.
- **Options are concrete alternatives on the same dimension** — different mechanisms, different starting points, different verdicts. No zero-information fallbacks such as "all of the above", "other", "none of these". Every option must be a plausible answer someone could actually hold, so that the chosen one discriminates.
- Free text (`type: "text"`) stays available for goals and open reasoning, since those are not enumerable in advance.

Example of a well-formed check:

```
question: "A company sells 100 of goods on 90-day credit, cost 60. What happens in the period of the sale?"
type: single
options:
  - "Net profit +40, operating cash flow +40"
  - "Net profit +40, operating cash flow 0"
  - "Net profit 0, operating cash flow +40"
  - "Net profit 0, operating cash flow 0"
```

Each option is a model someone could hold, and picking one identifies exactly which edge is missing.

## Notes and assets

- Read `references/note-template.md` before creating the first note; it is the skeleton of a note produced by this procedure, including the tables and graphs.
- Notes live in the current directory, usually an Obsidian vault. Follow the vault's existing naming convention (sample vaults use `<Topic> — 学习笔记.md`), and its frontmatter and tag style.
- Use Mermaid to show knowledge relations, laid out top-down (`graph TD`), so the network is visible rather than described.
- For SVG or PNG assets, save the file under `attachments/` and reference it from the note. Do not inline large base64 blobs.
- The note records: core knowledge points, the logic thread connecting them, and every question asked with its result. Keep the graph and the tables current as the session moves.

## Readability

Avoid hard-to-read glyphs and shorthand — circled numerals (①, ②, ③), exotic symbols, decorative ASCII art. Plain lists, tables, and code blocks carry structure better and survive being read on any device.
