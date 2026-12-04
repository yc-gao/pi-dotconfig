# Learning note format

One note per topic, in the current directory (usually an Obsidian vault). Name it `<Topic> - Learning Note.md`.

The note has four jobs: hold the knowledge framework, the plan, the live progress, and the cognitive boundary that the next session starts from. Keep the sections in this order so a future session can be resumed by reading top to bottom.

## Template

````markdown
---
title: <Topic> - Learning Note
date: <ISO timestamp>
tags:
  - learning
---

# <Topic>

## Goal
<One sentence, phrased as a capability: "be able to ...">

## Knowledge framework
<Core concepts and how they relate. A Mermaid graph for the relations, then
short prose for anything the graph cannot carry.>

```mermaid
graph TD
    A[Entry concept] --> B[Concept]
    A --> C[Concept]
    B --> D[Depth]
    C --> D
```

## Cognitive boundary
Verified <date>, by quiz, not by inference.

- Solid: <what the learner already owns>
- Shaky: <half-remembered, needs a quick refresh>
- Absent: <genuinely new>

## Plan
1. <Step> — checks: <how mastery will be verified>
2. ...

## Progress
- [x] <Step 1> — <what was learned, what the check revealed>
- [ ] <Step 2>

### Corrections
<Misunderstandings found during checks, and the correct picture. Keeping these
visible stops the same error from returning.>

## Open questions
<What the learner asked that is worth answering later, and what the goal does
not cover yet.>
````

## While teaching

- After each step: tick the box, add one or two lines on what the check revealed, and update the framework if the topic turned out to have a different shape than expected.
- When a check exposes a misjudged boundary, edit the Cognitive boundary section in place and note the change under Corrections — the plan below it may need reordering.
- When the session ends: rewrite the boundary section with the new reality. This section is the hand-off to the next session, so it has to describe the learner after this session, not before it.

## Resuming

If the note exists, don't start over. Read Goal, then Cognitive boundary, then Progress, then the first unticked plan item; summarize those four things back to the user and ask whether to continue from there.

## Figures

Save images to `attachments/` (SVG or PNG) and reference them relatively:

```markdown
![[attachments/<file>.svg]]
```

Use diagrams for structure that is easier to see than to read, and prose for everything else. A note that is all diagrams is as hard to resume as one that is all prose.
