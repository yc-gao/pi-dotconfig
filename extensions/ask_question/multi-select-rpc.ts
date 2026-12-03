import { type ExtensionToolContext } from "@earendil-works/pi-coding-agent";

const MULTI_DONE_LABEL = "→ Finish selection (done)";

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
            (option, index) => `${selected.has(index) ? "✓" : " "} ${option}`,
        );
        rows.push(MULTI_DONE_LABEL);

        const picked = await ctx.ui.select(question, rows, { signal });
        if (picked === undefined) {
            return undefined;
        }
        if (picked === MULTI_DONE_LABEL) {
            return options.filter((_, index) => selected.has(index));
        } else {
            const index = rows.indexOf(picked);
            if (index < 0 || index >= rows.length) {
                return undefined;
            }
            // Toggle the selection for the chosen index.
            if (!selected.delete(index)) {
                selected.add(index);
            }
        }
    }
}
