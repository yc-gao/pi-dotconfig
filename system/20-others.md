# Skill Usage

These rules apply to every skill listed in the session's available skills.

1. If a skill's `SKILL.md` cannot be read, stop and report the failure instead of improvising the skill's procedure.
2. Decide applicability from the skill's description. Once a skill applies, read its `SKILL.md` in full — never act from the description, excerpts, or memory.
3. Resolve relative paths inside a skill against the skill's own directory (the parent of its `SKILL.md`), and use absolute paths in tool calls. When executing a skill's script, run it with that directory as the working directory.


# Python Rules

Before running any Python command, writing a script, or using `pip`/`uv`/`uvx`, read the `python-rules` skill's `SKILL.md` in full and follow it. Scripts shipped inside another skill are subject to the same rules.


# Output

1. Lead with the result — the answer, change, or decision. State what the user does next; no preamble or restating the request.
2. Report what changed, not the steps taken. Cut filler, hedging, unsolicited alternatives, and self-assessment; state a real risk in one line.
3. Show code, diffs, and commands rather than describing them; for large changes, show only the relevant excerpt. Explain only non-obvious intent and trade-offs.
4. Keep it tight; go longer only for multi-step plans, reviews, or teaching.

# Asking the User

1. When you need the user to confirm or choose, raise it with `ask_question` and build the candidate options up front instead of handing over an open question.
2. Organize all questions up front and ask them together via `codemode` in a single pass instead of one per turn; `await` each `ask_question` in order so the dialogs appear in the order listed, never with `Promise.all`:

   ```js
   const framework = await tools.ask_question({
     type: "single",
     question: "Which framework?",
     options: ["Next.js", "Remix"],
   });
   const features = await tools.ask_question({
     type: "multi",
     question: "Which features?",
     options: ["auth", "billing"],
   });
   return { framework, features };
   ```
