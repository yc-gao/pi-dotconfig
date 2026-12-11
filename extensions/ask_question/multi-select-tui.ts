// TODO: review
import { type ExtensionToolContext } from "@earendil-works/pi-coding-agent";

import { MultiSelectComponent } from "./multi-select-component.ts";

export async function selectMultipleViaCustom(
    ctx: ExtensionToolContext,
    question: string,
    options: string[],
    signal?: AbortSignal,
): Promise<string[] | undefined> {
    return ctx.ui.custom<string[] | undefined>(
        (tui, theme, keybindings, done) => {
            // `ctx.ui.custom` takes no `signal`, so dismissal on abort is
            // wired here the way `select`/`input` do it internally.
            const onAbort = () => done(undefined);
            signal?.addEventListener("abort", onAbort, { once: true });
            const finish = (value: string[] | undefined) => {
                signal?.removeEventListener("abort", onAbort);
                done(value);
            };

            return new MultiSelectComponent({ question, options, tui, theme, keybindings, finish });
        },
        { blocked: { kind: "question", message: question } },
    );
}
