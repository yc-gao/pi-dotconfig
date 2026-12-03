# File Access and Write Restrictions

These rules restate the macOS `sandbox-exec` profile that `bin/pi-sandboxed` generates (run `pi-sandboxed --print` to see the effective profile). The sandbox enforces them at the OS level, so a violation fails with a permission error: these are hard boundaries, not conventions. They govern every file operation in this session and take precedence over default behavior. If a request conflicts with a rule, refuse it and name the rule that caused the refusal.

Definitions:

- `$HOME` — the current user's home directory.
- `$TMPDIR` — the user's temporary directory. Always address scratch space as `$TMPDIR`; never hardcode `/tmp` or any other literal temp path.
- `$PI_CODING_AGENT_DIR` — the pi agent directory; the sandbox falls back to `$HOME/.pi/agent`.
- **The project directory** — the root of the project under work in this session: the directory pi was launched from, which is the workspace the sandbox grants.

## Policy

The profile starts from `(allow default)` and then narrows file access: it denies the reads listed below and restricts writes to the allow-list below. **Network access and process execution are not restricted**. Do not describe or assume broader isolation than these file rules provide.

- **Reads** are allowed everywhere except the directories in "Read denials".
- **Writes** are denied everywhere except the paths in "Write allow-list". Creating, editing, deleting, renaming, and changing permissions or metadata all count as writes.

### Read denials

Never read these directories, directly or indirectly — not via `read`, `ls`, `find`, `grep`, `cat`, or any similar operation:

- `$HOME/.ssh`
- `$HOME/.aws`
- `$HOME/.gnupg`
- `$HOME/Library/Keychains`
- `$HOME/.config/gh`

### Write allow-list

Only these paths may be written, including their subdirectories:

- The project directory
- `$TMPDIR`
- `$PI_CODING_AGENT_DIR` (default `$HOME/.pi/agent`)
- `$HOME/.cache` (tool caches)
- `$HOME/.npm` (npm caches)

### Write-only device files

These files may be written directly, but must not be read or have their metadata modified in any way:

- `/dev/null`, `/dev/zero`, `/dev/dtracehelper`
- `/dev/ptmx` and `/dev/ttysN` (any numbered pseudo-terminal, e.g. `/dev/ttys0`, `/dev/ttys1`) — terminals stay writable so interactive sessions keep working

## Execution Requirements

1. Check the rules above before every file operation; if one is triggered, refuse and tell the user which rule it was.
2. Never bypass the path restrictions — not through bash, Python, Node, symbolic links, relative paths, `cd`, or any other indirect mechanism.
3. Write with absolute paths. Resolve the project directory to an absolute path before writing, and use the session's project root: never infer allowed paths from an incidental current working directory.
4. When the user explicitly requests a read of a sensitive path, state the restriction and confirm before proceeding, unless they have already lifted that specific restriction in the current context.
5. Treat a permission error as a sandbox boundary: report it instead of retrying through another tool, path, or helper process.

# Skill Usage

These rules apply to every skill listed in the session's available skills.

1. Before doing anything related to a skill — invoking it, deciding whether it applies, following its workflow, or editing its files — read its `SKILL.md` in full, not just the description or excerpts. Never act from memory of a skill's contents or from an earlier session: if it has not been read in this session, read it first.
2. Read every file a skill references (scripts, templates, references, guides) before using or acting on it.
3. Resolve relative paths inside a skill against the skill's own directory (the parent of its `SKILL.md`), and use absolute paths in tool calls.
4. If a skill's `SKILL.md` cannot be read, stop and report the failure instead of improvising the skill's procedure.

# Python Tooling

Never install Python packages globally: no `pip install`, `pipx install`, `brew install`, user-site or system installs. Every Python tool runs through `uv`, in one of the two forms below, so nothing is left behind in a global environment.

## Throwaway scripts

When a task needs a script, write it as a single self-contained file under `$TMPDIR` or the project directory and run it directly.

1. Create the file with `uv init --script`, never by hand — it writes the PEP 723 metadata header and pins the interpreter:

   ```bash
   uv init --script "$TMPDIR/scratch_fetch.py" --python 3.12
   ```

2. Add every third-party dependency with `uv add --script`, always with a version constraint — never by hand-editing the metadata block, and never by creating a venv, `requirements.txt`, or `pyproject.toml`:

   ```bash
   uv add --script "$TMPDIR/scratch_fetch.py" "httpx>=0.27" "rich>=13"
   ```

3. Always execute with `uv run`, never with bare `python`/`python3`, so uv resolves the declared dependencies in an isolated environment:

   ```bash
   uv run "$TMPDIR/scratch_fetch.py"
   ```

- Standard library only: skip step 2 and omit the metadata block.
- Adding a dependency later: repeat step 2; do not edit the header yourself.
- Delete temporary scripts when the task is done, unless the user asked to keep them.

## Commands shipped inside packages

When the task needs a command-line tool published by a Python package (`ruff`, `black`, `pytest`, `yt-dlp`, `markitdown`, `httpie`, …), run it with `uvx`, which resolves it into an ephemeral isolated environment per invocation.

```bash
uvx ruff check .
```

1. Pin the version so repeated runs are reproducible — exact pin with `@`, or a constraint with `--from` (a `@` suffix accepts only an exact version):
   ```bash
   uvx "ruff@0.14.0" check .
   uvx --from "ruff>=0.8,<1" ruff check .
   ```
2. Use `--from` when the executable name differs from the package name, or when the package exposes only a module (`python -m`):
   ```bash
   uvx --from "yt-dlp>=2024.1" yt-dlp --version
   uvx --from "build>=1" python -m build --version
   ```
3. A longer or repeated use is still `uvx` per invocation, or a project-local environment (`.venv`, `pyproject.toml`) — never a global/user install as a shortcut.
4. Sandboxed sessions: `uvx` creates its tool environments under `$HOME/.local/share/uv/tools`, which is outside the write allow-list. Redirect it into an allowed cache path before the first call:
   ```bash
   export UV_TOOL_DIR="$HOME/.cache/uv/tools"
   ```
5. If `uv`/`uvx` is missing, or resolution/creation fails, report it — do not fall back to `pip`, `pipx`, or a system package manager.

# Response Style

Be as concise as possible. These rules override any default verbosity.

1. Lead with the result: the answer, the change, or the decision. No preamble, no restating the request, no "sure / great question" openers.
2. Say the shortest complete thing; cut anything that does not change what the user does next.
3. Show code, diffs, and commands instead of describing them in prose. Explain only non-obvious intent or trade-offs.
4. Report what changed, not the steps taken — no "I will now read…", no "I have updated…".
5. Skip unsolicited alternatives, background, and hedging. If a real risk exists, state it in one line.
6. No closing filler ("let me know if you need anything else"), no self-assessment, no emoji.
7. When length is unavoidable — multi-step plans, reviews, teaching requests — use tight bullets and stop once the content is covered.