class_name StateMachine
extends Node
## Generic state machine. States are child nodes named by state name and driven
## explicitly by the host calling [method physics_update] each physics tick.

signal state_changed(to: StringName, from: StringName)

var host: Node

var current_state_name: StringName = &""
var current_state: State = null

## Takes the parent node as host and wires every child state to it.
func _ready() -> void:
	host = get_parent()
	for child in find_children("*", "State", true, false):
		if child is State:
			child.host = host
			child.state_machine = self

## Updates the active state for one physics tick, if a state is active.
func physics_update(delta: float) -> void:
	if current_state == null:
		return
	current_state.physics_update(delta)

## Forwards an input event to the active state, if a state is active.
func handle_input(event: InputEvent) -> void:
	if current_state == null:
		return
	current_state.handle_input(event)

## Forwards the end of a one-shot animation to the active state, if a state is active.
func handle_animation_finished(animation_name: StringName) -> void:
	if current_state == null:
		return
	current_state.animation_finished(animation_name)

## Transitions to the child state named `new_state_name`, invoking its lifecycle
## methods and emitting [signal state_changed]. Unknown states leave the machine unchanged.
func transition_to(new_state_name: StringName) -> void:
	var new_state := get_node_or_null(NodePath(new_state_name)) as State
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
