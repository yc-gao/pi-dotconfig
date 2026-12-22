class_name State
extends Node
## Base class for a state node handled by [StateMachine]. A state lives as a
## child node of the machine and is named by its state name. `host` is the
## owning object (for example a player) and `state_machine` is the machine
## driving this state; both are assigned by the machine.

var host
var state_machine: StateMachine


## Called when this state becomes the active state.
## `previous` is the name of the state that was active before, or &"" on startup.
func enter(_previous: StringName) -> void:
	pass

## Called when this state stops being the active state.
func exit() -> void:
	pass

## Called for each input event the host forwards while this state is active.
## Override to handle the inputs this state cares about and ignore the rest;
## call `get_viewport().set_input_as_handled()` when the event is consumed.
func handle_input(_event: InputEvent) -> void:
	pass

## Called when the host forwards the end of a one-shot animation, with the
## animation's name. Override to react to the animations this state plays.
func animation_finished(_animation_name: StringName) -> void:
	pass

## Called once per physics tick while this state is active.
func physics_update(_delta: float) -> void:
	pass
