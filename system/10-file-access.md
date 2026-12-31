# File Access and Write Restrictions

This document defines the rules governing file access and writes. They are hard boundaries, not conventions, and take precedence over any default behavior. On macOS, `bin/pi-sandboxed` enforces the Sandbox Policy at the OS level by running pi under a generated `sandbox-exec` profile (or a custom profile supplied with `--profile`); violating an enforced read or write rule fails with a permission error. Run `pi-sandboxed --print` to print the effective profile — the generated one, or the file given with `--profile` — without launching pi. The Other Preferences section is not enforced by that profile.

## Sandbox Policy

The profile starts from `(allow default)` and narrows file access only. **Network access and process execution are not restricted**; do not describe or assume broader isolation than these rules provide.

- **Reads** — allowed everywhere except the directories denied under [Read denials](#read-denials).
- **Writes** — allowed only under the paths listed in [Write allow-list](#write-allow-list). Creating, editing, deleting, renaming, and changing permissions or metadata all count as writes.

### Definitions

- `$HOME` — the current user's home directory, resolved to its canonical path.
- `$TMPDIR` — the temporary directory specified by the current process environment (default `/tmp` when unset), resolved to its canonical path; use its actual value and never guess or substitute a conventional path.
- `$PI_CODING_AGENT_DIR` — the pi agent directory, resolved to its canonical path; the sandbox falls back to `$HOME/.pi/agent`.
- **The project directory** — the working directory from which `pi-sandboxed` is invoked, resolved to its physical path; this is the workspace the sandbox grants.

### Read denials

Never read these directories, directly or indirectly — not via `read`, `ls`, `find`, `grep`, `cat`, or any similar operation:

- `$HOME/.ssh`
- `$HOME/.aws`
- `$HOME/.gnupg`
- `$HOME/Library/Keychains`
- `$HOME/.config/gh`

### Write allow-list

Only these paths may be written to, including their subdirectories:

- The project directory
- `$TMPDIR`
- `$PI_CODING_AGENT_DIR`
- `$HOME/.cache` (tool caches)
- `$HOME/.npm` (npm caches)
- `$HOME/.local`

### Write-only device files

The sandbox permits direct writes to these files, but they must not be read or have their metadata changed in any way:

- `/dev/null`, `/dev/zero`, `/dev/dtracehelper`
- `/dev/ptmx` and `/dev/ttysN` (any numbered pseudo-terminal, e.g. `/dev/ttys0`, `/dev/ttys1`) — terminals stay writable so interactive sessions keep working

The profile only carves out writes to these files; it does not deny reading them. The prohibition on reading them or changing their metadata is an instruction-level usage rule, not a sandbox-enforced boundary.

## Other Preferences

Not enforced by the sandbox profile — these are behavioral rules, and violating them does not necessarily fail with a permission error.

Never scan `$HOME` recursively (for example, `find "$HOME"`): touching locations such as `~/Library/Photos`, `~/Library/Reminders`, or `~/Library/Calendars` triggers macOS permission prompts for Photos, Reminders, and other applications. Non-recursive operations such as `ls "$HOME"` are fine; the restriction applies to recursive traversal (`find`, `grep -r`, `rg`, etc.) rooted at `$HOME`. Limit traversal to the specific directories you need — start from `~/.npm`, `$TMPDIR`, or the project directory, or use package-manager commands such as `npm view` / `npm pack` instead of searching the filesystem.
