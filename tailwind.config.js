/** @type {import('tailwindcss').Config} */

// Every colour below resolves to the RGB channel triplets declared in
// `src/styles/global/_tokens.scss`. `<alpha-value>` is what keeps the opacity
// modifiers working (`bg-accent/50`) — a plain `var(--color-x)` would break
// them. Because the utilities read the same custom properties as the
// stylesheets, retargeting a token at runtime repaints both.
const channel = (name) => `rgb(var(${name}) / <alpha-value>)`;

export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── palette (layer 1) ───────────────────────────────────────────────
        blue:       channel('--rgb-blue'),
        rose:       channel('--rgb-rose'),
        green:      channel('--rgb-green'),
        greenDark:  channel('--rgb-green-dark'),
        orange:     channel('--rgb-orange'),
        amber:      channel('--rgb-amber'),
        amberDark:  channel('--rgb-amber-dark'),
        black:      channel('--rgb-black'),
        lightBlack: channel('--rgb-black-light'),
        lighterBlack: channel('--rgb-black-lightest'),
        trueBlack:  channel('--rgb-pure-black'),
        white:      channel('--rgb-white'),
        offWhite:   channel('--rgb-off-white'),
        grey:       channel('--rgb-grey'),
        greyLight:  channel('--rgb-grey-light'),

        // ── semantics (layer 2) — theme-aware, prefer these in new markup ───
        // These carry their own alpha, so opacity modifiers do not apply.
        bg:          'var(--color-bg)',
        surface:     'var(--color-bg-raised)',
        sunken:      'var(--color-bg-sunken)',
        content:     'var(--color-text)',
        muted:       'var(--color-text-muted)',
        accent:      'var(--color-accent)',
        accentHover: 'var(--color-accent-hover)',
        success:     'var(--color-success)',
        warning:     'var(--color-warning)',
        danger:      'var(--color-danger)',
        info:        'var(--color-info)',
        rating:      'var(--color-rating)',
        line:        'var(--color-border)',
      },
      spacing: {
        '0': 'var(--space-0)',
        '0.5': 'var(--space-0-5)',
        '1': 'var(--space-1)',
        '2': 'var(--space-2)',
        '3': 'var(--space-3)',
        '4': 'var(--space-4)',
        '5': 'var(--space-5)',
        '6': 'var(--space-6)',
        '7': 'var(--space-7)',
        '8': 'var(--space-8)',
        '9': 'var(--space-9)',
        '10': 'var(--space-10)',
        '11': 'var(--space-11)',
        '12': 'var(--space-12)',
        '13': 'var(--space-13)',
      },
      fontFamily: {
        // Intent-based names. `font-primary` / `font-secondary` were removed:
        // they mapped to the opposite faces here and in the stylesheets.
        body:    ['var(--font-body)'],
        display: ['var(--font-display)'],
      },
      fontSize: {
        xs:    ['var(--text-xs)',   'var(--leading-tight)'],
        sm:    ['var(--text-sm)',   'var(--leading-tight)'],
        base:  ['var(--text-base)', 'var(--leading-tight)'],
        md:    ['var(--text-md)',   'var(--leading-tight)'],
        m:     ['var(--text-m)',    'var(--leading-tight)'],
        lg:    ['var(--text-lg)',   'var(--leading-tight)'],
        xl:    ['var(--text-xl)',   'var(--leading-tight)'],
        '2xl': ['var(--text-2xl)',  'var(--leading-tight)'],
        '3xl': ['var(--text-3xl)',  'var(--leading-tight)'],
        '4xl': ['var(--text-4xl)',  'var(--leading-tight)'],
      },
      fontWeight: {
        light:  'var(--font-light)',
        normal: 'var(--font-normal)',
        medium: 'var(--font-medium)',
        bold:   'var(--font-bold)',
      },
      borderRadius: {
        // Tailwind's own `rounded` / `rounded-lg` steps are left untouched so
        // existing markup keeps its radii; `rounded-base` is the design-system
        // radius that the stylesheets use via `var(--radius)`.
        sm:   'var(--radius-sm)',
        base: 'var(--radius)',
        xxl:  'var(--radius-xxl)',
        full: 'var(--radius-full)',
      },
      boxShadow: {
        // Tailwind's shadow scale is kept as-is; these are the themed ones.
        card:     'var(--shadow-card)',
        elevated: 'var(--shadow-lg)',
      },
      transitionDuration: {
        fast: 'var(--duration-fast)',
        base: 'var(--duration)',
        slow: 'var(--duration-slow)',
      },
      zIndex: {
        base:     'var(--z-base)',
        dropdown: 'var(--z-dropdown)',
        sidebar:  'var(--z-sidebar)',
        snackbar: 'var(--z-snackbar)',
        burger:   'var(--z-burger)',
        overlay:  'var(--z-overlay)',
        modal:    'var(--z-modal)',
        top:      'var(--z-above-all)',
      },
      container: {
        sm: '640px',
      }
    },
  },
  plugins: [],
}
