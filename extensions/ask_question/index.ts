import { type ExtensionAPI, type ExtensionToolContext, type AgentToolResult } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

import { selectMultipleViaSelect } from "./multi-select-rpc.ts";
import { selectMultipleViaCustom } from "./multi-select-tui.ts";
import type { AskQuestionDetail, AskQuestionRequest } from "./types.ts";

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

function buildCancelledResult(params: AskQuestionRequest): AgentToolResult<AskQuestionDetail> {
    return {
        content: [{ type: "text", text: "User cancelled." }],
        details: {
            question: params.question,
            type: params.type,
            options: params.options,
            state: "cancelled",
        }
    };
}

function buildFreeTextResult(params: AskQuestionRequest, response?: string): AgentToolResult<AskQuestionDetail> {
    if (response === undefined) {
        return buildCancelledResult(params);
    }
    return {
        content: [{ type: "text", text: `User answered: ${response}` }],
        details: {
            question: params.question,
            type: params.type,
            options: params.options,
            state: "ok",
            response
        }
    };
}

function buildSelectedResult(params: AskQuestionRequest, response: string | string[] | undefined): AgentToolResult<AskQuestionDetail> {
    if (response === undefined) {
        return buildCancelledResult(params);
    }
    if (!Array.isArray(response)) {
        response = [response];
    }

    let responseText: string;
    if (response.length === 0) {
        responseText = "User selected no options.";
    } else if (response.length === 1) {
        responseText = `User selected: ${response[0]}`;
    } else {
        responseText = `User selected:\n${response.map(item => `- ${item}`).join("\n")}`;
    }
    return {
        content: [{ type: "text", text: responseText }],
        details: {
            question: params.question,
            type: params.type,
            options: params.options,
            state: "ok",
            response
        }
    };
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

            if (params.type === "text") {
                return buildFreeTextResult(params, await ctx.ui.input(params.question, undefined, { signal }));
            } else if (params.type === "single") {
                return buildSelectedResult(params, await ctx.ui.select(params.question, params.options ?? [], { signal }));
            } else {
                let response: string[] | undefined;
                if (ctx.mode === "tui") {
                    response = await selectMultipleViaCustom(ctx, params.question, params.options ?? [], signal);
                } else {
                    response = await selectMultipleViaSelect(ctx, params.question, params.options ?? [], signal);
                }
                return buildSelectedResult(params, response);
            }
        }
    });
}
