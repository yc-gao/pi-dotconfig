// TODO: review
import { type Theme } from "@earendil-works/pi-coding-agent";
import {
    type Component,
    type Keybinding,
    type KeybindingsManager,
    type TUI,
    Key,
    getSelectPageIndex,
    matchesKey,
    truncateToWidth,
    visibleWidth,
    wrapTextWithAnsi,
} from "@earendil-works/pi-tui";

import { collectSelected, forDisplay, toggleSelection } from "./utils.ts";

export interface MultiSelectComponentOptions {
    question: string;
    options: string[];
    tui: TUI;
    theme: Theme;
    keybindings: KeybindingsManager;
    /** Called with the selected values, or `undefined` when cancelled. */
    finish: (value: string[] | undefined) => void;
}

// The dialog frame outside the option rows: two rules, two blank rows and up
// to two "… more" indicators (6), plus the wrapped question and hint, plus the
// two rows the fullscreen dock takes from the terminal.
const FRAME_ROWS = 6;
const DOCK_ROWS = 2;
/** Conservative chrome for paging, which has no render width to measure. */
const PAGE_CHROME = 10;

/** Multi-select list of `options`: space toggles, enter confirms, esc cancels. */
export class MultiSelectComponent implements Component {
    private readonly question: string;
    private readonly options: string[];
    private readonly tui: TUI;
    private readonly theme: Theme;
    private readonly keybindings: KeybindingsManager;
    private readonly finish: (value: string[] | undefined) => void;

    private readonly selected = new Set<number>();
    private cursor = 0;
    private cached: string[] | undefined;
    private cachedKey: string | undefined;

    // Let PageUp/PageDown page the list instead of scrolling the fullscreen
    // transcript behind the dialog.
    readonly capturesViewportInput = true;

    constructor({ question, options, tui, theme, keybindings, finish }: MultiSelectComponentOptions) {
        this.question = question;
        this.options = options;
        this.tui = tui;
        this.theme = theme;
        this.keybindings = keybindings;
        this.finish = finish;
    }

    private terminalRows(): number {
        return this.tui.terminal.rows;
    }

    private pagingBudget(): number {
        return Math.max(1, this.terminalRows() - DOCK_ROWS - PAGE_CHROME);
    }

    private wrapWidth(renderWidth: number): number {
        return Math.max(1, renderWidth - 1);
    }

    private keyLabel(binding: Keybinding, fallback: string): string {
        const keys = this.keybindings.getKeys(binding);
        return keys.length > 0 ? forDisplay(keys.join("/")) : fallback;
    }

    private refresh(): void {
        this.cached = undefined;
        this.cachedKey = undefined;
        this.tui.requestRender();
    }

    render(width: number): string[] {
        const { options, theme } = this;

        // Every pi-tui component keys its cache on width: a resize re-renders
        // without calling `invalidate()`. Height matters too, because it
        // decides how many rows the window shows.
        const cacheKey = `${width}x${this.terminalRows()}`;
        if (this.cached && this.cachedKey === cacheKey) {
            return this.cached;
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
                // A wide grapheme in a 1-cell budget still overflows, and an
                // over-wide line makes the renderer stop the TUI.
                lines.push(visibleWidth(line) > renderWidth ? truncateToWidth(line, renderWidth) : line);
            }
        };

        lines.push(theme.fg("accent", "─".repeat(renderWidth)));
        addPrefixed(" ", theme.fg("text", forDisplay(this.question)));
        lines.push("");

        // Window the list around the cursor by rendered rows, so a long list of
        // long labels keeps the cursor, the question and the hint on screen. The
        // cursor row is always emitted.
        const questionRows = Math.max(1, wrapTextWithAnsi(forDisplay(this.question), this.wrapWidth(renderWidth)).length);
        const hint =
            `${this.keyLabel("tui.select.up", "up")}/${this.keyLabel("tui.select.down", "down")} move` +
            ` • space toggle` +
            ` • ${this.keyLabel("tui.select.pageUp", "pgup")}/${this.keyLabel("tui.select.pageDown", "pgdn")} page` +
            ` • ${this.keyLabel("tui.select.confirm", "enter")} confirm` +
            ` • ${this.keyLabel("tui.select.cancel", "esc")} cancel` +
            ` (${this.selected.size}/${options.length} selected)`;
        const hintRows = Math.max(1, wrapTextWithAnsi(hint, this.wrapWidth(renderWidth)).length);
        const lineBudget = Math.max(
            1,
            this.terminalRows() - DOCK_ROWS - FRAME_ROWS - questionRows - hintRows,
        );

        const optionPrefixWidth = 4;
        const optionBudget = Math.max(1, renderWidth - optionPrefixWidth);
        const optionRows = (index: number) =>
            Math.max(1, wrapTextWithAnsi(forDisplay(options[index]), optionBudget).length);

        let start = this.cursor;
        let end = this.cursor + 1;
        let used = optionRows(this.cursor);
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
            const isCursor = index === this.cursor;
            const prefix =
                (isCursor ? theme.fg("accent", ">") : " ") +
                " " +
                (this.selected.has(index) ? theme.fg("success", "✓") : " ") +
                " ";
            addPrefixed(prefix, theme.fg(isCursor ? "accent" : "text", forDisplay(options[index])));
        }
        if (end < options.length) {
            addPrefixed(" ", theme.fg("dim", `… ${options.length - end} more below`));
        }

        lines.push("");
        addPrefixed(" ", theme.fg("dim", hint));
        lines.push(theme.fg("accent", "─".repeat(renderWidth)));

        this.cached = lines;
        this.cachedKey = cacheKey;
        return lines;
    }

    handleInput(data: string): void {
        const { options, keybindings } = this;

        const paged = getSelectPageIndex(keybindings, data, this.cursor, options.length, this.pagingBudget());
        if (paged !== undefined) {
            this.cursor = paged;
            this.refresh();
            return;
        }
        if (keybindings.matches(data, "tui.select.up")) {
            this.cursor = Math.max(0, this.cursor - 1);
            this.refresh();
            return;
        }
        if (keybindings.matches(data, "tui.select.down")) {
            this.cursor = Math.min(options.length - 1, this.cursor + 1);
            this.refresh();
            return;
        }
        if (matchesKey(data, Key.space)) {
            toggleSelection(this.selected, this.cursor);
            this.refresh();
            return;
        }
        if (keybindings.matches(data, "tui.select.confirm")) {
            this.finish(collectSelected(options, this.selected));
            return;
        }
        if (keybindings.matches(data, "tui.select.cancel")) {
            this.finish(undefined);
        }
    }

    invalidate(): void {
        this.cached = undefined;
        this.cachedKey = undefined;
    }
}
