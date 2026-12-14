# File Access and Write Restrictions

These rules restate the macOS `sandbox-exec` profile that `bin/pi-sandboxed` generates (run `pi-sandboxed --print` to see the effective profile). The sandbox enforces them at the OS level, so a violation fails with a permission error: these are hard boundaries, not conventions. They govern every file operation in this session and take precedence over default behavior. If a request conflicts with a rule, refuse it and name the rule that caused the refusal.

Definitions:

- `$HOME` — the current user's home directory.
- `$TMPDIR` — the temporary directory specified by the current process environment; use its actual value and never guess or substitute a conventional path.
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
- `$HOME/.local/share/uv` (uv caches)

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