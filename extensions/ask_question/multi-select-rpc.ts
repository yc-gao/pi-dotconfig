/**
 * AskQuestion — multi-select for non-TUI modes.
 *
 * Repeatedly shows every option, marks the picked ones, and treats picking a
 * marked option again as unmarking it. Rows carry their index so a pick maps
 * back to exactly one option even when two options share the same text.
 */

import { type ExtensionToolContext } from "@earendil-works/pi-coding-agent";

import { forDisplay } from "./response.ts";
import { collectSelected, toggleSelection } from "./selection.ts";

/** Trailing row the loop uses to finish the dialog. */
const MULTI_DONE_LABEL = "→ Done";

/** Collapses whitespace so a trimmed or re-spaced echo still matches its row. */
function normalizeRow(row: string): string {
    return row.replace(/\s+/g, " ").trim();
}

export async function selectMultipleViaSelect(
    ctx: ExtensionToolContext,
    question: string,
    options: string[],
    signal?: AbortSignal,
): Promise<string[] | undefined> {
    const selected = new Set<number>();

    while (true) {
        if (signal?.aborted) {
            return undefined;
        }

        const rows = options.map(
            (option, index) => `${selected.has(index) ? "✓" : " "} ${index + 1}. ${forDisplay(option)}`,
        );
        rows.push(MULTI_DONE_LABEL);

        const picked = await ctx.ui.select(forDisplay(question), rows, { signal });
        if (picked === undefined) {
            return undefined;
        }
        // The bridge forwards whatever the client sent; anything but a string
        // is not a row and must not reach String methods.
        if (typeof picked !== "string") {
            return undefined;
        }
        if (normalizeRow(picked) === normalizeRow(MULTI_DONE_LABEL)) {
            return collectSelected(options, selected);
        }

        // Match the echoed row, tolerating a host that trims or re-spaces it.
        // Matching on the whole row (not on its leading number) keeps a title
        // echo, or an option label that itself starts with "N.", from binding
        // the pick to the wrong option.
        const normalized = rows.map(normalizeRow);
        const index = normalized.indexOf(normalizeRow(picked));
        if (index < 0 || index >= options.length) {
            // A host that answers with something other than one of the rows
            // would otherwise re-prompt forever, so treat it as a cancel.
            return undefined;
        }
        toggleSelection(selected, index);
    }
}
