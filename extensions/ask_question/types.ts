/**
 * AskQuestion — shapes.
 *
 * The interfaces the result builders in response.ts accept and return. They
 * mirror the tool schema in index.ts; the builder calls there pass the schema's
 * own static type, so a field that drifts stops type-checking.
 */

type AskQuestionType = "text" | "single" | "multi";

/** `details` payload attached to every ask_question tool result. */
export interface AskQuestionDetail {
    question: string;
    type: AskQuestionType;
    options?: string[];

    state: "cancelled" | "ok";
    response?: string | string[];
}

/** The arguments the result builders receive. */
export interface AskQuestionRequest {
    question: string;
    type: AskQuestionType;
    options?: string[];
}
