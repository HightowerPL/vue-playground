# Vue 3 Playground

A sandbox for Vue 3 patterns, components and APIs: small pages built with the Composition API and TypeScript, live data from public APIs, and a home-grown component library on top of a design-token system with light/dark themes and a live theme editor.

**Live demo:** https://playground-vue.netlify.app/

## Pages

Grouped the same way as in the sidebar.

| Group | Page | What it shows |
| --- | --- | --- |
| Start | **Home** | An overview of the project with a card for every page. |
| UI & interactions | **To do** | Add, tick off and filter tasks (all / active / done), clear finished ones, progress bar. Saved in `localStorage`; deletes can be undone from the snackbar. |
| | **Snackbar** | Stacking notifications with icons, a countdown that pauses on hover, swipe to dismiss, two styles and six positions, plus a live code generator for the current settings. |
| | **Form** | vee-validate + yup schema validation across the project's custom fields, including an image drop zone. |
| | **Quotes** | A quote slideshow that advances on its own, with a progress bar and pause. |
| Live data | **Products** | A product grid from [Fake Store API](https://fakestoreapi.com/) with category, price and rating filters and sorting. |
| | **Cats** | An endless gallery from [The Cat API](https://thecatapi.com/) with a lightbox and favourites kept in the browser. |
| | **Data** | Users from [DummyJSON](https://dummyjson.com/docs/users) in a sortable, searchable table that switches to virtual scrolling for long lists. |
| Design system | **Components** | The component library: design tokens, buttons, form fields, data display and feedback, each with a live preview, API table and code snippet. |

## Features

### Design system and theming
- **Three layers of design tokens** in SCSS custom properties: primitives (`_tokens.scss`), semantic roles per theme (`_theme.scss`) and per-component tokens (`styles/components/*`). Tailwind reads the same variables, so utilities and stylesheets never drift apart.
- **Light and dark mode**, switched from the sidebar.
- **Theme editor** — retheme the app live: edit any token per theme, pick a font pairing, then export the overrides as SCSS. Changes persist in `localStorage`.
- **Background pattern** — a subtle dot grid, accent glows and a vignette that follow the theme.

### Components
- Buttons: `FilledButton`, `OutlinedButton`, `RoundedButton`, `BurgerButton`
- Form fields: `Textfield`, `Selectbox`, `Multibox` (searchable multi-select), `Checkbox`, `Toggle`, `DropZone`
- Data display: `CardTemplate`, `QuoteCard`, `Accordion`, `DataTable` (sorting, virtual scrolling)
- Feedback: `Loader`, `SnackBar`, `BaseModal` with a stack of modals

### Snackbar API
Mounted once in the layout and driven by a Pinia store:

```ts
import { useSnackbar } from '@/store/snackbar';

const snackbar = useSnackbar();

snackbar.show({
    content: '3 items moved to the trash.',
    type: 'info',               // 'success' | 'warning' | 'error' | 'info'
    onAction: () => restore(),  // renders an "Undo" button
    timeout: 5000,              // 0 keeps it open until dismissed
    variant: 'soft',            // or 'solid'
});

snackbar.setPosition('bottom-right');
```

Up to five bars stack at once. Content is rendered as text, never as HTML.

### Layout
- Responsive: on screens below 1024px the sidebar becomes an off-canvas menu opened from a sticky top bar with a burger button (Esc closes it).
- One list of pages ([`src/router/pages.ts`](src/router/pages.ts)) feeds both the sidebar and the home page.
- Every route is lazy-loaded.

## Tech stack

Vue 3.5 (`<script setup>`), TypeScript (strict), Pinia, Vue Router 4, Tailwind CSS 3 + SCSS, vee-validate + yup, Axios, oh-vue-icons, Vite 4, Vitest + Vue Test Utils.

## Getting started

```bash
npm install
npm run dev       # dev server
npm run build     # type-check (vue-tsc) and production build
npm run preview   # serve the production build
```

## Testing

```bash
npm run test           # watch mode
npm run test:run       # run once
npm run test:ui        # Vitest UI
npm run test:coverage  # coverage report
```

7 suites, 112 tests:

| Suite | Covers |
| --- | --- |
| `FilledButton` | Colour, size and width variants, loading state, accessibility |
| `Multibox` | Dropdown, selection, search, select all / clear all |
| `useGlobalStore` | State, getters and actions of the global store |
| `useSnackbar` | Queue, limit, defaults, hide by id, position |
| `SnackbarItem` | Countdown and pause on hover, Undo action, no HTML injection, roles |
| `useTodos` | Add/toggle/filter, undo of deletes and clears, `localStorage` persistence |
| `pages` | Every page in the list has a route and a description |

Shared helpers live in [`src/tests/utils.ts`](src/tests/utils.ts): `mountWithPlugins()`, `createTestPinia()`, `createTestRouter()`, `mockData` and small interaction helpers.

## Adding a page

1. Create the view in `src/views/<name>/` and add its route in [`src/router/index.ts`](src/router/index.ts).
2. Add an entry (name, path, icon, description, tags) under the right group in [`src/router/pages.ts`](src/router/pages.ts) — it then appears in the sidebar and on the home page.
3. If the icon is new, register it in [`src/main.ts`](src/main.ts).
