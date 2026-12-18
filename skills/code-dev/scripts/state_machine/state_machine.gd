class_name StateMachine
extends Node
## Generic state machine. States are registered by name and driven explicitly
## by the owner calling [method physics_update] each physics tick.

signal state_changed(to: StringName, from: StringName)

var current_state_name: StringName = &""
var current_state: State = null

var _states: Dictionary[StringName, State] = {}


## Registers a state under `state_name`. Rejects null or duplicate registrations.
func add_state(state_name: StringName, state: State) -> void:
	if state == null:
		push_error("StateMachine: cannot add null state '%s'." % state_name)
		return
	if _states.has(state_name):
		push_error("StateMachine: state '%s' is already registered." % state_name)
		return
	_states[state_name] = state

## Switches to `state_name`, calling exit on the old state and enter on the new one.
## Unknown names are reported with push_error and leave the machine unchanged.
func transition_to(new_state_name: StringName) -> void:
	var previous_state_name := current_state_name
	var previous_state := current_state

	if new_state_name == previous_state_name:
		return
	var new_state := _states.get(new_state_name)
	if new_state == null:
		push_error("StateMachine: unknown state '%s'." % new_state_name)
		return
	
	if previous_state != null:
		previous_state.exit()
	current_state_name = new_state_name
	current_state = new_state
	current_state.enter(previous_state_name)

	state_changed.emit(new_state_name, previous_state_name)

## Delegates one physics tick to the active state. Safe before initialization.
func physics_update(delta: float) -> void:
	if current_state == null:
		return
	current_state.physics_update(delta)
