# Sync note template

Skeleton for a note produced by the guided-learning procedure. Copy it, keep the section order, delete the italic hints.

Write the note in the language the learner and the vault use — an English template does not mean an English note. Keep the tables: they are what makes the note resumable, and they force each step to be explicit instead of vibes.

---

```markdown
---
title: <Topic> — 学习笔记
date: YYYY-MM-DD
status: in-progress
tags:
  - <domain>
  - <topic>
  - 学习笔记
---

# <Topic> — 学习笔记

- Date: YYYY-MM-DD
- Goal: <one sentence, a capability, not a topic>
- Status: in-progress | done

## Knowledge framework

| Concept | One-line definition | Prerequisites |
| --- | --- | --- |
| ... | ... | ... or "none" |

```mermaid
graph TD
  A[Concept A] --> B[Concept B]
  A --> C[Concept C]
  B --> D[Concept D]
  C --> D
```

- Entry points (where learning can start):
  1. ...
  2. ...
- Depth available (what "learned to the end" looks like):
  - ...
```

Keep the concept table ordered by prerequisite, not alphabetically — the order is the path. Every edge in the graph should correspond to a "prerequisite" cell or an explicit relation, and every node should be reachable from at least one entry point.

```markdown
## Goal

**<Restated goal, bold, one sentence.>**

Rejected candidates (kept to stabilize scope; the next session can resume from them):

- <candidate> — <why it was set aside>
- ...

## Cognitive boundary

Evidence from the working directory:

- `<path>` -> <what it suggests about existing knowledge>
- ...

| Concept | Evidence | Quiz result | Verdict |
| --- | --- | --- | --- |
| <concept> | <source file / absence of evidence> | <question and what they answered> | mastered / partial / unknown |

Starting point (what can be built on immediately):

- ...

Skip list (will not be explained again):

- ...
```

The evidence column must cite real paths. A verdict without evidence is a guess, and a guess at the boundary is what step 4 exists to prevent.

```markdown
## Learning plan

| Stage | Task | Deliverable | Mastery check |
| --- | --- | --- | --- |
| 1 | ... | <what the learner produces themselves> | <the question that proves the stage worked> |
| 2 | ... | ... | ... |

## Progress log

### Stage 1 — <short name>

- Taught: <the mechanism, in one or two sentences — not the whole explanation>
- Mastery check: <question + their answer + what it revealed>
- Fix applied: <the mis-edge repaired, or "none">
- Deliverable: <the table, calculation, or artifact they produced>

### Stage 2 — <short name>

- ...

## Revisions

<Changes to the cognitive boundary or the plan forced by quiz results, and whether the boundary moved up or down. "None" is a valid entry — say so explicitly.>

## Summary

- Starting point: <what they already held when the session began>
- Key nodes now held:
  - ...
- Still open (by priority):
  1. ...
- Next session starts from: <state + suggested next goal>
```

Put the summary's relation graph (`graph TD`) above "Still open" — the point of a summary is the edges, so show them.
