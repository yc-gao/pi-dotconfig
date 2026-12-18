class_name StateMachine
extends Node
## Generic state machine. States are registered by name and driven explicitly
## by the owner calling [method physics_update] each physics tick.

signal state_changed(to: StringName, from: StringName)

var current_state_name: StringName = &""
var current_state: State = null

## Updates the active state for one physics tick, if a state is active.
func physics_update(delta: float) -> void:
	if current_state == null:
		return
	current_state.physics_update(delta)

## Transitions to the child state named `new_state_name`, invoking its lifecycle
## methods and emitting [signal state_changed]. Unknown states leave the machine unchanged.
func transition_to(new_state_name: StringName) -> void:
	var new_state := get_node_or_null(NodePath(new_state_name))
	if new_state == null:
		push_error("StateMachine: unknown state '%s'." % new_state_name)
		return

	var previous_state_name := current_state_name
	var previous_state := current_state

	if new_state_name == previous_state_name:
		return
	
	if previous_state != null:
		previous_state.exit()
	current_state_name = new_state_name
	current_state = new_state
	current_state.enter(previous_state_name)

	state_changed.emit(new_state_name, previous_state_name)
