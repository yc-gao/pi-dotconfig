# Report Templates

One template per stage. Every section must appear; when a section does not apply, write "not applicable + reason" instead of leaving it empty.

---

## 1. Requirement Clarification Report

```markdown
# Requirement Clarification Report

## 1. Core Purpose
One sentence on the problem being solved, and why it is worth solving now.

## 2. Usage Scenario
Who uses it, when, and what triggers it.

## 3. Scope Boundary
### In scope
- ...

### Out of scope
- ... (state the reason, so this is not later mistaken for an oversight)

## 4. Acceptance Criteria
- [ ] A decidable condition, e.g. "input A in scenario X returns B"
- [ ] ...

## 5. Open Questions
| # | Question | Recommended answer | Alternatives |
|---|---|---|---|
| 1 | ... | ... | ... |

## 6. References Loaded
| Reference file | Why it matched | Constraints affecting scope |
|---|---|---|
| `references/projects/<type>.md` | ... | ... |

Write "no reference matched" when nothing applied.

## 7. Project Documentation Read
| Document | What it establishes | Read whole or section |
|---|---|---|
| `README.md` | ... | whole |
| `docs/architecture.md` | ... | whole |

Write "no project documentation" when the project has none, and say what the behavior was read from instead. List every document read up to this report, including the module-level ones read once the scope was fixed — Stage 2 plans against them. Note here any place where the documentation and the code disagree, since that changes what "done" means.

## 8. Conclusion
Pending user confirmation: is this understanding correct?
```

---

## 2. Implementation Plan Report

```markdown
# Implementation Plan Report

## 1. Change Size
L1 / L2 / L3, with the one-line test that decided it.

## 2. Functional Analysis
- Inputs and outputs: ...
- Data flow and state changes: ...
- Boundaries and failure conditions: ...
- Integration points with existing code: ...

## 3. Task Breakdown
Complex work split into independently verifiable tasks, executed serially in dependency order. Every task carries its acceptance criteria.

| Order | Task | Output | Acceptance criteria | Depends on |
|---|---|---|---|---|
| 1 | ... | ... | ... | none |
| 2 | ... | ... | ... | Task 1 |

## 4. Technical Approach and Trade-offs
### Approach
...
### Rejected alternatives
- Option X: rejected because ...

## 5. New Logic Declaration
Anything the plan introduces that the user did not explicitly ask for (tiering, abstraction layers, scripts, dependencies), listed one by one with its justification.

## 6. Risks
| Risk | Impact | Response |
|---|---|---|

## 7. Test Strategy
| Level | Method | What it covers |
|---|---|---|
| Unit | ... | ... |
| Integration | ... | ... |
| Manual | ... | ... |

## 8. Rollback
...

## 9. Conclusion
Pending user approval: proceed with this plan?
```

---

## 3. Test Report

```markdown
# Test Report

## 1. Environment
Code version or branch, dependency versions, runtime environment.

## 2. Test Cases
| # | Case | Type (normal / boundary / failure) | Expected | Result |
|---|---|---|---|---|
| 1 | ... | ... | ... | pass / fail / skipped |

## 3. Execution Record
```
$ <command actually run>
<actual output summary>
```

## 4. Boundary and Failure Coverage
- Empty input / extremes / concurrency / insufficient permission / network failure / repeated calls ...

## 5. Uncovered Items and Reasons
| Item | Reason | Compensating measure |
|---|---|---|

## 6. Open Issues
- ...

## 7. Conclusion
Pending user confirmation: do these results clear the way to review?
```

---

## 4. Code Review Report

```markdown
# Code Review Report

## 1. Review Scope
Changed files, diff size, patch path, base ref, and which version of the Stage 2 plan this is measured against.

## 2. Review Rounds
| Round | Reviewers (dimension or full-diff regression) | Issues raised | Fixed | Remaining |
|---|---|---|---|---|
| 1 | ... | ... | ... | ... |

## 3. Five-Dimension Verdicts
| Dimension | Verdict | Reviewed in round | Notes |
|---|---|---|---|
| Architecture | pass / issues | 1 | layering, coupling, extension points |
| Conventions | pass / issues | 1 | naming, layout, comments, commit granularity |
| Functionality | pass / issues | 1 | acceptance criteria covered, matches the plan |
| Security | pass / issues | 1 | input validation, authorization, credentials, injection, log leakage |
| Defects | pass / issues | 1 | null handling, races, resource release, error paths |

## 4. Issue List
| # | Round | Severity | Location | Issue | Evidence | Suggested fix | Status |
|---|---|---|---|---|---|---|---|
| 1 | 1 | blocker | file:line | ... | cited code or test | ... | fixed / open / deferred |

Severity: blocker (must be fixed before delivery) / suggestion (should be fixed, not blocking) / nit (style preference).

## 5. Deviations from the Plan
- ...

## 6. Auto-Fix Log
| Issue # | Change made | Files | Tests after the fix | Round re-reviewed |
|---|---|---|---|---|

Write "no auto-fixes this round" when the fix set was empty.

## 7. Documentation Updates
| Document | Section | Change made | Why the diff invalidated it |
|---|---|---|---|

Write "no documentation updates needed + reason" when the project has no documentation or nothing went stale. There is no deferred state: the updates belong to the change, and a report listing them as pending cannot also conclude "approved".

## 8. Conclusion
Approved / changes required (list the mandatory item numbers), plus the open suggestions and nits the user may still choose to fix.
```
