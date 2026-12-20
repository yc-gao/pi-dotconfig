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

## Design Preferences

These are defaults rather than rules: reach for them when nothing in the requirement or the existing project forces another choice, and let an established project convention win where one exists. Breaking one is a suggestion in review, not a blocker.

### Persistent Data

Store persistent user data under `user://`, and treat `res://` as read-only in exported builds unless the project's export setup explicitly supports writing there.

### Input Mapping

**When to use it.** Any project with player-facing controls — remappable keys are a player expectation, and a control scheme authored only in `project.godot`'s `[input]` section is frozen at export time. Route input mapping and related settings (rebinding, saving, applying) through an autoload singleton rather than calling `Input` or `InputMap` directly from gameplay code.

**How it works.** The autoload (e.g. `InputManager`) owns the action names and the default bindings, and coordinates registering, loading and persisting them:

- Register actions in the autoload at startup with `InputMap.add_action()` / `InputMap.action_add_event()`; `[input]` in `project.godot` is only an editor-time placeholder and is not the source of truth for what the player gets. Keep action names as constants in the autoload instead of repeating string literals across scenes.
- Load player overrides from a `ConfigFile` under `user://` during the autoload's `_ready()`, and write back when a binding changes.
- Replace a binding with `InputMap.action_erase_events()` followed by `action_add_event()`, so repeated rebinding never accumulates duplicate events.
- Gameplay code reads actions through `Input.is_action_pressed()` and friends with the agreed action names — never by hard-coding a key or scancode.
- Keep remappable state in `user://` only; `res://` defaults stay read-only for exported builds.

### State Machine

**When to use it.** Any logic with distinct modes, transitions, and per-mode behavior — player control (idle / run / jump / attack), enemy AI (patrol / chase / attack), UI flows (menu / settings / loading), tool or weapon modes, turn or dialogue sequencing. Reach for it instead of branching on `bool` / `enum` flags inside `_process` / `_physics_process`: each mode's behavior lives in its own state, and the transitions are explicit instead of scattered across nested `if` / `match`. Logic with one mode and no transitions does not need one.

**Code references** — templates ship with this skill, relative to the skill directory:

| File | Role |
|---|---|
| `scripts/state_machine/state.gd` | base class for a single state |
| `scripts/state_machine/state_machine.gd` | registry and driver for the states |

Read both template files before writing a variant of them rather than hand-rolling the pattern.

**Reference node structure** — the machine is a child of the object it drives, and each state is a child of the machine named by its state name:

```text
Player (CharacterBody2D)     # the host: implements the state machine's host-side methods
├── StateMachine             # child node with state_machine.gd; transition_to() looks states up by name
│   ├── Idle                 # one child per state, named as passed to transition_to()
│   ├── Run
│   └── Jump
├── Sprite2D
└── CollisionShape2D
```

## Anti-patterns

- **Must:** Do not commit `.godot/` — it is generated local editor state, not authored content.
- **Must:** Do not commit credentials or signing secrets; inspect `export_presets.cfg` and any other export configuration before committing.
- Writing a blanket ignore pattern such as `*.pck` for every bundled binary instead of checking whether the project versions those files on purpose and ignoring only its local export output.
- Hard-coding key or button bindings in gameplay code, or treating `project.godot`'s `[input]` section as the only place controls are defined — the player cannot rebind.
- Editing third-party addon source for an unrelated task.
- Branching on `bool` / `enum` flags inside `_process` / `_physics_process` where the logic has explicit states — see [State Machine](#state-machine).
