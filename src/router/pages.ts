// The one list of the app's pages. The sidebar renders every group; the home
// page shows a card for each page except Home itself, grouped the same way.
// Adding a page: add its route in `router/index.ts`, then an entry here under
// the right group (and register its icon in `main.ts` if it is a new one).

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
    /** One line under the group's heading on the home page. */
    description: string;
    pages: Page[];
}

export const PAGE_GROUPS: PageGroup[] = [
    {
        name: 'Start',
        description: '',
        pages: [
            {
                name: 'Home',
                path: '/',
                icon: 'ri-home-5-fill',
                description: 'What this project is and what is in it.',
                tags: [],
            },
        ],
    },
    {
        name: 'UI & interactions',
        description: 'Local state, transitions and feedback — no network needed.',
        pages: [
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
                name: 'Form',
                path: '/form',
                icon: 'si-formstack',
                description: "Schema validation across the project's custom fields, including an image drop zone.",
                tags: ['vee-validate', 'yup'],
            },
            {
                name: 'Quotes',
                path: '/quotes',
                icon: 'bi-chat-left-quote-fill',
                description: 'A slideshow of quotes that changes on its own, with a progress bar and pause.',
                tags: ['Timers'],
            },
        ],
    },
    {
        name: 'Live data',
        description: 'Pages that fetch from public APIs.',
        pages: [
            {
                name: 'Products',
                path: '/products',
                icon: 'io-cart-sharp',
                description: 'A shop-style product grid with category, price and rating filters and sorting.',
                tags: ['Fake Store API', 'Filters'],
            },
            {
                name: 'Cats',
                path: '/cats',
                icon: 'fa-cat',
                description: 'An endless gallery of cats with a lightbox and favourites you can keep.',
                tags: ['The Cat API', 'Infinite scroll'],
            },
            {
                name: 'Data',
                path: '/data',
                icon: 'bi-table',
                description: 'Users in a sortable, searchable table that switches to virtual scrolling for long lists.',
                tags: ['DummyJSON', 'DataTable'],
            },
        ],
    },
    {
        name: 'Design system',
        description: 'The building blocks the other pages are made of.',
        pages: [
            {
                name: 'Components',
                path: '/components',
                icon: 'bi-puzzle-fill',
                description: 'The component library: design tokens, buttons, form fields, data display and feedback, each with a live preview, API table and code.',
                tags: ['Design tokens', 'Docs'],
            },
        ],
    },
];

/** Every page, flat, in sidebar order. */
export const PAGES: Page[] = PAGE_GROUPS.flatMap(group => group.pages);
