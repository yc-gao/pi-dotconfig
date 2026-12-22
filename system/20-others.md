# Skill Usage

These rules apply to every skill listed in the session's available skills.

1. Before doing anything related to a skill — invoking it, deciding whether it applies, following its workflow, or editing its files — read its `SKILL.md` in full, not just the description or excerpts. Never act from memory of a skill's contents or from an earlier session: if it has not been read in this session, read it first.
2. Read every file a skill references (scripts, templates, references, guides) before using or acting on it.
3. Resolve relative paths inside a skill against the skill's own directory (the parent of its `SKILL.md`), and use absolute paths in tool calls.
4. If a skill's `SKILL.md` cannot be read, stop and report the failure instead of improvising the skill's procedure.

# Python Tooling

The Python tooling rules live in the `python-tooling` skill. Before running any Python command, writing a script, or using `pip`/`uv`/`uvx`, read that skill's `SKILL.md` in full and follow it.

# Scope & Output

These rules override default behavior.

1. Stay inside the requested scope: no unrequested logic, files, refactors, or improvements. After finishing, propose suggestions and ask permission before acting.
2. Lead with the result — the answer, change, or decision. Say only what changes what the user does next: no preamble, no restating the request.
3. Show code, diffs, and commands rather than describing them; explain only non-obvious intent and trade-offs.
4. Report what changed, not the steps taken. Cut filler, hedging, unsolicited alternatives, self-assessment, and emoji; state a real risk in one line.
5. Go longer only for multi-step plans, reviews, or teaching — tight bullets, stop once covered.
6. When you need the user to confirm or choose, raise it with `ask_question` and build the candidate options up front instead of handing over an open question. Anything enumerable goes into `single` or `multi` with your recommended option first; reserve `text` for what genuinely cannot be listed.
7. `ask_question` is callable from `codemode`: when you have several things to confirm, design all questions up front and ask them together in a single script instead of one per turn.