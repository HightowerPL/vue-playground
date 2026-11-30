/**
 * Runtime token overrides for the theme editor.
 *
 * ── Why a <style> element and not inline styles ──────────────────────────────
 * Writing with `documentElement.style.setProperty()` produces an inline style,
 * which beats every class selector. The moment the editor touched a token, the
 * `.light` / dark swap would stop working for it. Instead the overrides are
 * rendered into a single stylesheet whose selectors outrank the authored ones:
 *
 *     :root:root            — 0,2,0, beats the `:root` blocks in _tokens.scss
 *     :root:root:not(.light)— 0,3,0, the dark-only overrides
 *     :root:root.light      — 0,2,1, the light-only overrides
 *
 * Doubling `:root` is what buys the extra specificity without resorting to
 * `!important`, which would be unoverridable from the stylesheets.
 *
 * ── Why three buckets ────────────────────────────────────────────────────────
 * Layer 1 tokens (the palette, the scales) are theme-independent, so they go in
 * `base`. Layer 2 tokens describe a role and legitimately differ per theme, so
 * editing one only affects the theme that is currently on screen.
 */

import { computed, reactive, readonly, ref } from 'vue';
import { type TokenGroup, type TokenSpec, tokenGroups } from './useDesignTokens';
import {
    AUTHORED_PAIRING,
    type FontPairing,
    ensureFontStylesheet,
    findPairing,
} from './useFontPairings';

export type OverrideScope = 'base' | 'dark' | 'light';

export interface OverrideState {
    base: Record<string, string>;
    dark: Record<string, string>;
    light: Record<string, string>;
}

const STORAGE_KEY = 'vue-playground:theme-overrides:v1';
const STYLE_ID = 'theme-overrides';

const state = reactive<OverrideState>({ base: {}, dark: {}, light: {} });

// Tracked separately from the token overrides: the chosen pairing also decides
// which webfont stylesheet has to be re-injected on the next page load.
const fontPairing = ref<string>(AUTHORED_PAIRING);

/**
 * Which bucket a token belongs to, given the theme on screen.
 *
 * Layer 1 is theme-independent. Layers 2 and 3 describe roles and component
 * surfaces, so they are written per theme — except for the individual tokens a
 * group marks `shared` (dimensions, type scale), which have no `.light`
 * counterpart to collide with.
 */
export function scopeForToken(group: TokenGroup, spec: TokenSpec, isDark: boolean): OverrideScope {
    if (group.layer === 1 || spec.shared) return 'base';
    return isDark ? 'dark' : 'light';
}

function declarations(bucket: Record<string, string>): string {
    return Object.entries(bucket)
        .map(([name, value]) => `    ${name}: ${value};`)
        .join('\n');
}

function buildCss(): string {
    const blocks: string[] = [];

    if (Object.keys(state.base).length) {
        blocks.push(`:root:root {\n${declarations(state.base)}\n}`);
    }
    if (Object.keys(state.dark).length) {
        blocks.push(`:root:root:not(.light) {\n${declarations(state.dark)}\n}`);
    }
    if (Object.keys(state.light).length) {
        blocks.push(`:root:root.light {\n${declarations(state.light)}\n}`);
    }

    return blocks.join('\n\n');
}

/** Rewrites the override stylesheet. Appended last so ties go our way too. */
function apply(): void {
    if (typeof document === 'undefined') return;

    let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;

    if (!el) {
        el = document.createElement('style');
        el.id = STYLE_ID;
        document.head.appendChild(el);
    }

    el.textContent = buildCss();
}

function persist(): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, fontPairing: fontPairing.value }));
    } catch {
        // Private mode or blocked storage — the overrides still apply for this
        // session, they just will not survive a reload.
    }
}

/**
 * Restores saved overrides and applies them. Call once at startup, before the
 * app mounts, so the first paint already carries the custom theme.
 */
export function initThemeOverrides(): void {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as Partial<OverrideState>;
            Object.assign(state.base, parsed.base ?? {});
            Object.assign(state.dark, parsed.dark ?? {});
            Object.assign(state.light, parsed.light ?? {});

            const pairing = findPairing((parsed as { fontPairing?: string }).fontPairing);
            if (pairing) {
                fontPairing.value = pairing.id;
                ensureFontStylesheet(pairing);
            }
        }
    } catch {
        // Corrupt or unreadable payload — start from the authored theme.
    }

    apply();
}

export function useThemeEditor() {
    function setToken(name: string, value: string, scope: OverrideScope): void {
        const trimmed = value.trim();

        if (!trimmed) {
            resetToken(name, scope);
            return;
        }

        state[scope][name] = trimmed;
        apply();
        persist();
    }

    function resetToken(name: string, scope: OverrideScope): void {
        delete state[scope][name];
        apply();
        persist();
    }

    function isOverridden(name: string, scope: OverrideScope): boolean {
        return name in state[scope];
    }

    function resetAll(): void {
        state.base = {};
        state.dark = {};
        state.light = {};
        fontPairing.value = AUTHORED_PAIRING;
        apply();
        persist();
    }

    /**
     * Sets both font tokens at once and loads the faces if needed. The pair is
     * theme-independent, so it always lands in the shared bucket.
     */
    function applyPairing(pairing: FontPairing): void {
        ensureFontStylesheet(pairing);
        fontPairing.value = pairing.id;

        if (pairing.id === AUTHORED_PAIRING) {
            delete state.base['--font-display'];
            delete state.base['--font-body'];
        } else {
            state.base['--font-display'] = pairing.display;
            state.base['--font-body'] = pairing.body;
        }

        apply();
        persist();
    }

    const count = computed(
        () => Object.keys(state.base).length + Object.keys(state.dark).length + Object.keys(state.light).length,
    );

    /**
     * The overrides as SCSS, split by the file each token is authored in, so
     * the output can be pasted straight back rather than re-sorted by hand.
     * Layer 3 tokens live with their component, not in the global files.
     */
    function sourceFile(name: string): string {
        const group = tokenGroups.find((g) => g.tokens.some((t) => t.name === name));
        if (!group) return 'unknown file';
        if (group.layer === 1) return 'styles/global/_tokens.scss';
        if (group.layer === 2) return 'styles/global/_theme.scss';
        return `styles/components/_${group.id}.scss`;
    }

    function exportScss(): string {
        if (count.value === 0) {
            return '// No overrides yet — edit a token to see it here.';
        }

        /**
         * Keyed by the destination in source, not by the runtime bucket: dark
         * is the authored default, so `base` and `dark` tokens both belong in
         * the file's `:root` block and are emitted as one.
         */
        const destinations = new Map<string, Record<string, string>>();

        const collect = (bucket: Record<string, string>, selector: string) => {
            for (const [name, value] of Object.entries(bucket)) {
                const key = `${sourceFile(name)}|${selector}`;
                if (!destinations.has(key)) destinations.set(key, {});
                destinations.get(key)![name] = value;
            }
        };

        collect(state.base, ':root');
        collect(state.dark, ':root');
        collect(state.light, '.light');

        const out: string[] = ['// Generated by the theme editor.'];

        for (const [key, entries] of destinations) {
            const [file, selector] = key.split('|');
            out.push('', `// → ${file}, the ${selector} block`, `${selector} {`, declarations(entries), '}');
        }

        return out.join('\n');
    }

    /** Groups that currently hold at least one override, for the summary. */
    const touchedGroups = computed(() =>
        tokenGroups.filter((group) =>
            group.tokens.some(
                (token) => token.name in state.base || token.name in state.dark || token.name in state.light,
            ),
        ),
    );

    return {
        overrides: readonly(state),
        count,
        touchedGroups,
        fontPairing: readonly(fontPairing),
        setToken,
        resetToken,
        resetAll,
        applyPairing,
        isOverridden,
        exportScss,
    };
}
