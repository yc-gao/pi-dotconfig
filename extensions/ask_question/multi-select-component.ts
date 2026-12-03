import { type Theme } from "@earendil-works/pi-coding-agent";
import {
    type Component,
    type Keybinding,
    type KeybindingsManager,
    type TUI,
    Key,
    matchesKey,
    truncateToWidth,
    visibleWidth,
    replaceControlCharacters, stripTerminalSequences
} from "@earendil-works/pi-tui";

export interface MultiSelectComponentOptions {
    question: string;
    options: string[];
    tui: TUI;
    theme: Theme;
    keybindings: KeybindingsManager;
    finish: (value: string[] | undefined) => void;
}

/** Multi-select list of `options`: space toggles, enter confirms, esc cancels. */
export class MultiSelectComponent implements Component {
    private readonly question: string;
    private readonly options: string[];
    private readonly tui: TUI;
    private readonly theme: Theme;
    private readonly keybindings: KeybindingsManager;
    private readonly finish: (value: string[] | undefined) => void;

    private selected = new Set<number>();
    private cursor = 0;

    private cached: string[] | undefined;
    private cachedKey: string | undefined;

    constructor({ question, options, tui, theme, keybindings, finish }: MultiSelectComponentOptions) {
        this.question = question;
        this.options = options;
        this.tui = tui;
        this.theme = theme;
        this.keybindings = keybindings;
        this.finish = finish;
    }

    /** Key legend plus the selection counter, for the row above the rule. */
    private hintText(total: number): string {
        const forDisplay = (text: string) => replaceControlCharacters(stripTerminalSequences(text));
        const keyLabel = (binding: Keybinding, fallback: string) => {
            const keys = this.keybindings.getKeys(binding);
            return keys.length > 0 ? forDisplay(keys.join("/")) : fallback;
        }
        return (
            `${keyLabel("tui.select.up", "up")}/${keyLabel("tui.select.down", "down")} move` +
            ` • space toggle` +
            ` • ${keyLabel("tui.select.confirm", "enter")} confirm` +
            ` • ${keyLabel("tui.select.cancel", "esc")} cancel` +
            ` (${this.selected.size}/${total} selected)`
        );
    }

    private refresh(): void {
        this.cached = undefined;
        this.cachedKey = undefined;
        this.tui.requestRender();
    }

    render(renderWidth: number): string[] {
        const cacheKey = `${renderWidth}`;
        if (this.cached && this.cachedKey === cacheKey) {
            return this.cached;
        }

        const { options, theme } = this;
        const lines: string[] = [];

        lines.push(theme.fg("accent", "─".repeat(renderWidth)));
        lines.push(truncateToWidth(theme.fg("text", this.question), renderWidth));
        lines.push("");

        this.options.forEach((option, index) => {
            const isCursor = index === this.cursor;
            const cursorMarker = isCursor ? theme.fg("accent", ">") : " ";
            const selectedMarker = this.selected.has(index) ? theme.fg("success", "✓") : " ";

            const prefix = `${cursorMarker} ${selectedMarker} `;
            const prefixWidth = visibleWidth(prefix);

            const text = isCursor ? theme.fg("accent", option) : theme.fg("text", option);
            const truncatedText = truncateToWidth(text, Math.max(0, renderWidth - prefixWidth));

            lines.push(`${prefix}${truncatedText}`);
        });


        lines.push("");
        lines.push(theme.fg("dim", this.hintText(options.length)));
        lines.push(theme.fg("accent", "─".repeat(renderWidth)));

        this.cached = lines;
        this.cachedKey = cacheKey;
        return lines;
    }

    handleInput(data: string): void {
        const { options, keybindings } = this;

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
            // Toggle the selection for the chosen index.
            if (!this.selected.delete(this.cursor)) {
                this.selected.add(this.cursor);
            }
            this.refresh();
            return;
        }
        if (keybindings.matches(data, "tui.select.confirm")) {
            this.finish(this.options.filter((_, index) => this.selected.has(index)));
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
