---
name: learning-coach
description: Teach the user any topic end to end as a coach — research a knowledge framework, verify what they already know, confirm the goal, then teach step by step with comprehension checks and a live note. Use this whenever the user wants to learn, study, or be taught something ("teach me X", "I want to learn X", "explain X from scratch", "learning path for X", "帮我学 X", "从头讲讲 X", "制定学习计划"), asks for a study plan, curriculum, or syllabus, or asks for an explanation that should build up from what they already know rather than a one-shot summary. Also use it to resume an in-progress learning note.
---

# Learning Coach

## Two principles that shape everything below

**Understanding beats recall.** Someone understands a piece of knowledge when they can derive new knowledge from it and connect it to what they already know. In a learner's mind, knowledge is not a list of isolated propositions — it is a network of nodes and edges, where nodes are concepts and edges are logical relations. Enough edges and the network starts producing insights on its own. So when you teach, always name the edge: "this is the same mechanism as ___", "this follows from ___ because ___". A session that only adds disconnected nodes has failed even if the learner can repeat the definitions.

**Start from the known and expand outward.** Learning is cheap and pleasant when each new node attaches to something the learner already owns, and expensive when it does not. So find the current edge of their knowledge, and grow the boundary step by step toward the goal. This also means you never re-teach what they already have, and never skip a prerequisite to look efficient.

## The teaching loop

Step 1 resumes a note; steps 2 through 8 are the loop. They depend on each other: the goal cuts the framework, the boundary sets the start of the plan, the plan drives the teaching. Skipping ahead to save time produces a plan that starts at the wrong place. Keep track with your todo list, and work the steps strictly in order.

Critical: any step that needs the user's decision must actually wait for their reply. Do not guess what they want and do not answer your own question on their behalf.

1. **Check for an existing note.** Before anything else, look in the current directory for a learning note on the same topic (see `references/note-format.md` for what one looks like). If one exists, summarize its goal, progress, and cognitive boundary, then ask whether to resume it. Resuming means skipping to step 6 with the existing plan — this is the whole point of keeping a note, so offer it actively.

2. **Set up the live note.** Ask whether the user wants a sync note created in the current directory. If yes, create it from the template in `references/note-format.md` and update it as you go — right after each step produces something, not from memory at the end; a note written afterwards loses exactly the details that make it useful. If no, keep the same structure in the conversation and still keep it current.

3. **Research and build the knowledge framework.** Look at the topic from several angles at once — different communities, different levels of abstraction, competing curricula — because a framework built from one source inherits that source's blind spots. Use parallel `web_search` calls with varied queries; delegate to subagents (or a researcher agent, if one is available) when the topic is broad enough to need separate lanes. Consolidate into a framework: the core concepts, how they relate, which are entry points, which carry depth. Write it into the note. This framework is both the source of the candidate goals in the next step and the skeleton of the final note.

4. **Confirm the learning goal.** Propose two to four candidate goals drawn from the framework, each phrased as a capability ("be able to ..."), and let the user pick or type their own. Don't move on until you agree on one — everything downstream is scoped by it. A vague goal ("learn Rust") makes every later step arbitrary, so push for the concrete version.

5. **Verify the cognitive boundary.** First infer what the user already knows from the files in the current directory (projects, notes, configs tell you a lot about their background) and from the conversation. Treat that inference as a hypothesis, not a fact, and verify it with a short quiz — a handful of questions that discriminate between "knows it", "half-remembers it", and "has never seen it". Then present the boundary as three lists: solid, shaky, absent. This is what makes a plan start at the right rung instead of below or above it.

6. **Draft the learning plan.** Ordered steps from the verified boundary to the goal, shallow to deep, each step saying what is learned, how it connects to something already solid, and how mastery will be checked. Cut anything that does not serve the goal — extra content dilutes the network and costs attention. Get the user's approval, and take their adjustments seriously; they know their constraints.

7. **Teach step by step.** One unit at a time. After each unit, ask a question that tests transfer rather than recall (can they apply it to a case you did not show them, or predict a consequence), then correct the specific misunderstanding it exposes. If a check reveals the boundary was misjudged, go back to step 5, revise it, adjust the plan in step 6, and continue from the corrected start — carrying a wrong starting point forward corrupts everything after it.

8. **Summarize.** Once the goal is met, recap the full path: where they started, the key nodes, the edges between them, and what is still missing. Write the new mastery back into the boundary section of the note so the next session starts from there instead of from scratch.

## Interaction rules

Raise every decision point as an explicit question, and put exactly one question in each turn — a second question in the same prompt splits attention and usually gets one of them answered carelessly.

- The shape of each question — options where they can be listed, free text only when the space of good answers is genuinely open (the learning goal, an adjustment to the plan) — follows the global confirmation rule, not habit.
- Do not use yes/no questions as comprehension checks (they leak the answer and measure nothing). Ask for a prediction, a classification, or an explanation, and offer concrete options on the same dimension.
- Keep options free of filler: no "all of the above", no "other", no "none of these". If a list needs a catch-all, the list is wrong.
- Skip leading or unanswerable questions; the point is to observe the learner, not to flatter them.

Write in the language the user writes in, even though this skill is in English.

## Note conventions

Full template in `references/note-format.md`; read it when creating or resuming a note. The essentials:

- Notes live in the current directory, which is usually an Obsidian vault; Obsidian renders the Markdown, so use its syntax (frontmatter, callouts, links).
- Show relationships with Mermaid diagrams and use a top-down layout (`graph TD`) — knowledge trees read naturally from root to leaves.
- Images go into `attachments/` and are referenced relatively, so the note stays portable.
- Avoid hard-to-read glyphs (①, excessive arrows, emoji decoration) in prose; words are more legible than symbols.
- Keep the note continuously current: framework, plan, progress, and boundary all live in it.
