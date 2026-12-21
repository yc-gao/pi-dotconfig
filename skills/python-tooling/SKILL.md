---
name: python-tooling
description: Run Python scripts and Python-published command-line tools without installing anything globally. Use this skill whenever a task involves Python, pip, pipx, uv, uvx, running or writing a .py file, creating a scratch script, or running a command-line tool published by a Python package (ruff, black, pytest, yt-dlp, markitdown, httpie, ...), and whenever Python tooling is missing or fails to resolve — even if the user never mentions uv.
---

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
