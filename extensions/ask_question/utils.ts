import { type AgentToolResult } from "@earendil-works/pi-coding-agent";
import { replaceControlCharacters, stripTerminalSequences } from "@earendil-works/pi-tui";

import type { AskQuestionDetail, AskQuestionRequest } from "./types.ts";

// TODO: review
function formatResponseText(response: string | string[]): string {
    if (Array.isArray(response)) {
        if (response.length === 0) {
            return "User selected no options.";
        } else if (response.length === 1) {
            return `User selected: ${response[0]}`;
        } else {
            return `User selected:\n${response.map(item => `- ${item}`).join("\n")}`
        }
    }
    return `User answered: ${response}`;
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

export function buildFreeTextResult(params: AskQuestionRequest, response?: string): AgentToolResult<AskQuestionDetail> {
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

export function buildSelectedResult(params: AskQuestionRequest, response: string | string[] | undefined): AgentToolResult<AskQuestionDetail> {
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

export function toggleSelection(selected: Set<number>, index: number): void {
    if (selected.has(index)) {
        selected.delete(index);
    } else {
        selected.add(index);
    }
}

/** Selected indices as values, in the original `options` order. */
export function collectSelected(options: string[], selected: Set<number>): string[] {
    return options.filter((_, index) => selected.has(index));
}