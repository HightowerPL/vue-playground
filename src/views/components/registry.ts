import type { Component } from 'vue';
import { defineAsyncComponent } from 'vue';

/** One row of a component's prop reference table. */
export interface PropSpec {
    name: string;
    type: string;
    default?: string;
    description?: string;
    required?: boolean;
}

export interface Section {
    /** URL segment under `/components`. */
    slug: string;
    title: string;
    /** Heading this section is listed under in the library nav. */
    group: string;
    description: string;
    /** Components documented here — shown as a per-section index. */
    covers: string[];
    component: Component;
}

/**
 * The library manifest. Adding a page means adding one entry here — the nav,
 * the routes and the section index all read from this array, so there is no
 * second place to keep in sync.
 */
export const sections: Section[] = [
    {
        slug: 'tokens',
        title: 'Design tokens',
        group: 'Foundations',
        description:
            'The palette, type scale, spacing, radii and elevation every component is built from. Values are read live from CSS custom properties, so this page always reflects the current theme.',
        covers: ['Palette', 'Semantic roles', 'Typography', 'Spacing', 'Radii', 'Elevation'],
        component: defineAsyncComponent(() => import('./sections/TokensSection.vue')),
    },
    {
        slug: 'buttons',
        title: 'Buttons',
        group: 'Actions',
        description: 'Filled, outlined, icon and menu triggers. All variants re-point a single token rather than hard-coding a colour.',
        covers: ['FilledButton', 'OutlinedButton', 'RoundedButton', 'BurgerButton'],
        component: defineAsyncComponent(() => import('./sections/ButtonsSection.vue')),
    },
    {
        slug: 'forms',
        title: 'Form fields',
        group: 'Forms',
        description: 'Inputs, selects and toggles. Every field reads the shared `--fields-*` tokens, so one override restyles the whole set.',
        covers: ['Textfield', 'Selectbox', 'Multibox', 'Checkbox', 'Toggle', 'DropZone'],
        component: defineAsyncComponent(() => import('./sections/FormsSection.vue')),
    },
    {
        slug: 'data-display',
        title: 'Data display',
        group: 'Content',
        description: 'Surfaces and structures for presenting content: cards, collapsible panels and the virtualised data table.',
        covers: ['CardTemplate', 'QuoteCard', 'Accordion', 'DataTable'],
        component: defineAsyncComponent(() => import('./sections/DataDisplaySection.vue')),
    },
    {
        slug: 'feedback',
        title: 'Feedback',
        group: 'Content',
        description: 'Loading, transient messages and modal dialogs — the pieces that report what the app is doing.',
        covers: ['Loader', 'SnackBar', 'BaseModal'],
        component: defineAsyncComponent(() => import('./sections/FeedbackSection.vue')),
    },
];

export const defaultSlug = sections[0].slug;

export function findSection(slug: string | undefined): Section | undefined {
    return sections.find((section) => section.slug === slug);
}

/** Sections bucketed by `group`, preserving the order they are declared in. */
export function groupedSections(): Array<{ group: string; items: Section[] }> {
    const groups: Array<{ group: string; items: Section[] }> = [];

    for (const section of sections) {
        const existing = groups.find((entry) => entry.group === section.group);
        if (existing) {
            existing.items.push(section);
        } else {
            groups.push({ group: section.group, items: [section] });
        }
    }

    return groups;
}
