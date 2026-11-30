/**
 * Ready-made font pairings for the theme editor.
 *
 * Each entry sets both `--font-display` and `--font-body` at once, because the
 * two only work as a pair — swapping one without the other is how you end up
 * with a headline face that fights the text face.
 *
 * The webfonts are not in `index.html` — it ships the authored pair only. The
 * presets' stylesheets are injected when the editor is first opened, so each
 * option can preview itself in its own typeface, and a project that never opens
 * the editor pays nothing for any of them.
 *
 * Every face here carries at least weights 300–700. That matters: the base text
 * weight is `--font-light` (300) and `font-synthesis` is off, so a face without
 * a real 300 would simply refuse to go light.
 */

export interface FontPairing {
    id: string;
    label: string;
    /** Value written to `--font-display`. Empty on the authored default. */
    display: string;
    /** Value written to `--font-body`. Empty on the authored default. */
    body: string;
    /** Google Fonts stylesheet. Omitted when the faces ship in index.html. */
    href?: string;
    note: string;
}

export const AUTHORED_PAIRING = 'authored';

export const fontPairings: FontPairing[] = [
    {
        id: AUTHORED_PAIRING,
        label: 'Bebas Neue + Open Sans',
        display: '',
        body: '',
        note: 'The authored pair. Bebas ships a single weight, so bold is unavailable on headings and buttons.',
    },
    {
        id: 'oswald-inter',
        label: 'Oswald + Inter',
        display: '"Oswald", sans-serif',
        body: '"Inter", sans-serif',
        href: 'https://fonts.googleapis.com/css2?family=Oswald:wght@200..700&family=Inter:wght@300..700&display=swap',
        note: 'Closest to the current look. Oswald is the multi-weight stand-in for Bebas; Inter is built for dense UI at 12–14px.',
    },
    {
        id: 'barlow',
        label: 'Barlow Condensed + Barlow',
        display: '"Barlow Condensed", sans-serif',
        body: '"Barlow", sans-serif',
        href: 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;700&family=Barlow:wght@300;400;500;700&display=swap',
        note: 'One superfamily in two widths — the shared skeleton makes the pair cohere without any tuning.',
    },
    {
        id: 'archivo',
        label: 'Archivo Narrow + Archivo',
        display: '"Archivo Narrow", sans-serif',
        body: '"Archivo", sans-serif',
        href: 'https://fonts.googleapis.com/css2?family=Archivo+Narrow:wght@400;500;600;700&family=Archivo:wght@300..700&display=swap',
        note: 'Superfamily again, with a touch more character than Barlow. Archivo Narrow starts at 400, so no light display weight.',
    },
];

export function findPairing(id: string | null | undefined): FontPairing | undefined {
    return fontPairings.find((pairing) => pairing.id === id);
}

/**
 * Adds the pairing's stylesheet to <head> once. Kept rather than swapped out,
 * so flipping back and forth does not re-download anything.
 */
export function ensureFontStylesheet(pairing: FontPairing): void {
    if (typeof document === 'undefined' || !pairing.href) return;

    const id = `font-pairing-${pairing.id}`;
    if (document.getElementById(id)) return;

    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = pairing.href;
    document.head.appendChild(link);
}

/**
 * Which pairing the live tokens currently match. Returns undefined when the
 * font tokens have been hand-edited into something that is not a preset.
 */
export function matchPairing(display: string, body: string): FontPairing | undefined {
    const normalise = (value: string) => value.replace(/\s+/g, ' ').replace(/'/g, '"').trim().toLowerCase();

    return fontPairings.find((pairing) => {
        if (pairing.id === AUTHORED_PAIRING) return false;
        return normalise(pairing.display) === normalise(display) && normalise(pairing.body) === normalise(body);
    });
}
