import { type ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

interface AskQuestionDetail {
    question: string;
    type: "text" | "single";
    options?: string[];

    state: "cancelled" | "ok";
    response?: string;
}

function buildCancelledResponse(params: any): { content: any[], details: AskQuestionDetail } {
    return {
        content: [{ type: "text", text: "User cancelled." }],
        details: {
            question: params.question,
            type: params.type,
            options: params.options,
            state: 'cancelled',
        } as AskQuestionDetail
    }
}

function buildOkResponse(params: any, response: string): { content: any[], details: AskQuestionDetail } {
    return {
        content: [{ type: "text", text: `User responded: ${response}` }],
        details: {
            question: params.question,
            type: params.type,
            options: params.options,
            state: 'ok',
            response
        } as AskQuestionDetail
    }
}

export const AskQuestionParams = Type.Object({
    question: Type.String({ description: "The question to ask the user." }),
    type: Type.Union([
        Type.Literal("text", { description: "Free-text input." }),
        Type.Literal("single", { description: "Single-select choice." }),
    ], {
        description:
            "Kind of answer to collect: `text` for free-text input, `single` to pick one of `options`.",
    }),
    options: Type.Optional(
        Type.Array(Type.String(), {
            description:
                "Optional list of choices to show the user. Empty or missing means free-text input is allowed.",
        }),
    ),
});

export default function (pi: ExtensionAPI) {
    pi.registerTool({
        name: "ask_question",
        label: "Ask Question",
        executionMode: "sequential",
        description:
            "Ask the user a question in an interactive UI dialog and wait for their answer. " +
            "Use when a decision, a choice between options, or free-text input must come from the human.",
        parameters: AskQuestionParams,

        async execute(_toolCallId, params, signal: AbortSignal | undefined, _onUpdate, ctx) {
            if (!ctx.hasUI) {
                throw new Error("The 'ask_question' tool requires an interactive UI to be available.")
            }
            if (params.type !== "text" && !params.options?.length) {
                throw new Error("The 'ask_question' tool requires `options` when `type` is `single`.")
            }

            if (signal?.aborted) {
                return buildCancelledResponse(params);
            }

            let response: string | undefined;
            if (params.type === "text") {
                response = await ctx.ui.input(params.question, undefined, { signal });
            } else {
                response = await ctx.ui.select(params.question, params.options as string[], { signal })
            }

            if (response === undefined) {
                return buildCancelledResponse(params);
            }

            return buildOkResponse(params, response);
        }
    })
}