// The one list of the app's pages, in display order. The sidebar renders
// every entry; the home page shows a card for each one except Home itself.
// Adding a page: add its route in `router/index.ts`, then an entry here
// (and register its icon in `main.ts` if it is a new one).

export interface Page {
    name: string;
    path: string;
    /** An oh-vue-icons name, registered in main.ts. */
    icon: string;
    /** One sentence for the home page card. */
    description: string;
    tags: string[];
}

export interface PageGroup {
    name: string;
    pages: Page[];
}

export const PAGES: Page[] = [
    {
        name: 'Home',
        path: '/',
        icon: 'ri-home-5-fill',
        description: 'What this project is and what is in it.',
        tags: [],
    },
    {
        name: 'To do',
        path: '/todolist',
        icon: 'co-todoist',
        description: 'Add, tick off and filter tasks. The list is saved in your browser and deletes can be undone.',
        tags: ['localStorage', 'Undo'],
    },
    {
        name: 'Snackbar',
        path: '/snack',
        icon: 'fa-flag',
        description: 'Stacking notifications with icons, a pausable countdown and swipe to dismiss, plus a live code generator.',
        tags: ['Pinia', 'Transitions'],
    },
    {
        name: 'Cats',
        path: '/cats',
        icon: 'fa-cat',
        description: 'An endless gallery of cats with a lightbox and favourites you can keep.',
        tags: ['The Cat API', 'Infinite scroll'],
    },
    {
        name: 'Form',
        path: '/form',
        icon: 'si-formstack',
        description: "Schema validation across the project's custom fields, including an image drop zone.",
        tags: ['vee-validate', 'yup'],
    },
    {
        name: 'Products',
        path: '/products',
        icon: 'io-cart-sharp',
        description: 'A shop-style product grid with category, price and rating filters and sorting.',
        tags: ['Fake Store API', 'Filters'],
    },
    {
        name: 'Quotes',
        path: '/quotes',
        icon: 'bi-chat-left-quote-fill',
        description: 'A slideshow of quotes that changes on its own, with a progress bar and pause.',
        tags: ['Timers'],
    },
    {
        name: 'Data',
        path: '/data',
        icon: 'bi-table',
        description: 'Users in a sortable, searchable table that switches to virtual scrolling for long lists.',
        tags: ['DummyJSON', 'DataTable'],
    },
    {
        name: 'Components',
        path: '/components',
        icon: 'bi-puzzle-fill',
        description: 'The component library: design tokens, buttons, form fields, data display and feedback, each with a live preview, API table and code.',
        tags: ['Design tokens', 'Docs'],
    },
];

/** Sidebar sections. Everything sits under one heading for now. */
export const PAGE_GROUPS: PageGroup[] = [
    { name: 'General', pages: PAGES },
];
