/**
 * The design-token manifest.
 *
 * It describes every token worth showing or editing: its custom-property name,
 * what kind of value it holds, and a human label. The library's token page
 * renders from this list, and the theme editor will drive its inputs from the
 * same entries, so there is one description of the system rather than two.
 *
 * `channels` tokens hold space-separated RGB components (`20 184 166`) rather
 * than a colour. They are the real source of truth for the palette — Tailwind
 * utilities read them too — so editing one repaints both the stylesheets and
 * the utility classes. See `styles/global/_tokens.scss`.
 */

export type TokenKind = 'channels' | 'color' | 'gradient' | 'length' | 'font' | 'shadow' | 'number' | 'text';

export interface TokenSpec {
    name: string;
    label: string;
    kind: TokenKind;
    /** Longer note shown next to the token where it needs explaining. */
    hint?: string;
    /**
     * Forces a token inside a themed group into the shared bucket. Only safe
     * when the token has no `.light` override and does not resolve through a
     * theme-dependent token — otherwise a shared edit would outrank `.light`
     * and freeze the value across both themes.
     */
    shared?: boolean;
}

export interface TokenGroup {
    id: string;
    title: string;
    description: string;
    /**
     * Layer of the token system this group belongs to. Layer 1 is shared by
     * both themes; layers 2 and 3 are theme-scoped unless a token opts out
     * with `shared`.
     */
    layer: 1 | 2 | 3;
    tokens: TokenSpec[];
}

export const tokenGroups: TokenGroup[] = [
    {
        id: 'palette',
        title: 'Palette',
        layer: 1,
        description:
            'Raw colour channels — the only place literal colour values are written. Everything else points here, directly or through a semantic token.',
        tokens: [
            { name: '--rgb-green', label: 'Green', kind: 'channels' },
            { name: '--rgb-green-dark', label: 'Green dark', kind: 'channels' },
            { name: '--rgb-blue', label: 'Blue', kind: 'channels' },
            { name: '--rgb-rose', label: 'Rose', kind: 'channels' },
            { name: '--rgb-orange', label: 'Orange', kind: 'channels' },
            { name: '--rgb-amber', label: 'Amber', kind: 'channels' },
            { name: '--rgb-amber-dark', label: 'Amber dark', kind: 'channels' },
            { name: '--rgb-black', label: 'Black', kind: 'channels' },
            { name: '--rgb-black-light', label: 'Black light', kind: 'channels' },
            { name: '--rgb-black-lightest', label: 'Black lightest', kind: 'channels' },
            { name: '--rgb-grey', label: 'Grey', kind: 'channels' },
            { name: '--rgb-grey-light', label: 'Grey light', kind: 'channels' },
            { name: '--rgb-off-white', label: 'Off white', kind: 'channels' },
            { name: '--rgb-white', label: 'White', kind: 'channels' },
        ],
    },
    {
        id: 'roles',
        title: 'Semantic roles',
        layer: 2,
        description:
            'What a colour is for, not what it is. These are the only tokens that differ between light and dark, and the only ones components are allowed to consume.',
        tokens: [
            { name: '--color-bg', label: 'Background', kind: 'color' },
            { name: '--color-bg-raised', label: 'Raised surface', kind: 'color', hint: 'Cards, sidebar, modals' },
            { name: '--color-bg-sunken', label: 'Sunken surface', kind: 'color' },
            { name: '--color-text', label: 'Text', kind: 'color' },
            { name: '--color-text-muted', label: 'Text muted', kind: 'color' },
            { name: '--color-accent', label: 'Accent', kind: 'color' },
            { name: '--color-accent-hover', label: 'Accent hover', kind: 'color' },
            { name: '--color-accent-contrast', label: 'Accent contrast', kind: 'color', hint: 'Text drawn on top of the accent' },
            { name: '--color-border', label: 'Border', kind: 'color' },
            { name: '--color-success', label: 'Success', kind: 'color', hint: 'Follows the accent unless repointed' },
            { name: '--color-warning', label: 'Warning', kind: 'color' },
            { name: '--color-danger', label: 'Danger', kind: 'color' },
            { name: '--color-info', label: 'Info', kind: 'color' },
            { name: '--color-rating', label: 'Rating', kind: 'color', hint: 'Filled stars' },
            { name: '--color-rating-empty', label: 'Rating empty', kind: 'color', hint: 'Unfilled stars' },
        ],
    },
    {
        id: 'sidebar',
        title: 'Sidebar',
        layer: 3,
        description:
            'Component tokens for the app shell’s navigation. They are separate from the semantic layer on purpose: the sidebar often wants its own surface and its own contrast, independent of the rest of the page.',
        tokens: [
            { name: '--sidebar-bg-color', label: 'Background', kind: 'gradient', hint: 'A gradient by default — any CSS background value works' },
            { name: '--sidebar-font-color', label: 'Text', kind: 'color' },
            { name: '--sidebar-active-link-bg-color', label: 'Active link background', kind: 'color' },
            { name: '--sidebar-active-link-color', label: 'Active link text', kind: 'color' },
            { name: '--sidebar-hover-link-color', label: 'Hover link text', kind: 'color' },
            { name: '--sidebar-box-shadow', label: 'Shadow', kind: 'shadow' },
            // Dimensions and type do not change between themes.
            { name: '--sidebar-width', label: 'Width (desktop)', kind: 'length', shared: true },
            { name: '--sidebar-font-size', label: 'Link size (mobile)', kind: 'length', shared: true },
            { name: '--sidebar-font-size-desktop', label: 'Link size (desktop)', kind: 'length', shared: true },
            { name: '--sidebar-font-weight', label: 'Link weight', kind: 'number', shared: true },
            { name: '--sidebar-font-transform', label: 'Link transform', kind: 'text', shared: true, hint: 'uppercase | capitalize | none' },
        ],
    },
    {
        id: 'typography',
        title: 'Typography',
        layer: 1,
        description: 'Two faces — a text face and a display face — and a fixed size scale mirrored by Tailwind’s `text-*` utilities.',
        tokens: [
            { name: '--font-body', label: 'Body face', kind: 'font' },
            { name: '--font-display', label: 'Display face', kind: 'font' },
            { name: '--text-xs', label: 'xs', kind: 'length' },
            { name: '--text-sm', label: 'sm', kind: 'length' },
            { name: '--text-base', label: 'base', kind: 'length' },
            { name: '--text-md', label: 'md', kind: 'length' },
            { name: '--text-m', label: 'm', kind: 'length' },
            { name: '--text-lg', label: 'lg', kind: 'length' },
            { name: '--text-xl', label: 'xl', kind: 'length' },
            { name: '--text-2xl', label: '2xl', kind: 'length' },
            { name: '--text-3xl', label: '3xl', kind: 'length' },
            { name: '--text-4xl', label: '4xl', kind: 'length' },
        ],
    },
    {
        id: 'spacing',
        title: 'Spacing',
        layer: 1,
        description: 'The spacing scale behind every `p-*`, `m-*` and `gap-*` utility as well as the component paddings.',
        tokens: [
            { name: '--space-0-5', label: '0.5', kind: 'length' },
            { name: '--space-1', label: '1', kind: 'length' },
            { name: '--space-2', label: '2', kind: 'length' },
            { name: '--space-3', label: '3', kind: 'length' },
            { name: '--space-4', label: '4', kind: 'length' },
            { name: '--space-5', label: '5', kind: 'length' },
            { name: '--space-6', label: '6', kind: 'length' },
            { name: '--space-7', label: '7', kind: 'length' },
            { name: '--space-8', label: '8', kind: 'length' },
            { name: '--space-9', label: '9', kind: 'length' },
            { name: '--space-10', label: '10', kind: 'length' },
            { name: '--space-11', label: '11', kind: 'length' },
            { name: '--space-12', label: '12', kind: 'length' },
            { name: '--space-13', label: '13', kind: 'length' },
        ],
    },
    {
        id: 'radii',
        title: 'Radii',
        layer: 1,
        description: 'Corner rounding. `--radius` is the design-system default used by buttons, cards, modals and fields.',
        tokens: [
            { name: '--radius-sm', label: 'sm', kind: 'length' },
            { name: '--radius', label: 'base', kind: 'length' },
            { name: '--radius-lg', label: 'lg', kind: 'length' },
            { name: '--radius-xxl', label: 'xxl', kind: 'length' },
        ],
    },
    {
        id: 'elevation',
        title: 'Elevation',
        layer: 2,
        description: 'Shadows are theme-aware: softer and tighter on light, deeper on dark.',
        tokens: [
            { name: '--shadow-sm', label: 'sm', kind: 'shadow' },
            { name: '--shadow-md', label: 'md', kind: 'shadow' },
            { name: '--shadow-lg', label: 'lg', kind: 'shadow' },
            { name: '--shadow-card', label: 'card', kind: 'shadow' },
        ],
    },
];

/** Reads a custom property's computed value off `:root`. */
export function readToken(name: string): string {
    if (typeof window === 'undefined') return '';
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** `20 184 166` -> `#14b8a6`. Returns '' when the value is not a channel triplet. */
export function channelsToHex(channels: string): string {
    const parts = channels.split(/[\s,/]+/).filter(Boolean).slice(0, 3).map(Number);
    if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return '';
    return `#${parts.map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0')).join('')}`;
}

/** `#14b8a6` -> `20 184 166`. Returns '' when the value is not a 6-digit hex. */
export function hexToChannels(hex: string): string {
    const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
    if (!match) return '';
    const int = parseInt(match[1], 16);
    return `${(int >> 16) & 255} ${(int >> 8) & 255} ${int & 255}`;
}

/** A CSS colour usable in a swatch, whatever kind the token is. */
export function tokenToCss(spec: TokenSpec, value: string): string {
    return spec.kind === 'channels' ? `rgb(${value})` : value;
}

/**
 * Best-effort `#rrggbb` for a computed colour, so it can seed an
 * `<input type="color">`. Returns '' when the value is not a plain rgb()/hex —
 * `<input type="color">` has no way to express alpha, and the caller falls back
 * to the text field in that case.
 */
export function cssColorToHex(value: string): string {
    const input = value.trim();

    const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input);
    if (hex) {
        const h = hex[1];
        return `#${h.length === 3 ? h.split('').map((c) => c + c).join('') : h}`.toLowerCase();
    }

    const rgb = /^rgba?\(([^)]+)\)$/i.exec(input);
    if (!rgb) return '';

    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean);
    // Four components means an alpha channel, which a colour input cannot hold.
    if (parts.length > 3) return '';

    const channels = parts.slice(0, 3).map(Number);
    if (channels.length !== 3 || channels.some((n) => Number.isNaN(n))) return '';

    return `#${channels.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('')}`;
}

/** True when a token holds a colour the editor can show a picker for. */
export function isColorKind(kind: TokenKind): boolean {
    return kind === 'channels' || kind === 'color';
}

/**
 * True when the value can be painted into a swatch. Gradients belong here even
 * though no colour picker can edit them — they still preview as a background.
 */
export function showsSwatch(kind: TokenKind): boolean {
    return isColorKind(kind) || kind === 'gradient';
}
