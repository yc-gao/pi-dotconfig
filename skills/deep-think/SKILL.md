---
name: deep-think
description: Structure mixed information into testable logic — separate facts, assumptions, opinions and inferences, map what supports what, attack each claim, then present the whole thing as a Mermaid logic diagram. Use this skill whenever the user wants to think something through rigorously — analyzing an argument, an article, a report, a proposal or a business claim; stress-testing a decision or belief; asking whether some reasoning is sound or what the real logic behind something is; or saying 拆解逻辑, 梳理信息, 批判性分析, 深入思考, help me think deeply about X. Also use it when a document mixes data, spin and opinion and the user needs to know what actually holds up.
---

# Deep Think

## What this skill is for

Most information arrives mixed: verified data, unstated premises, the author's preferences, and conclusions stacked on top of all three, with the seams hidden. Reading it as a flat narrative means you inherit the author's conclusions without ever seeing the load-bearing parts.

The goal here is to make the structure visible and testable: which statements are facts that external evidence can settle, which are assumptions the argument needs but never proves, which are opinions carrying no truth value, and which are conclusions that only stand if the others hold. Then try to break each one, and draw the result so the whole structure can be seen at a glance.

## Core distinction

| Type | Meaning | How to test it |
| --- | --- | --- |
| Fact | A statement external evidence can confirm or deny | Search sources, cross-check independently |
| Assumption | A premise accepted temporarily to make the reasoning go, not necessarily true | Judge plausibility, hunt for counterexamples |
| Opinion | The author's value judgment or position | Ask what it rests on, and who benefits from it |
| Inference | A conclusion drawn from facts, assumptions and opinions | Check the chain, try to refute it |

Two things to keep in mind, because they are where this analysis usually goes wrong:

- **An assumption is not a weak fact.** An assumption can be perfectly reasonable and still be the whole ballgame — if it falls, everything above it falls. Do not quietly reclassify a shaky assumption as a fact just to keep the argument alive.
- **Opinion has no reliability score.** It is neither true nor false; what matters is whether it is doing work in the reasoning, and whether the author is presenting it as fact.

## Procedure

The four steps below are not a pipeline. Verification almost always sends you back to sharpen the decomposition and fix the model, and it usually takes a couple of rounds before the conclusion stops moving. Expect the loop.

### 1. Decompose

Extract statements into the four types. Strip what changes nothing: restatement, decoration, emotionally loaded phrasing, examples that illustrate but do not support. Keep only what actually moves the conclusion.

Give every item an ID (`F1`, `A1`, `O1`, `I1`) as you go — the IDs are how the rest of the analysis refers to things.

The hard part is telling assumptions from facts. A statement is a fact only if you can name where it could be checked. "Revenue grew 30% last year" is a fact (check the filings). "Revenue will keep growing" is an inference with an unstated fact and an unstated assumption behind it. Split it: what does it actually depend on?

### 2. Model

Reconstruct the support structure — what leans on what. Then run sensitivity on each inference: which premises, if they changed, would move the conclusion?

Three verdicts per inference:

- **Holds** — survives losing any single premise
- **Shaky** — collapses if one specific premise falls
- **Collapses** — depends entirely on a premise that verification already undercut

Name the *key premise* — the one whose failure does the most damage. That is what step 3 must attack first.

### 3. Verify and refute

- **Facts**: search external sources, cross-check against independent ones. Note when a "fact" turns out to be traceable to a single unverified origin — that is an assumption wearing a fact's clothes.
- **Assumptions**: look for counterexamples, and ask what would have to be true for this to hold. Plausibility is not proof.
- **Opinions**: recover the basis and the interest behind them. An opinion is legitimate as an opinion; it is a problem only when silently promoted to a premise.
- **Inferences**: actively try to break each one — construct the strongest rebuttal, then see if it survives. Every inference ends up kept, revised, or abandoned.

Report the result honestly. If the conclusion still holds after genuine attack, say so plainly; that is a real result, not a failure to find the flaw.

### 4. Present

Write the per-inference analysis first, then the diagram. The prose says what each link is and where it breaks, one inference at a time, in dependency order — upstream before downstream, so a reader meets each premise before it is spent. For each inference give: the chain in one sentence (because X, and Y, therefore Z), the hidden leap the chain carries without proving, the strongest single blow against it, the verdict and what lets it stand anyway, and the key premise with the conditional that would sink it. The diagram is the compression of that prose, not a substitute for it.

Draw a Mermaid `flowchart` that encodes the structure in the diagram itself, not just the layout. Shape carries type, color depth carries reliability, line style carries support strength, red dashed carries refutation. The diagram should be readable as a shape on its own — but it summarizes the per-inference prose, it does not replace it.

Use `web_search` / `source_check` / `fetch_content` for step 3 when the facts are checkable in the current environment. If they are not (private data, paywalled, personal matters), say which facts were left unverified rather than implying they were checked.

## Output template

ALWAYS use this exact structure:

````markdown
# {Topic}

## One-sentence conclusion
> ...

## 1. Decomposition

| ID | Type | Content | Basis / Source | Reliability |
| --- | --- | --- | --- | --- |
| F1 | Fact | | | High / Mid / Low |
| A1 | Assumption | | | High / Mid / Low |
| O1 | Opinion | | | — |
| I1 | Inference | | | High / Mid / Low |

## 2. Reasoning structure

- I1 ← F1, A1
- I2 ← I1, O1

## 3. Sensitivity

| Inference | Depends on | If premise falls | Key premise |
| --- | --- | --- | --- |
| I1 | F1, A1 | Holds / Shaky / Collapses | A1 |

## 4. Verification and refutation

- **F1**: what the check found | contradicting evidence
- **A1**: counterexample | plausibility assessment
- **I1**: how it was attacked → outcome (kept / revised / abandoned)

## 5. Per-inference analysis

> One block per inference, in dependency order, upstream first. Chain, then the break point, then the verdict.

### I1 {the inference as stated}

- **Chain**: F1 → A1 → I1 — the reasoning form in one line (because ..., and ..., therefore ...)
- **Hidden leap**: what the chain carries from premise to conclusion without proving it
- **Strongest rebuttal**: the hardest hit available — a concrete counterexample or counterfactual
- **Survives as**: kept / revised / abandoned — and what lets it stand
- **Key premise**: A1 — if it becomes ..., then I1 ...

### I2 {the inference as stated}

- **Chain**: I1 → O1 → I2
- **Hidden leap**: ...
- **Strongest rebuttal**: ...
- **Survives as**: ...
- **Key premise**: ...

## 6. Logic diagram

```mermaid
flowchart TD
    F1["F1 Fact"]
    A1{"A1 Assumption"}
    O1(("O1 Opinion"))
    I1{{"I1 Inference"}}
    I2{{"I2 Inference"}}

    F1 --> I1
    A1 --> I1
    O1 -.-> I1
    I1 --> I2

    classDef solid fill:#1e3a5f,stroke:#0d1f33,color:#ffffff
    classDef mid fill:#5b7fa6,stroke:#2c4a6b,color:#ffffff
    classDef faint fill:#c9d6e3,stroke:#8ba3bd,color:#1a2733
    classDef opinion fill:#e8e4f0,stroke:#8a7fa6,color:#2a2338
    classDef refuted fill:#7a1f1f,stroke:#4d0f0f,color:#ffffff,stroke-dasharray:4 3

    class F1 solid
    class A1 mid
    class O1 opinion
    class I1 mid
    class I2 refuted
```

- Shapes: `[]` fact, `{}` assumption, `(())` opinion, `{{}}` inference (Mermaid has no triangle, so a hexagon stands in)
- Color: dark → light means reliability / soundness high → low; opinion uses a neutral color because it has no reliability; red dashed means refuted
- Lines: solid = strong support, dashed = weak or unverified link
````

Quote node labels inside the Mermaid blocks — bare text breaks on punctuation, and IDs like `F1` are safer as `F1["F1 Fact"]` than as a raw node name.

## Judgment calls

- **Nothing to verify.** If the input is entirely the user's own reasoning (no external claims), skip the source-checking and spend the effort on refutation — the value is in finding the unstated assumption, not in searching.
- **Load-bearing opinions.** If the conclusion only holds because of an opinion, say that explicitly. "This works if you accept that X matters more than Y" is often the most useful sentence in the whole analysis.
- **Don't manufacture doubt.** The point is not to conclude that everything is uncertain. If the structure is sound, draw it as sound — a diagram full of red is itself a claim that needs support.
- **A verdict is not a score.** Kept / revised / abandoned has to be earned by the rebuttal above it, not asserted. "Kept, because the strongest counterexample only bites on a premise the source does establish" is a result; "kept" alone is decoration.
- **Length follows the structure.** A two-premise argument needs a short analysis; a sprawling report does not deserve a diagram per paragraph. Ten to twenty items is usually the right size for a single diagram.
