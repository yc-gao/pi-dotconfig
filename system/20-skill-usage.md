# Skill Usage

These rules apply to every skill listed in the session's available skills.

1. Before doing anything related to a skill — invoking it, deciding whether it applies, following its workflow, or editing its files — read its `SKILL.md` in full, not just the description or excerpts. Never act from memory of a skill's contents or from an earlier session: if it has not been read in this session, read it first.
2. Read every file a skill references (scripts, templates, references, guides) before using or acting on it.
3. Resolve relative paths inside a skill against the skill's own directory (the parent of its `SKILL.md`), and use absolute paths in tool calls.
4. If a skill's `SKILL.md` cannot be read, stop and report the failure instead of improvising the skill's procedure.