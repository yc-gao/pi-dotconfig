/**
 * AskQuestion — selection helpers.
 *
 * A selection is a `Set` of option indices owned by each dialog; these two
 * functions read and toggle it, so both multi-select paths order and report
 * picks the same way.
 */

export function toggleSelection(selected: Set<number>, index: number): void {
    if (selected.has(index)) {
        selected.delete(index);
    } else {
        selected.add(index);
    }
}

/** Selected indices as values, in the original `options` order. */
export function collectSelected(options: string[], selected: Set<number>): string[] {
    return [...selected].sort((a, b) => a - b).map((index) => options[index]);
}
