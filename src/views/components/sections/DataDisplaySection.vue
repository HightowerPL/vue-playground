<template>
    <div class="sections">
        <ComponentPreview
            title="CardTemplate"
            import-path="@/components/cards/CardTemplate.vue"
            description="The surface every other card is built on. Renders a div, or a router-link when `url` is set. Variant classes re-point the card tokens — including the field tokens, so inputs dropped inside stay legible."
            dark
            :api="cardApi"
            :code="cardCode"
        >
            <div class="grid-cards">
                <CardTemplate>
                    <h4 class="card-demo__title">Default</h4>
                    <p class="card-demo__body">Sits on the raised surface and follows the theme.</p>
                </CardTemplate>

                <CardTemplate class="card--white">
                    <h4 class="card-demo__title">.card--white</h4>
                    <p class="card-demo__body">Forces a light surface in both themes.</p>
                </CardTemplate>

                <CardTemplate class="card--green">
                    <h4 class="card-demo__title">.card--green</h4>
                    <p class="card-demo__body">Accent surface, with contrast text.</p>
                </CardTemplate>

                <CardTemplate url="/components/buttons">
                    <h4 class="card-demo__title">With url</h4>
                    <p class="card-demo__body">Renders as a router-link — this one goes to Buttons.</p>
                </CardTemplate>
            </div>
        </ComponentPreview>

        <ComponentPreview
            title="QuoteCard"
            import-path="@/components/cards/QuoteCard.vue"
            description="A testimonial built on CardTemplate. Everything comes from one `quote` object, and the component ships a default so it renders without props."
            dark
            stage-width="520px"
            :api="quoteApi"
            :code="quoteCode"
        >
            <QuoteCard :quote="quote" />
        </ComponentPreview>

        <ComponentPreview
            title="Accordion"
            import-path="@/components/accordion/Accordion.vue"
            description="A self-contained collapsible panel. Each instance keeps its own open state — there is no group coordination, so several can be open at once."
            :api="accordionApi"
            :code="accordionCode"
        >
            <div class="stack">
                <Accordion label="What is in the boilerplate?">
                    <template #content>
                        <p>A three-layer token system, a themed component set and this library view.</p>
                    </template>
                </Accordion>
                <Accordion label="Can two be open at the same time?">
                    <template #content>
                        <p>Yes — open the one above to see it. State is local to each Accordion.</p>
                    </template>
                </Accordion>
            </div>
        </ComponentPreview>

        <ComponentPreview
            title="DataTable"
            import-path="@/components/tables/DataTable.vue"
            description="Renders a plain table under the row threshold and switches to a virtualised body above it. The demo below holds 200 rows, so virtual scrolling is active."
            :api="tableApi"
            :code="tableCode"
        >
            <div class="table-demo">
                <DataTable :columns="columns" :data="rows" container-height="320px" />
            </div>

            <template #controls>
                <span class="control">rows: <code>{{ rows.length }}</code></span>
                <span class="control">threshold: <code>50</code></span>
            </template>
        </ComponentPreview>

        <p class="note">
            <strong>Note:</strong> a column with <code>field: 'actions'</code> renders an edit button that emits
            <code>edit(row)</code> — the parent decides what happens. Any cell can be replaced with a
            <code>#cell-&lt;field&gt;</code> slot. See <code>/data</code> for a live example.
        </p>
    </div>
</template>

<script setup lang="ts">
import ComponentPreview from '../ComponentPreview.vue';
import CardTemplate from '@/components/cards/CardTemplate.vue';
import QuoteCard from '@/components/cards/QuoteCard.vue';
import Accordion from '@/components/accordion/Accordion.vue';
import DataTable from '@/components/tables/DataTable.vue';
import type { PropSpec } from '../registry';

const quote = {
    message:
        'A design system is not a project. It is a product serving products — and the moment a value is written twice, it has already started drifting.',
    author: 'Nathan Curtis',
    job: 'Design systems consultant',
    image: 'https://picsum.photos/seed/quote/400/400',
};

const columns = [
    { name: 'ID', field: 'id' },
    { name: 'Name', field: 'name' },
    { name: 'Role', field: 'role' },
    { name: 'Location', field: 'location' },
];

const roles = ['Designer', 'Frontend', 'Backend', 'QA', 'Product'];
const places = ['Kraków', 'London', 'Berlin', 'Lisbon', 'Warsaw'];

const rows = Array.from({ length: 200 }, (_, i) => ({
    id: i + 1,
    name: `Person ${String(i + 1).padStart(3, '0')}`,
    role: roles[i % roles.length],
    location: places[i % places.length],
}));

const cardApi: PropSpec[] = [
    { name: 'url', type: 'string', default: "''", description: 'When set, the card renders as a router-link to this path.' },
    { name: 'default slot', type: 'slot', description: 'The card body.' },
];

const quoteApi: PropSpec[] = [
    { name: 'quote', type: '{ message, author, job, image }', description: 'Falls back to a built-in placeholder when omitted.' },
];

const accordionApi: PropSpec[] = [
    { name: 'label', type: 'string', required: true, description: 'The always-visible trigger text.' },
    { name: '#content', type: 'slot', description: 'The collapsible body. Note it is a named slot, not the default one.' },
];

const tableApi: PropSpec[] = [
    { name: 'columns', type: '{ name, field, sortable?, align?, width? }[]', required: true, description: '`name` is the heading, `field` the key read off each row. `sortable` makes the header clickable.' },
    { name: 'data', type: 'Record<string, any>[]', required: true },
    { name: 'loading', type: 'boolean', default: 'false', description: 'Renders skeleton rows under the real headers (replace with a `#loading` slot).' },
    { name: 'skeletonRows', type: 'number', default: '8', description: 'How many placeholder rows to show while loading.' },
    { name: 'rowKeyField', type: 'string', default: "'id'" },
    { name: 'clickableRows', type: 'boolean', default: 'false', description: 'Emits `row-click(row)` when a row is clicked.' },
    { name: '#cell-<field>', type: 'slot', description: 'Custom cell content, receives `{ row, value }`. Also `#empty` and `#footer`.' },
    { name: 'virtualScroll', type: 'boolean', default: 'true' },
    { name: 'virtualScrollThreshold', type: 'number', default: '50', description: 'Row count above which virtualisation kicks in.' },
    { name: 'rowHeight', type: 'number', default: '52', description: 'Estimated row height in px — drives the scroll maths.' },
    { name: 'containerHeight', type: 'string', default: "'500px'" },
];

const cardCode = `<CardTemplate>
    <h3>Plain card</h3>
</CardTemplate>

<CardTemplate url="/products" class="card--green">
    <h3>Links somewhere</h3>
</CardTemplate>`;

const quoteCode = `<QuoteCard :quote="{
    message: 'A design system is a product serving products.',
    author: 'Nathan Curtis',
    job: 'Design systems consultant',
    image: '/avatar.jpg',
}" />`;

const accordionCode = `<Accordion label="What is in the boilerplate?">
    <template #content>
        <p>A three-layer token system and a themed component set.</p>
    </template>
</Accordion>`;

const tableCode = `<DataTable
    :columns="[
        { name: 'ID', field: 'id' },
        { name: 'Name', field: 'name' },
    ]"
    :data="rows"
    container-height="320px"
/>`;
</script>

<style scoped lang="scss">
.sections {
    display: grid;
    gap: var(--space-10);
}

.stack {
    display: grid;
    gap: var(--space-4);
    width: 100%;
}

.grid-cards {
    display: grid;
    gap: var(--space-4);
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    width: 100%;
}

.card-demo {
    &__title {
        margin: 0 0 var(--space-2);
        font-size: var(--text-m);
    }

    &__body {
        margin: 0;
        font-size: var(--text-sm);
        opacity: .8;
    }
}

.table-demo {
    width: 100%;
    min-width: 0;
    overflow-x: auto;
}

.control {
    font-size: var(--text-xs);
    color: var(--color-text-muted);

    code {
        color: var(--color-accent);
    }
}

.note {
    margin: 0;
    padding: var(--space-4);
    border-left: 2px solid var(--color-danger);
    background-color: var(--color-bg-raised);
    border-radius: var(--radius-sm);
    color: var(--color-text-muted);
    font-size: var(--text-sm);
    max-width: 80ch;

    code { color: var(--color-accent) }
    strong { color: var(--color-text) }
}
</style>
