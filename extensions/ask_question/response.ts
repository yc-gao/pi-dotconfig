/**
 * AskQuestion — results and display text.
 *
 * `formatResponseText` and the builders turn an answer into the tool result;
 * `forDisplay` sanitises model-supplied text before either multi-select module
 * puts it in a dialog. Nothing here sanitises the result content itself: the
 * answer the user picked is returned verbatim.
 */

import { type AgentToolResult } from "@earendil-works/pi-coding-agent";
import { replaceControlCharacters, stripTerminalSequences } from "@earendil-works/pi-tui";

import type { AskQuestionDetail, AskQuestionRequest } from "./types.ts";

function formatResponseText(response: string | string[]): string {
    if (Array.isArray(response)) {
        return response.length > 0
            ? `User responded: ${response.join(", ")}`
            : "User selected no options.";
    }
    return `User responded: ${response}`;
}

/**
 * Model-supplied text is displayed, never returned: strip control sequences so
 * an option cannot repaint the frame, forge its own row, or emit a newline.
 */
export function forDisplay(text: string): string {
    return replaceControlCharacters(stripTerminalSequences(text));
}

export function buildCancelledResult(params: AskQuestionRequest): AgentToolResult<AskQuestionDetail> {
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

export function buildOkResult(
    params: AskQuestionRequest,
    response: string | string[],
): AgentToolResult<AskQuestionDetail> {
    return {
        content: [{ type: "text", text: formatResponseText(response) }],
        details: {
            question: params.question,
            type: params.type,
            options: params.options,
            state: "ok",
            response
        }
    };
}
