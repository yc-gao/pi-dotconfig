/**
 * AskQuestion — multi-select for the interactive TUI.
 *
 * A checkbox list rendered through `ctx.ui.custom`. Movement, paging and
 * confirm/cancel keys come from the `tui.select.*` bindings (up/down, enter,
 * escape or ctrl+c by default) so remapped and vim-style setups keep working;
 * space toggles the row under the cursor.
 */

import { type ExtensionToolContext } from "@earendil-works/pi-coding-agent";
import {
    Key,
    getSelectPageIndex,
    matchesKey,
    truncateToWidth,
    visibleWidth,
    wrapTextWithAnsi,
} from "@earendil-works/pi-tui";

import { forDisplay } from "./response.ts";
import { collectSelected, toggleSelection } from "./selection.ts";

export async function selectMultipleViaCustom(
    ctx: ExtensionToolContext,
    question: string,
    options: string[],
    signal?: AbortSignal,
): Promise<string[] | undefined> {
    return ctx.ui.custom<string[] | undefined>(
        (tui, theme, keybindings, done) => {
            const selected = new Set<number>();
            let cursor = 0;
            let cached: string[] | undefined;
            let cachedKey: string | undefined;

            // The dialog frame outside the option rows: two rules, two blank
            // rows and up to two "… more" indicators (6), plus the wrapped
            // question and hint, plus the two rows the fullscreen dock takes
            // from the terminal.
            const FRAME_ROWS = 6;
            const DOCK_ROWS = 2;
            /** Conservative chrome for paging, which has no render width to measure. */
            const PAGE_CHROME = 10;

            const terminalRows = () => tui.terminal.rows;
            const pagingBudget = () => Math.max(1, terminalRows() - DOCK_ROWS - PAGE_CHROME);
            const wrapWidth = (renderWidth: number) => Math.max(1, renderWidth - 1);

            const keyLabel = (
                binding: "tui.select.up" | "tui.select.down" | "tui.select.pageUp" | "tui.select.pageDown" | "tui.select.confirm" | "tui.select.cancel",
                fallback: string,
            ) => {
                const keys = keybindings.getKeys(binding);
                return keys.length > 0 ? forDisplay(keys.join("/")) : fallback;
            };

            const refresh = () => {
                cached = undefined;
                cachedKey = undefined;
                tui.requestRender();
            };

            // `ctx.ui.custom` takes no `signal`, so dismissal on abort is
            // wired here the way `select`/`input` do it internally.
            const onAbort = () => done(undefined);
            signal?.addEventListener("abort", onAbort, { once: true });
            const finish = (value: string[] | undefined) => {
                signal?.removeEventListener("abort", onAbort);
                done(value);
            };

            function handleInput(data: string) {
                const paged = getSelectPageIndex(keybindings, data, cursor, options.length, pagingBudget());
                if (paged !== undefined) {
                    cursor = paged;
                    refresh();
                    return;
                }
                if (keybindings.matches(data, "tui.select.up")) {
                    cursor = Math.max(0, cursor - 1);
                    refresh();
                    return;
                }
                if (keybindings.matches(data, "tui.select.down")) {
                    cursor = Math.min(options.length - 1, cursor + 1);
                    refresh();
                    return;
                }
                if (matchesKey(data, Key.space)) {
                    toggleSelection(selected, cursor);
                    refresh();
                    return;
                }
                if (keybindings.matches(data, "tui.select.confirm")) {
                    finish(collectSelected(options, selected));
                    return;
                }
                if (keybindings.matches(data, "tui.select.cancel")) {
                    finish(undefined);
                }
            }

            function render(width: number): string[] {
                // Every pi-tui component keys its cache on width: a resize
                // re-renders without calling `invalidate()`. Height matters too,
                // because it decides how many rows the window shows.
                const cacheKey = `${width}x${terminalRows()}`;
                if (cached && cachedKey === cacheKey) {
                    return cached;
                }

                const lines: string[] = [];
                const renderWidth = Math.max(1, width);

                const addPrefixed = (prefix: string, text: string) => {
                    const prefixWidth = visibleWidth(prefix);
                    const budget = renderWidth - prefixWidth;
                    const wrapped = budget > 0 ? wrapTextWithAnsi(text, budget) : [text];
                    const continuation = " ".repeat(prefixWidth);
                    for (let i = 0; i < wrapped.length; i++) {
                        const line = `${i === 0 ? prefix : continuation}${wrapped[i]}`;
                        // A wide grapheme in a 1-cell budget still overflows,
                        // and an over-wide line makes the renderer stop the TUI.
                        lines.push(visibleWidth(line) > renderWidth ? truncateToWidth(line, renderWidth) : line);
                    }
                };

                lines.push(theme.fg("accent", "─".repeat(renderWidth)));
                addPrefixed(" ", theme.fg("text", forDisplay(question)));
                lines.push("");

                // Window the list around the cursor by rendered rows, so a long
                // list of long labels keeps the cursor, the question and the hint
                // on screen. The cursor row is always emitted.
                const questionRows = Math.max(1, wrapTextWithAnsi(forDisplay(question), wrapWidth(renderWidth)).length);
                const hint =
                    `${keyLabel("tui.select.up", "up")}/${keyLabel("tui.select.down", "down")} move` +
                    ` • space toggle` +
                    ` • ${keyLabel("tui.select.pageUp", "pgup")}/${keyLabel("tui.select.pageDown", "pgdn")} page` +
                    ` • ${keyLabel("tui.select.confirm", "enter")} confirm` +
                    ` • ${keyLabel("tui.select.cancel", "esc")} cancel` +
                    ` (${selected.size}/${options.length} selected)`;
                const hintRows = Math.max(1, wrapTextWithAnsi(hint, wrapWidth(renderWidth)).length);
                const lineBudget = Math.max(
                    1,
                    terminalRows() - DOCK_ROWS - FRAME_ROWS - questionRows - hintRows,
                );

                const optionPrefixWidth = 4;
                const optionBudget = Math.max(1, renderWidth - optionPrefixWidth);
                const optionRows = (index: number) =>
                    Math.max(1, wrapTextWithAnsi(forDisplay(options[index]), optionBudget).length);

                let start = cursor;
                let end = cursor + 1;
                let used = optionRows(cursor);
                while (true) {
                    if (end < options.length && used + optionRows(end) <= lineBudget) {
                        used += optionRows(end);
                        end += 1;
                        continue;
                    }
                    if (start > 0 && used + optionRows(start - 1) <= lineBudget) {
                        used += optionRows(start - 1);
                        start -= 1;
                        continue;
                    }
                    break;
                }

                if (start > 0) {
                    addPrefixed(" ", theme.fg("dim", `… ${start} more above`));
                }
                for (let index = start; index < end; index++) {
                    const isCursor = index === cursor;
                    const prefix =
                        (isCursor ? theme.fg("accent", ">") : " ") +
                        " " +
                        (selected.has(index) ? theme.fg("success", "✓") : " ") +
                        " ";
                    addPrefixed(prefix, theme.fg(isCursor ? "accent" : "text", forDisplay(options[index])));
                }
                if (end < options.length) {
                    addPrefixed(" ", theme.fg("dim", `… ${options.length - end} more below`));
                }

                lines.push("");
                addPrefixed(" ", theme.fg("dim", hint));
                lines.push(theme.fg("accent", "─".repeat(renderWidth)));

                cached = lines;
                cachedKey = cacheKey;
                return lines;
            }

            return {
                render,
                handleInput,
                // Let PageUp/PageDown page the list instead of scrolling the
                // fullscreen transcript behind the dialog.
                capturesViewportInput: true,
                invalidate: () => {
                    cached = undefined;
                    cachedKey = undefined;
                },
            };
        },
        { blocked: { kind: "question", message: question } },
    );
}
