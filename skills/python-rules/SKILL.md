---
name: python-rules
description: Run Python scripts and Python-published CLI tools without installing anything globally. Use this skill whenever a task involves python, pip, pipx, uv, uvx, writing or running a .py file, creating a scratch script, or running a command-line tool published by a Python package (ruff, black, pytest, yt-dlp, markitdown, httpie, ...), and whenever Python tooling is missing or fails to resolve — even if the user never mentions uv.
---

## Throwaway scripts

Write a task script as a single self-contained file under `$TMPDIR` or the project directory.

1. Create it with `uv init --script`, which writes the PEP 723 metadata header and pins the interpreter:
   ```bash
   uv init --script "$TMPDIR/scratch_fetch.py" --python 3.12
   ```
2. Add third-party dependencies with `uv add --script` and a version constraint — never edit the metadata block by hand or create a venv, `requirements.txt`, or `pyproject.toml`:
   ```bash
   uv add --script "$TMPDIR/scratch_fetch.py" "httpx>=0.27" "rich>=13"
   ```
3. Run it with `uv run`, never bare `python`/`python3`, so uv resolves the declared dependencies in an isolated environment:
   ```bash
   uv run "$TMPDIR/scratch_fetch.py"
   ```

- Standard library only: skip step 2.
- Add dependencies later with step 2; leave the header untouched.
- Delete temporary scripts when done unless the user asks to keep them.

## Commands shipped inside packages

Run a CLI tool published by a Python package (`ruff`, `black`, `pytest`, `yt-dlp`, `markitdown`, `httpie`, …) with `uvx`, which resolves it into an ephemeral isolated environment per invocation:

```bash
uvx ruff check .
```

1. Pin the version for reproducibility — exact with `@`, or a range with `--from` (`@` takes only an exact version):
   ```bash
   uvx "ruff@0.14.0" check .
   uvx --from "ruff>=0.8,<1" ruff check .
   ```
2. Use `--from` when the executable name differs from the package name or the package exposes only a module (`python -m`):
   ```bash
   uvx --from "yt-dlp>=2024.1" yt-dlp --version
   uvx --from "build>=1" python -m build --version
   ```
3. If `uv`/`uvx` is missing or resolution fails, report it — do not fall back to `pip`, `pipx`, or a system package manager.
