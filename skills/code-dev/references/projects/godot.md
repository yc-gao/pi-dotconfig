# Godot Project Reference

Applies when `project.godot` sits at the project root. Only the directory structure is written so far; constraints, best practices and anti-patterns are placeholders, and a section that is not written imposes no rule.

## Directory Structure

```text
res://                        # project root; runtime paths are res:// (read-only in exports) or user:// (save data)
├── project.godot             # engine version, autoloads, input map, display and rendering settings
├── export_presets.cfg        # export targets; may hold signing keys, check before committing
├── icon.svg
├── .gitignore                # must ignore .godot/ and export output (build/, *.pck, bundled binaries)
├── .godot/                   # generated import cache and editor state — never edited, never committed
├── scenes/
│   ├── main.tscn             # entry scene, referenced by application/run/main_scene in project.godot
│   ├── levels/
│   └── ui/
├── autoloads/                # singletons, each registered under [autoload] in project.godot
├── components/               # reusable behavior shared across scenes
├── scripts/                  # scene-specific and other non-component scripts
├── assets/
│   ├── sprites/
│   ├── audio/
│   ├── fonts/
│   └── shaders/
├── resources/                # custom Resource classes and .tres / .res data assets
└── addons/                   # third-party plugins, each with its own plugin.cfg
```

### File roles

| Path | Authored | Notes |
|---|---|---|
| `project.godot` | yes, hand-edited only when needed | Settings are normally changed through the editor |
| `.godot/` | no | Fully regenerated; deleting it is safe, editing it is not |
| `scenes/` | yes | A `.tscn` is the unit of composition; a node's behavior comes from its attached script |
| `autoloads/` | yes | Global singleton scripts or scenes; each must be registered under `[autoload]` in `project.godot` |
| `components/` | yes | Reusable behavior shared across scenes |
| `scripts/` | yes | Scene-specific and other scripts that are not shared components |
| `assets/` | yes | Imported media plus the `.import` sidecar files the editor generates next to them |
| `resources/` | yes | Custom `Resource` classes and data-only `.tres` / `.res` assets |
| `addons/` | vendor | Also holds `*.uid` / `*.import` files; treat as read-only unless the task is the plugin |
| `*.uid` files | generated, committed | Godot 4.4+ writes one per script and scene; they must travel with the file |

### Placement rules

- New scenes go under the theme they belong to (`scenes/ui/`, `scenes/levels/`), not in the root.
- A script lives beside the scene that uses it only when it belongs to no shared component; shared behavior goes in the top-level `components/`.
- Global state goes in `autoloads/` and is registered in `project.godot` — a script placed there but not registered is dead weight.
- Custom `Resource` classes and `.tres` / `.res` data assets go in the top-level `resources/`.
- Imported media goes under `assets/<kind>/`, never beside scenes.
- New top-level directories are a scope decision to raise in Stage 1, not something to add mid-diff.

## Constraints

Not yet written.

## Best Practices

Not yet written.

## Anti-patterns

Not yet written.
