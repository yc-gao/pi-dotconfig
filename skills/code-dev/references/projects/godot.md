# Godot Project Reference

Applies when `project.godot` sits at the project root. **Must** marks a hard constraint; all other guidance is a default preference.

## Recommended Directory Structure

```text
res://                        # project root: authored files live here, persistent data does not
├── project.godot             # engine version, autoloads, input map, display and rendering settings
├── export_presets.cfg        # export targets and their per-platform settings
├── icon.svg                  # default project icon referenced by application/config/icon
├── .gitignore                # version-control exclusions
├── addons/                   # third-party plugins, each with its own plugin.cfg
├── autoloads/                # singletons, each registered under [autoload] in project.godot
├── components/               # reusable scene + script pairs instantiated across many scenes; the script sits beside its .tscn
├── resources/                # .tres / .res data assets instantiated from custom Resource class scripts
├── scenes/                   # scene files; each .tscn owns a node tree that scripts attach to
│   ├── main.tscn             # entry scene, referenced by application/run/main_scene in project.godot
│   ├── levels/               # level and world scenes, with their level-specific sub-scenes
│   └── ui/                   # screens, HUDs, menus, dialogs, and other Control-based scenes
├── scripts/                  # scripts that are not bound to a component scene
│   ├── characters/           # scripts for character and entity scenes
│   ├── ui/                   # scripts for scenes under scenes/ui/
│   └── levels/               # scripts for scenes under scenes/levels/
├── assets/                   # imported source media, reached through scenes and resources, not code
│   ├── sprites/              # 2D textures, spritesheets, atlases, and animation frames
│   ├── audio/                # music and sound effects for AudioStreamPlayer nodes
│   ├── fonts/                # font files and their .import settings
│   └── shaders/              # .gdshader sources and shader include files
└── tests/                    # automated test scripts, scenes, and fixtures
```

`.godot/` is generated editor state, which is why it is absent from the tree.

Scene and script files are `snake_case` (`main.tscn`, `state_machine.gd`); node names inside scenes are PascalCase (see [Node Structure](#node-structure)), and `class_name` is PascalCase with one class per file.

## Design Preferences

Defaults, not rules: reach for them when nothing in the requirement or an existing project convention forces another choice — an established convention wins where one exists, and breaking a default is a suggestion in review, not a blocker.

### Node Structure

**When to use it.** Any gameplay scene with an entity that must be seen, collide, and be driven — player, enemy, NPC, projectile, pickup, interactive prop. Group the entity root's children by role so each concern can be transformed, enabled or replaced on its own; a flat list of nodes under the root does not scale past the first feature.

**2D reference** — a kinematic character; the same tree covers static, trigger and physics-driven bodies, which differ only in the body type (`StaticBody2D`, `Area2D`, `RigidBody2D`):

```text
World (Node2D)                   # scene root: owns the view; the entity is one child among the scene's content
├── Player (CharacterBody2D)     # the host: owns movement and the methods its states call
│   ├── CollisionShape2D         # the body shape
│   ├── Visual                   # Node2D grouping the drawable, its animations and effects
│   │   ├── Sprite2D             # the drawable
│   │   ├── AnimationPlayer      # optional: root_node stays ".." (Visual); see Animation
│   │   └── Effects              # optional: particles, trails, hit-flash overlays
│   ├── Hitboxes (Node2D)        # optional: what this entity deals; one Area2D per skill or attack
│   │   ├── Melee (Area2D)
│   │   │   └── CollisionShape2D
│   │   └── Dash (Area2D)
│   │       └── CollisionShape2D
│   ├── Hurtbox (Area2D)         # optional: what this entity takes
│   │   └── CollisionShape2D
│   └── StateMachine             # child node with state_machine.gd; states are its children
│       ├── Idle
│       ├── Run
│       └── Jump
└── Camera2D                     # sibling of the entity; see Camera
```

**3D reference** — the same roles, every node swapped for its 3D counterpart:

```text
World (Node3D)                   # scene root: owns the view
├── Player (CharacterBody3D)     # the host
│   ├── CollisionShape3D
│   ├── Visual
│   │   ├── Node3D               # model root: MeshInstance3D, Skeleton3D, imported scene
│   │   ├── AnimationPlayer      # optional: root_node stays ".." (Visual); see Animation
│   │   └── Effects
│   ├── Hitboxes (Node3D)        # optional: what this entity deals; one Area3D per skill or attack
│   │   ├── Melee (Area3D)
│   │   │   └── CollisionShape3D
│   │   └── Dash (Area3D)
│   │       └── CollisionShape3D
│   ├── Hurtbox (Area3D)
│   │   └── CollisionShape3D
│   └── StateMachine
│       ├── Idle
│       ├── Run
│       └── Jump
└── Camera3D                     # sibling of the entity; see Camera
```

**Rules.**

- The entity root *is* the physics body its movement model needs — `CharacterBody2D`/`CharacterBody3D` for scripted movement, `RigidBody*` for simulation-driven, `StaticBody*` for level geometry, `Area*` for triggers that only detect overlap. Never a bare `Node2D`/`Node3D` with a body child, because velocity and `move_and_slide()` belong to the body.
- Visual and the body's collision shape are separate siblings: animating, flipping or tinting `Visual` must never move a shape, and disabling a shape must never hide the sprite. Runtime code reaches the pieces through exported or `@onready` node references (`@onready var visual: Node2D = $Visual`), never by assuming a child order; gameplay logic lives on the host or its states, never on the sprite or shape node.
- `Visual` owns the presentation interface — `visual.play_animation(&"run_right")`, plus tint and effect helpers — callable directly to show a visual effect; direction is encoded in the animation name instead of a separate flip. The host (`Player`) derives the direction from velocity (the sign of `velocity.x`) and passes the directional name to `Visual`, and exposes behavior-level interfaces — `host.fire_attack()`, `host.fire_jump()` — that carry the interaction and other gameplay tasks (enabling the hitbox, dealing damage, spawning effects), delegating only the visual side to `Visual`'s interface, never reaching into the sprite or animation player.
- Keep the body shape and the combat boxes apart: the entity root's `CollisionShape2D`/`CollisionShape3D` answers "where can this thing walk", `Hitbox`/`Hurtbox` areas answer "what can hit or be hit by what" through collision layers and masks. A single shape reused for both couples damage tuning to movement tuning. A shape only registers with its direct parent body or area, so it never sits under a plain grouping node — toggle body collision on the shape's `disabled` flag, and an area's on `monitoring` / `monitorable`.
- Group hitboxes when the entity has more than one attack: a plain `Hitboxes` (`Node2D`/`Node3D`) holds one `Area2D`/`Area3D` per skill or attack, each named after it (`Melee`, `Dash`, `Projectile`) and each with its own `CollisionShape*` as a direct child. The group node is plain — never give it a shape — and `Hurtbox` stays a direct sibling of the host rather than inside `Hitboxes`, since it answers a different question ("what can this entity be hit by") and there is usually one per entity. Enable the per-skill area through `monitoring` / `monitorable` as its state turns active instead of resizing a single shared hitbox.
- The camera is a sibling of the entity under the scene root, never a child of the entity — see [Camera](#camera).
- Names are PascalCase, unique among siblings, and singular; the `StateMachine` and its state nodes keep the placement shown above — see [State Machine](#state-machine).
- Never mix node dimensions inside one tree: 2D scenes use `Node2D`/`*2D` nodes, 3D scenes use `Node3D`/`*3D` nodes, and the two only meet across a `SubViewport` or `CanvasLayer` boundary.

### State Machine

**When to use it.** Logic with distinct modes, transitions, and per-mode behavior — player control (idle / run / jump / attack), enemy AI (patrol / chase / attack), UI flows (menu / settings / loading), tool or weapon modes, turn or dialogue sequencing. Use it instead of branching on `bool` / `enum` flags inside `_process` / `_physics_process`: each mode's behavior lives in its own state, and every transition is explicit rather than scattered across nested `if` / `match`. One mode with no transitions needs none.

**Code references** — templates ship with this skill, relative to the skill directory:

| File | Role |
|---|---|
| `scripts/state_machine/state.gd` | base class for a single state |
| `scripts/state_machine/state_machine.gd` | registry and driver for the states |

Read both before writing a variant rather than hand-rolling the pattern.

**Placement** — the `StateMachine` is a direct child of the host and each state a descendant of the machine, named exactly as its state name relative to the machine (see the [Node Structure](#node-structure) trees). The machine enumerates its `State` descendants recursively, so states may sit directly under the machine or inside a grouping node.

**Rules.**

- **A state switches mode by calling the machine.** `state_machine.transition_to(&"run")` runs the old state's `exit()`, the new state's `enter(previous)` and emits `state_changed`; a transition to the current state is a no-op. No host wrapper, no signal relay, and nothing outside `transition_to()` assigns `current_state_name` / `current_state`.
- **Each state handles the input it cares about.** The host forwards `_unhandled_input(event)` to `state_machine.handle_input(event)`, which passes it to the active state's `handle_input(event)`; states never register input handlers of their own. Discrete events (press/release, UI actions) go through `handle_input()` and are consumed with `get_viewport().set_input_as_handled()`; continuous axes are polled in `physics_update()`.
- **The host ticks the machine.** `_physics_process(delta)` calls `state_machine.physics_update(delta)`, which forwards the tick to the active state; the machine has no `_physics_process` of its own.
- **Group related states under a plain `Node` when a machine grows large.** A category node (`Normal`, `Combat`) is a plain `Node` — never a `State`, never the host, no script, no logic — that only sorts states; the machine walks its subtree recursively, so the states inside are found and wired like any other. The state's name is then its path relative to the machine, and that path is what goes to `transition_to()`, into `current_state_name` and into `enter(previous)`: `state_machine.transition_to(&"Move/Idle")`. Names stay PascalCase and unique across the whole machine, and grouping changes nothing about transitions — only `transition_to()` still swaps the active state. Keep one `StateMachine` per host subtree: group states under `Node`s and never nest another `StateMachine`, whose states the outer machine would claim as its own.

```
└── StateMachine
    ├── Normal                # plain Node: category only
    │   ├── Idle
    │   └── Run
    └── Combat
        └── Attack
```

- **States drive the host through behavior-level interfaces.** A state acts by calling the host's behavior methods — `host.fire_attack()`, `host.fire_jump()` — which the host implements; each carries the interaction and other gameplay tasks (enabling a hitbox, dealing damage, spawning effects) and delegates the visual side to `Visual`'s interface. States call `host.<method>(...)` and never reach into `Visual/Sprite2D` (or `AnimatedSprite2D`), `AnimationPlayer`, `Hitbox` / `Hurtbox` or any other descendant by path, nor need `get_parent()` — see [Animation](#animation).

```gdscript
extends State
## Idle: stands still until a movement axis or the jump action arrives.

func handle_input(event: InputEvent) -> void:
	if event.is_action_pressed(&"jump"):
		get_viewport().set_input_as_handled()
		state_machine.transition_to(&"Jump")

func physics_update(_delta: float) -> void:
	var direction := Input.get_vector(&"move_left", &"move_right", &"move_up", &"move_down")
	if direction != Vector2.ZERO:
		state_machine.transition_to(&"Run")
```

### Animation

**When to use it.** Anything whose appearance changes over time — frames, `modulate`, offsets, squash, effects. `AnimationPlayer` is the single driver: one animation per named action, authored in the scene or an `AnimationLibrary`, started through `Visual`'s interface. A one-off procedural value (a single fade, a shake computed in code) may stay in code; anything reused or timed across several properties belongs in an animation. Add an `AnimationTree` only where poses must blend.

**Rules.**

- **The `AnimationPlayer` sits under `Visual` and animates only `Visual` and its children.** Its `root_node` stays at the default `..`, so tracks address the nodes inside `Visual` and `Visual` itself — frames/texture, offset, `modulate`, shader parameters — never the body's position, velocity or `CollisionShape`, and never gameplay: an animation ends, it does not decide what the entity does next. No method-call tracks, and only project-authored animations.
- **A hitbox that must track the animation is animated by the same `AnimationPlayer`.** When an attack's hitbox moves with the animation — a sword swing, a dash trail, a stomp — author the hitbox's position (and shape, when it grows or shrinks) as tracks of the animation instead of moving it in code, so the hitbox stays in lockstep with the visual. The `AnimationPlayer` may reach a hitbox outside `Visual` with a relative track path such as `../Hitboxes/Melee`; enable and disable it in the same animation with a `monitoring` / `monitorable` track, so the hitbox switches on and off exactly in step with the animation rather than by gameplay code.
- **`Visual` owns playback.** `Visual` holds the `AnimationPlayer` reference and exposes `visual.play_animation(animation_name)` to the host. `play_animation()` starts a different animation from the beginning and restarts a finished one-shot, but leaves an animation that is already playing alone, so entering a state does not restart a loop.
- **One animation per action, named `snake_case`, with direction in the name.** `idle`, `run_right` / `run_left`, `jump`, `attack`; where an action differs by direction, encode it as a `_left`/`_right` (or `_up`/`_down`) suffix instead of a separate flip. The host computes the directional name from velocity and passes it to `Visual`. Loop mode is authored per animation: `Animation.LOOP_LINEAR` for idle and run, `Animation.LOOP_NONE` for jump and attack.
- **Completion is forwarded, not polled.** `Visual` connects `animation_player.animation_finished` once and re-emits it; the host connects that signal to `state_machine.handle_animation_finished(animation_name)`, which passes it to the active state's `animation_finished(animation_name)`. The state decides what the end means — typically `state_machine.transition_to(&"Idle")`. Looping animations never emit the signal.
- **A sprite sheet may use `AnimatedSprite2D` under `Visual`.** Keep its `playing` off (no `autoplay`) and drive its `frame` with a value track, so the `AnimationPlayer` owns the timing; nothing calls `AnimatedSprite2D.play()`. Otherwise use `Sprite2D` with a `texture` track.

```gdscript
# on Visual — owns playback and re-emits completion
@onready var animation_player: AnimationPlayer = $AnimationPlayer

signal animation_finished(animation_name: StringName)

func _ready() -> void:
	animation_player.animation_finished.connect(_on_animation_finished)

func play_animation(animation_name: StringName) -> void:
	if animation_player.current_animation != animation_name or not animation_player.is_playing():
		animation_player.play(animation_name)

func _on_animation_finished(animation_name: StringName) -> void:
	animation_finished.emit(animation_name)
```

```gdscript
# on the host (Player) — behavior interfaces delegate the visual side to Visual
@onready var visual: Visual = $Visual
@onready var state_machine: StateMachine = $StateMachine

func _ready() -> void:
	visual.animation_finished.connect(state_machine.handle_animation_finished)

func fire_attack() -> void:
	# interaction: enable the hitbox, deal damage, spawn effects...
	visual.play_animation(&"attack")

func fire_jump() -> void:
	visual.play_animation(&"jump")
```

```gdscript
extends State
## Attack: plays a one-shot and returns to Idle when it ends.

func enter(_previous: StringName) -> void:
	host.fire_attack()

func animation_finished(animation_name: StringName) -> void:
	if animation_name == &"attack":
		state_machine.transition_to(&"Idle")
```

### Camera

**When to use it.** Any scene with a viewpoint — gameplay, cutscenes, menus, attract/demo loops. The camera is **always** a direct child of the scene root — never a child of the followed object, an autoload or a globally shared node — so it inherits nothing from the target's transform and lives and dies with its scene. To follow a target it reads the target's global position through an exported reference rather than parenting itself to it. Exactly one camera is current in a viewport at a time, switched with `make_current()`; several enabled cameras in one viewport are a defect.

**Modes.** Separate follow and demo behavior, and pick between them with states:

- **Follow mode** — tracks a target (player, vehicle, cursor) with smoothing/damping, optional drag margins, and `limit_*` bounds. Sample the target and update the camera in `_physics_process` when the target moves there, otherwise the camera lags or jitters against `CharacterBody2D` motion.
- **Demo / cinematic mode** — a scripted path or fixed framing: waypoints, `Path2D` + `PathFollow2D`, zoom/pan keyframes driven by `AnimationPlayer` or a `Tween`, with no live target. Enter it on demo or attract states and hand control back on exit.

A camera state machine (same pattern as [State Machine](#state-machine), hosted on the camera node) or the host's own states tell the camera which mode to be in — the camera does not inspect gameplay flags to guess. Gameplay code never chases the viewport's camera node (e.g. calling `get_viewport().get_camera_2d()` from unrelated scripts); the scene that owns the camera talks to it directly.

### Input Mapping

**When to use it.** Any project with player-facing controls — remappable keys are a player expectation, and a control scheme authored only in `project.godot`'s `[input]` section is frozen at export time. Route action registration and rebinding — the `InputMap` side — through an autoload singleton instead of touching `InputMap` from gameplay code.

**How it works.** The autoload (e.g. `InputManager`) owns the action names and the default bindings, and coordinates registering, loading and persisting them:

- Register actions in the autoload at startup with `InputMap.add_action()` / `InputMap.action_add_event()`; `[input]` in `project.godot` is the shipped default bindings — loaded at runtime but frozen at export — while the autoload owns registration and the player's persisted overrides win. Keep action names as constants in the autoload instead of repeating string literals across scenes.
- Load player overrides from a `ConfigFile` under `user://` during the autoload's `_ready()`, and write back when a binding changes.
- Replace a binding with `InputMap.action_erase_events()` followed by `action_add_event()`, so repeated rebinding never accumulates duplicate events.
- Gameplay code reads actions through `Input.is_action_pressed()` and friends with the agreed action names — never by hard-coding a key or scancode.

### Persistent Data

Store persistent user data under `user://`, and treat `res://` as read-only in exported builds unless the project's export setup explicitly supports writing there.

## Anti-patterns

**Must — hard constraints.**

- **Must:** Do not commit `.godot/` — it is generated local editor state, not authored content.
- **Must:** Do not commit credentials or signing secrets; inspect `export_presets.cfg` and any other export configuration before committing.

**Node Structure.**

- Hard-coding collision layers and masks as raw bitmask integers instead of naming the layers in Project Settings and setting them through the named helpers — see [Node Structure](#node-structure).

**Project hygiene.**

- Writing a blanket ignore pattern such as `*.pck` for every bundled binary instead of checking whether the project versions those files on purpose and ignoring only its local export output.
- Editing third-party addon source for an unrelated task.
