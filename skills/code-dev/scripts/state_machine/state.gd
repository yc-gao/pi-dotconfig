class_name State
extends RefCounted
## Base class for a state handled by [StateMachine].
## `host` is the owning object (for example a player) and `state_machine`
## is the machine driving this state. Both are assigned by the machine.

var host
var state_machine: StateMachine


## Called when this state becomes the active state.
## `previous` is the name of the state that was active before, or &"" on startup.
func enter(_previous: StringName) -> void:
	pass

## Called when this state stops being the active state.
func exit() -> void:
	pass

## Called once per physics tick while this state is active.
func physics_update(_delta: float) -> void:
	pass
