<template>
    <div class="data-table" :class="{ 'data-table--virtual': isVirtual }">
        <div
            ref="scrollContainer"
            class="data-table__scroll"
            :style="isVirtual ? { height: containerHeight } : undefined"
            @scroll="handleScroll"
        >
            <table class="table" :class="{ 'table--fixed-rows': isVirtual }" :aria-busy="loading">
                <thead class="table__head">
                    <tr>
                        <th
                            v-for="column in columns"
                            :key="column.field"
                            class="table__th"
                            :class="[
                                alignClass(column),
                                { 'table__th--sortable': column.sortable, 'table__th--sorted': sortField === column.field },
                            ]"
                            :style="column.width ? { width: column.width } : undefined"
                            :aria-sort="ariaSort(column)"
                        >
                            <button
                                v-if="column.sortable"
                                type="button"
                                class="table__sort"
                                @click="toggleSort(column.field)"
                            >
                                {{ column.name }}
                                <span class="table__sort-icon" aria-hidden="true">
                                    {{ sortIcon(column.field) }}
                                </span>
                            </button>
                            <template v-else>{{ column.name }}</template>
                        </th>
                    </tr>
                </thead>

                <tbody class="table__body">
                    <tr v-if="loading && $slots.loading">
                        <td class="table__state" :colspan="columns.length">
                            <slot name="loading" />
                        </td>
                    </tr>

                    <template v-else-if="loading">
                        <tr
                            v-for="rowIndex in skeletonRows"
                            :key="`skeleton-${rowIndex}`"
                            class="table__tr table__tr--skeleton"
                            aria-hidden="true"
                        >
                            <td
                                v-for="(column, colIndex) in columns"
                                :key="column.field"
                                class="table__td"
                                :class="alignClass(column)"
                            >
                                <span
                                    class="table__skeleton"
                                    :style="{
                                        width: skeletonWidth(rowIndex, colIndex),
                                        animationDelay: `${rowIndex * 80}ms`,
                                    }"
                                ></span>
                            </td>
                        </tr>
                    </template>

                    <tr v-else-if="!sortedData.length">
                        <td class="table__state" :colspan="columns.length">
                            <slot name="empty">No records to display.</slot>
                        </td>
                    </tr>

                    <template v-else>
                        <!-- Spacers keep the scrollbar honest while only the visible slice is rendered -->
                        <tr v-if="isVirtual && offsetY > 0" aria-hidden="true">
                            <td :colspan="columns.length" :style="{ height: `${offsetY}px`, padding: 0, border: 0 }"></td>
                        </tr>

                        <tr
                            v-for="(row, index) in visibleRows"
                            :key="rowKey(row, startIndex + index)"
                            class="table__tr"
                            :class="{ 'table__tr--clickable': clickableRows }"
                            :style="isVirtual ? { height: `${rowHeight}px` } : undefined"
                            @click="clickableRows && emit('row-click', row)"
                        >
                            <td
                                v-for="column in columns"
                                :key="column.field"
                                class="table__td"
                                :class="alignClass(column)"
                            >
                                <slot
                                    :name="`cell-${column.field}`"
                                    :row="row"
                                    :value="row[column.field]"
                                >
                                    <button
                                        v-if="column.field === 'actions'"
                                        type="button"
                                        class="table__action"
                                        title="Edit"
                                        @click.stop="emit('edit', row)"
                                    >
                                        <OhVueIcon name="io-pencil-sharp" />
                                    </button>
                                    <template v-else>{{ row[column.field] }}</template>
                                </slot>
                            </td>
                        </tr>

                        <tr v-if="isVirtual && bottomSpacer > 0" aria-hidden="true">
                            <td :colspan="columns.length" :style="{ height: `${bottomSpacer}px`, padding: 0, border: 0 }"></td>
                        </tr>
                    </template>
                </tbody>
            </table>
        </div>

        <div v-if="$slots.footer" class="data-table__footer">
            <slot name="footer" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { OhVueIcon } from 'oh-vue-icons';

export interface DataTableColumn {
    name: string;
    field: string;
    sortable?: boolean;
    align?: 'left' | 'center' | 'right';
    width?: string;
}

type Row = Record<string, any>;
type SortDirection = 'asc' | 'desc';

const props = withDefaults(defineProps<{
    columns: DataTableColumn[];
    data: Row[];
    loading?: boolean;
    skeletonRows?: number;
    rowKeyField?: string;
    clickableRows?: boolean;
    virtualScroll?: boolean;
    virtualScrollThreshold?: number;
    rowHeight?: number;
    containerHeight?: string;
}>(), {
    loading: false,
    skeletonRows: 8,
    rowKeyField: 'id',
    clickableRows: false,
    virtualScroll: true,
    virtualScrollThreshold: 50,
    rowHeight: 52,
    containerHeight: '500px',
});

const emit = defineEmits<{
    (e: 'edit', row: Row): void;
    (e: 'row-click', row: Row): void;
}>();

// ── sorting ────────────────────────────────────────────────────────────────
const sortField = ref<string | null>(null);
const sortDirection = ref<SortDirection>('asc');

const toggleSort = (field: string) => {
    if (sortField.value !== field) {
        sortField.value = field;
        sortDirection.value = 'asc';
    } else if (sortDirection.value === 'asc') {
        sortDirection.value = 'desc';
    } else {
        sortField.value = null;
    }
};

const compare = (a: unknown, b: unknown) => {
    if (a == null) return 1;
    if (b == null) return -1;
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
};

const sortedData = computed(() => {
    const field = sortField.value;
    if (!field) return props.data;
    const dir = sortDirection.value === 'asc' ? 1 : -1;
    return [...props.data].sort((a, b) => compare(a[field], b[field]) * dir);
});

const sortIcon = (field: string) => {
    if (sortField.value !== field) return '↕';
    return sortDirection.value === 'asc' ? '↑' : '↓';
};

const ariaSort = (column: DataTableColumn) => {
    if (!column.sortable) return undefined;
    if (sortField.value !== column.field) return 'none';
    return sortDirection.value === 'asc' ? 'ascending' : 'descending';
};

// ── virtual scrolling ──────────────────────────────────────────────────────
const scrollContainer = ref<HTMLElement | null>(null);
const scrollTop = ref(0);

const isVirtual = computed(
    () => props.virtualScroll && !props.loading && sortedData.value.length > props.virtualScrollThreshold,
);

const visibleRowCount = computed(() => Math.ceil(parseInt(props.containerHeight) / props.rowHeight) + 2);

const startIndex = computed(() => {
    if (!isVirtual.value) return 0;
    // The sticky header sits inside the scroll area, so subtract one row of it.
    return Math.max(0, Math.floor(scrollTop.value / props.rowHeight) - 1);
});

const endIndex = computed(() => {
    if (!isVirtual.value) return sortedData.value.length;
    return Math.min(startIndex.value + visibleRowCount.value, sortedData.value.length);
});

const visibleRows = computed(() => sortedData.value.slice(startIndex.value, endIndex.value));
const offsetY = computed(() => startIndex.value * props.rowHeight);
const bottomSpacer = computed(() => (sortedData.value.length - endIndex.value) * props.rowHeight);

const handleScroll = (event: Event) => {
    if (!isVirtual.value) return;
    scrollTop.value = (event.target as HTMLElement).scrollTop;
};

// New data or a new sort order starts from the top.
watch([() => props.data, sortField, sortDirection], () => {
    scrollTop.value = 0;
    if (scrollContainer.value) scrollContainer.value.scrollTop = 0;
});

// ── helpers ────────────────────────────────────────────────────────────────
const alignClass = (column: DataTableColumn) => `table__cell--${column.align ?? 'left'}`;
const rowKey = (row: Row, index: number) => row[props.rowKeyField] ?? index;

// Deterministic "random" widths so skeleton rows look like real, uneven text
// without jumping around on every re-render.
const SKELETON_WIDTHS = ['45%', '70%', '55%', '85%', '60%', '40%', '75%'];
const skeletonWidth = (row: number, col: number) =>
    SKELETON_WIDTHS[(row * 3 + col * 5) % SKELETON_WIDTHS.length];
</script>

<style scoped lang="scss">
.data-table {
    width: 100%;
    background-color: var(--table-bg-color);
    border: 1px solid var(--table-border-color);
    border-radius: var(--table-border-radius);
    box-shadow: var(--table-box-shadow);
    overflow: hidden;

    &__scroll {
        // Styling comes from the global scrollbar (styles/components/_scrollbar.scss);
        // the table only re-points the thumb colour through its own token.
        --scrollbar-thumb-color: var(--table-scrollbar-color);

        overflow-x: auto;

        .data-table--virtual & {
            overflow-y: auto;
        }
    }

    &__footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-4);
        padding: var(--space-3) var(--table-cell-padding-x);
        border-top: 1px solid var(--table-border-color);
        background-color: var(--table-head-bg-color);
        font-size: var(--text-sm);
        color: var(--table-head-font-color);
    }
}
</style>
