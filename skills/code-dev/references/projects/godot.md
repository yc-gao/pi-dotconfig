# Godot Project Reference

Applies when `project.godot` sits at the project root. **Must** marks a hard constraint; all other guidance is a default preference. The layout below is a starting point for new work — where an existing project already has conventions, they win.

## Recommended Directory Structure

```text
res://                        # project root: authored files live here, persistent data does not
├── project.godot             # engine version, autoloads, input map, display and rendering settings
├── export_presets.cfg        # export targets and their per-platform settings
├── icon.svg                  # default project icon referenced by application/config/icon
├── .gitignore                # version-control exclusions
├── components/                # reusable scene + script pairs instantiated across many scenes
├── scenes/                   # scene files; each .tscn owns a node tree that scripts attach to
│   ├── main.tscn             # entry scene, referenced by application/run/main_scene in project.godot
│   ├── levels/               # level and world scenes, with their level-specific sub-scenes
│   └── ui/                   # screens, HUDs, menus, dialogs, and other Control-based scenes
├── scripts/                  # scripts that are not bound to a component scene
│   ├── autoloads/            # singletons, each registered under [autoload] in project.godot
│   ├── levels/               # scripts for scenes under scenes/levels/
│   └── ui/                   # scripts for scenes under scenes/ui/
├── assets/                   # imported source media, reached through scenes and resources, not code
│   ├── sprites/              # 2D textures, spritesheets, atlases, and animation frames
│   ├── audio/                # music and sound effects for AudioStreamPlayer nodes
│   ├── fonts/                # font files and their .import settings
│   └── shaders/              # .gdshader sources and shader include files
├── resources/                # custom Resource classes and .tres / .res data assets
└── addons/                   # third-party plugins, each with its own plugin.cfg
```

`.godot/` is generated editor state, which is why it is absent from the tree.

## Constraints

- **Must:** Do not commit `.godot/` — it is generated local editor state, not authored content.
- **Must:** Do not commit credentials or signing secrets; inspect `export_presets.cfg` and any other export configuration before committing.
- Ignore project-specific local export output rather than blanket patterns such as `*.pck` or every bundled binary, and first check whether the project versions those files on purpose.

## Design Preferences

- Store persistent user data under `user://`, and treat `res://` as read-only in exported builds unless the project's export setup explicitly supports writing there.
- Implement complex logic — anything with distinct modes, transitions, and per-mode behavior (player control, enemy AI, UI flows) — with a state machine instead of branching on flags inside `_process` / `_physics_process`. Start from this skill's templates in `scripts/state_machine/`: `state_machine.gd` and `state.gd`. Build states on their contract: each state extends `State` and implements `enter(previous)`, `exit()`, and `physics_update(delta)`; the owning node registers states with `add_state(name, state)`, switches with `transition_to(name)`, and calls `physics_update(delta)` each physics tick. Read the two template files before writing a variant of them rather than hand-rolling the pattern.

## Coding Habits

- Let the editor manage imported resources and generated metadata; hand-edit a generated file only when the task requires it.

## Anti-patterns

- Treating this layout as a reason to restructure an existing project.
- Editing third-party addon source for an unrelated task.
- Letting a pile of `bool` / `enum` mode flags and nested `if` / `match` branches stand in for a state machine where the logic has explicit states.
