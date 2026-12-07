<template>
    <div class="home container py-10 lg:py-13">

        <!-- ── intro ──────────────────────────────────────────────────────── -->
        <header class="home__intro">
            <span class="home__eyebrow">Vue 3 playground</span>
            <h1 class="home__title">
                A sandbox for Vue&nbsp;3 patterns, components and APIs
            </h1>
            <p class="home__lead">
                A place to try ideas out in a real app: small pages built on the Composition API and
                TypeScript, live data from public APIs, and a home-grown component library on top of a
                design-token system. Switch between dark and light mode in the sidebar, or retheme the
                whole app live in the theme editor.
            </p>
            <div class="home__cta">
                <router-link to="/components" class="btn btn--filled btn-accent">
                    <span class="btn__inner">Browse components</span>
                </router-link>
                <button
                    type="button"
                    class="btn btn--outlined btn-accent"
                    @click="globalStore.toggleThemeEditor(true)"
                >
                    <span class="btn__inner">Open theme editor</span>
                </button>
            </div>
        </header>

        <!-- ── pages ──────────────────────────────────────────────────────── -->
        <section class="home__section" aria-labelledby="home-pages">
            <h2 id="home-pages" class="home__heading">What's inside</h2>
            <ul class="home__pages">
                <li v-for="page in PAGES" :key="page.path">
                    <router-link :to="page.path" class="page-card">
                        <span class="page-card__icon" aria-hidden="true">
                            <OhVueIcon :name="page.icon" />
                        </span>
                        <span class="page-card__body">
                            <span class="page-card__title">
                                {{ page.name }}
                                <span class="page-card__arrow" aria-hidden="true">→</span>
                            </span>
                            <span class="page-card__text">{{ page.description }}</span>
                            <span class="page-card__tags">
                                <span v-for="tag in page.tags" :key="tag" class="page-card__tag">{{ tag }}</span>
                            </span>
                        </span>
                    </router-link>
                </li>
            </ul>
        </section>

        <!-- ── stack ──────────────────────────────────────────────────────── -->
        <section class="home__section" aria-labelledby="home-stack">
            <h2 id="home-stack" class="home__heading">Built with</h2>
            <ul class="home__stack">
                <li v-for="item in STACK" :key="item" class="home__stack-item">{{ item }}</li>
            </ul>
        </section>
    </div>
</template>

<script setup lang="ts">
import { OhVueIcon } from 'oh-vue-icons';
import { useGlobalStore } from '@/store/global';

const globalStore = useGlobalStore();

// Same order and icons as the sidebar.
const PAGES = [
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

const STACK = [
    'Vue 3.5', 'TypeScript', 'Pinia', 'Vue Router', 'Tailwind CSS',
    'SCSS design tokens', 'vee-validate + yup', 'Axios', 'Vitest',
];
</script>

<style scoped lang="scss">
.home {
    display: grid;
    gap: var(--space-12);
    text-align: left;

    @media (max-width: 767px) {
        gap: var(--space-10);
    }

    // ── intro ───────────────────────────────────────────────────────────────
    &__intro {
        max-width: 760px;
    }

    &__eyebrow {
        display: inline-block;
        margin-bottom: var(--space-4);
        padding: var(--space-1) var(--space-3);
        border: 1px solid var(--color-accent-soft);
        border-radius: var(--radius-full);
        background-color: var(--color-accent-subtle);
        color: var(--color-accent);
        font-size: var(--text-xs);
        font-weight: var(--font-bold);
        letter-spacing: .08em;
        text-transform: uppercase;
    }

    &__title {
        margin-bottom: var(--space-5);
        font-family: var(--font-display);
        font-size: clamp(var(--text-xl), 6vw, var(--text-3xl));
        line-height: 1.05;
    }

    &__lead {
        max-width: 640px;
        color: var(--color-text-muted);
        font-size: var(--text-base);
        line-height: 1.7;

        @media (min-width: 640px) {
            font-size: var(--text-md);
        }
    }

    &__cta {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-3);
        margin-top: var(--space-8);
    }

    // ── sections ────────────────────────────────────────────────────────────
    &__heading {
        margin-bottom: var(--space-5);
        font-family: var(--font-display);
        font-size: var(--text-lg);
        letter-spacing: .03em;
    }

    &__pages {
        display: grid;
        gap: var(--space-4);

        @media (min-width: 640px)  { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        @media (min-width: 1280px) { grid-template-columns: repeat(3, minmax(0, 1fr)); }

        > li {
            display: flex;
        }
    }

    &__stack {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
    }

    &__stack-item {
        padding: var(--space-1) var(--space-3);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-full);
        background-color: var(--color-bg-raised);
        font-size: var(--text-sm);
    }
}

// ── page card ───────────────────────────────────────────────────────────────
.page-card {
    display: flex;
    gap: var(--space-4);
    width: 100%;
    padding: var(--space-6);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background-color: var(--color-bg-raised);
    color: var(--color-text);
    box-shadow: var(--shadow-sm);
    transition:
        transform var(--duration) var(--ease-out-quint),
        border-color var(--duration),
        box-shadow var(--duration);

    &:hover,
    &:focus-visible {
        transform: translateY(-3px);
        border-color: var(--color-accent-soft);
        box-shadow: 0 12px 32px -12px color-mix(in srgb, var(--color-accent) 35%, transparent);
    }

    &__icon {
        flex-shrink: 0;
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        border-radius: var(--radius);
        background-color: var(--color-accent-subtle);

        :deep(svg) {
            width: 22px;
            height: 22px;
            fill: var(--color-accent);
        }
    }

    &__body {
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        min-width: 0;
    }

    &__title {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        font-size: var(--text-md);
        font-weight: var(--font-bold);
    }

    &__arrow {
        color: var(--color-accent);
        opacity: 0;
        transform: translateX(-6px);
        transition: opacity var(--duration), transform var(--duration) var(--ease-out-quint);
    }

    &:hover &__arrow,
    &:focus-visible &__arrow {
        opacity: 1;
        transform: translateX(0);
    }

    &__text {
        color: var(--color-text-muted);
        font-size: var(--text-sm);
        line-height: var(--leading-base);
    }

    &__tags {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-1);
        margin-top: auto;
        padding-top: var(--space-2);
    }

    &__tag {
        padding: 2px var(--space-2);
        border-radius: var(--radius-sm);
        background-color: var(--color-bg-faint);
        color: var(--color-text-muted);
        font-size: var(--text-xs);
    }

    @media (prefers-reduced-motion: reduce) {
        &:hover,
        &:focus-visible {
            transform: none;
        }
    }
}
</style>
