# Godot Project Reference

Applies when `project.godot` sits at the project root. The layout below is a recommended starting point, not a required migration target. Follow an existing project's established conventions unless the task calls for changing them. Rules marked **Must** are constraints; other guidance is a default preference.

## Recommended Directory Structure

```text
res://                        # project root; use user:// for persistent save data
├── project.godot             # engine version, autoloads, input map, display and rendering settings
├── export_presets.cfg        # export targets; inspect for credentials before committing
├── icon.svg
├── .gitignore                # ignore .godot/ and project-specific local export output
├── scenes/
│   ├── main.tscn             # entry scene, referenced by application/run/main_scene in project.godot
│   ├── levels/
│   └── ui/
├── components/               # reusable behavior shared across scenes
├── scripts/                  # scene-specific and other non-component scripts
|   ├── autoloads/            # singletons, each registered under [autoload] in project.godot
├── assets/
│   ├── sprites/
│   ├── audio/
│   ├── fonts/
│   └── shaders/
├── resources/                # custom Resource classes and .tres / .res data assets
└── addons/                   # third-party plugins, each with its own plugin.cfg
```

The tree is illustrative. `.godot/` is generated local editor state and is not part of the authored project layout.

### File roles

| Path | Authored | Notes |
|---|---|---|
| `project.godot` | yes, hand-edited only when needed | Settings are normally changed through the editor |
| `.godot/` | no | Generated import cache and editor state; do not edit or commit. Deleting it is generally safe, but the editor may need to regenerate it |
| `scenes/` | yes | A `.tscn` is the unit of composition; a node's behavior comes from its attached script |
| `components/` | yes | Reusable behavior shared across scenes |
| `scripts/` | yes | Scene-specific and other scripts that are not shared components |
| `scripts/autoloads/` | yes | Global singleton scripts or scenes; each must be registered under `[autoload]` in `project.godot` |
| `assets/` | yes | Source media; the editor may generate `.import` sidecars next to source files, while imported cache data is kept under `.godot/` |
| `resources/` | yes | Custom `Resource` classes and data-only `.tres` / `.res` assets |
| `addons/` | usually vendor | Avoid editing third-party plugin source unless the task concerns that plugin. Handle generated metadata according to the project's version-control conventions |
| `*.uid` files | generated | Godot 4.4+ may generate UID sidecars for scripts and scenes. Preserve and commit them when the project tracks them; follow the project's Godot version and existing convention |

### Default placement preferences

- Prefer grouping new scenes by role or theme (for example, `scenes/ui/` and `scenes/levels/`); follow the project's existing layout.
- Keep scene-specific scripts beside their scenes when that matches the project. Put behavior shared across scenes in the project's established shared-code location (for example, `components/`).
- If a project uses an `scripts/autoloads/` directory, register each global singleton in `[autoload]` in `project.godot`.
- Prefer a shared location for custom `Resource` classes and `.tres` / `.res` data assets (for example, `resources/`).
- Prefer grouping source media under a suitable assets directory; follow existing project conventions.
- Confirm with the user before adding a top-level directory only when doing so would expand the agreed task scope.

## Constraints

- **Must:** Do not commit `.godot/`; it contains generated local editor state.
- **Must:** Do not commit credentials or signing secrets. Inspect `export_presets.cfg` and other export configuration before committing.
- Prefer ignoring project-specific local export output over blanket patterns such as `*.pck` or all bundled binaries; first check whether the project intentionally versions those files.

## Best Practices

- Use `user://` for persistent user data. Treat `res://` as read-only in exported projects unless the project's export/runtime setup explicitly supports otherwise.
- Let the editor manage imported resources and generated metadata; do not hand-edit generated files unless the task specifically requires it.

## Anti-patterns

- Treating this example layout as a reason to restructure an existing project.
- Editing third-party addon source as part of an unrelated task.
