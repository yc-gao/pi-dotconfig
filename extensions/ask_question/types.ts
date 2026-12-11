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
