/**
 * ask_question tool entry point: the parameter schema, the tool registration
 * and the branch that picks a multi-select implementation for the current mode.
 *
 * - types.ts               result and request shapes, owned by response.ts
 * - response.ts            answer formatting, display sanitising, result builders
 * - selection.ts           helpers over a Set of option indices
 * - multi-select-tui.ts    checkbox list rendered through ctx.ui.custom
 * - multi-select-rpc.ts    repeated ctx.ui.select loop for non-TUI modes
 */

import { type ExtensionAPI, type ExtensionToolContext } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

import { selectMultipleViaSelect } from "./multi-select-rpc.ts";
import { selectMultipleViaCustom } from "./multi-select-tui.ts";
import { buildCancelledResult, buildOkResult } from "./response.ts";

export const AskQuestionParams = Type.Object({
    question: Type.String({ description: "The question to ask the user." }),
    type: Type.Union([
        Type.Literal("text", { description: "Free-text input." }),
        Type.Literal("single", { description: "Single-select choice." }),
        Type.Literal("multi", { description: "Multi-select choice: zero or more of `options`." }),
    ], {
        description:
            "Kind of answer to collect: `text` for free-text input, `single` to pick one of `options`, " +
            "`multi` to pick any number of `options`, including none.",
    }),
    options: Type.Optional(
        Type.Array(Type.String(), {
            description:
                "Choices to show the user. Required (non-empty) when `type` is `single` or `multi`; unused for `text`.",
        }),
    ),
});

async function selectMultiple(
    ctx: ExtensionToolContext,
    question: string,
    options: string[],
    signal?: AbortSignal,
): Promise<string[] | undefined> {
    if (ctx.mode === "tui") {
        return selectMultipleViaCustom(ctx, question, options, signal);
    }
    return selectMultipleViaSelect(ctx, question, options, signal);
}

export default function (pi: ExtensionAPI) {
    pi.registerTool({
        name: "ask_question",
        label: "Ask Question",
        executionMode: "sequential",
        description:
            "Ask the user a question in an interactive UI dialog and wait for their answer. " +
            "Use when a decision, a choice between options, a multi-select of several options, " +
            "or free-text input must come from the human.",
        parameters: AskQuestionParams,

        async execute(_toolCallId, params, signal: AbortSignal | undefined, _onUpdate, ctx) {
            if (!ctx.hasUI) {
                throw new Error("The 'ask_question' tool requires an interactive UI to be available.");
            }
            if (params.type !== "text" && !params.options?.length) {
                throw new Error(`The 'ask_question' tool requires \`options\` when \`type\` is \`${params.type}\`.`);
            }

            if (signal?.aborted) {
                return buildCancelledResult(params);
            }

            let response: string | string[] | undefined;
            if (params.type === "text") {
                response = await ctx.ui.input(params.question, undefined, { signal });
            } else if (params.type === "multi") {
                response = await selectMultiple(ctx, params.question, params.options ?? [], signal);
            } else {
                response = await ctx.ui.select(params.question, params.options ?? [], { signal });
            }

            if (response === undefined) {
                return buildCancelledResult(params);
            }

            return buildOkResult(params, response);
        }
    });
}
