<template>
    <aside class="filters" aria-label="Product filters">
        <div class="filters__head">
            <h3 class="filters__title">Filters</h3>
            <button
                v-if="activeCount > 0"
                type="button"
                class="filters__reset"
                @click="emit('reset')"
            >
                Clear all ({{ activeCount }})
            </button>
        </div>

        <!-- Search -->
        <section class="filters__group">
            <label class="filters__label" for="product-search">Search</label>
            <input
                id="product-search"
                v-model="filters.search"
                type="search"
                class="form__input w-full"
                placeholder="e.g. backpack, ring…"
            >
        </section>

        <!-- Categories -->
        <section class="filters__group">
            <span class="filters__label">Category</span>
            <div class="filters__chips">
                <button
                    v-for="category in categories"
                    :key="category.name"
                    type="button"
                    class="chip"
                    :class="{ 'chip--active': filters.categories.includes(category.name) }"
                    :aria-pressed="filters.categories.includes(category.name)"
                    @click="toggleCategory(category.name)"
                >
                    {{ category.name }}
                    <span class="chip__count">{{ category.count }}</span>
                </button>
            </div>
        </section>

        <!-- Price -->
        <section class="filters__group">
            <span class="filters__label">Price (USD)</span>
            <div class="filters__price">
                <input
                    v-model.number="minPriceModel"
                    type="number"
                    min="0"
                    class="form__input"
                    :placeholder="`${Math.floor(priceBounds.min)}`"
                    aria-label="Minimum price"
                >
                <span class="filters__dash">–</span>
                <input
                    v-model.number="maxPriceModel"
                    type="number"
                    min="0"
                    class="form__input"
                    :placeholder="`${Math.ceil(priceBounds.max)}`"
                    aria-label="Maximum price"
                >
            </div>
            <div class="filters__chips">
                <button
                    v-for="preset in pricePresets"
                    :key="preset.label"
                    type="button"
                    class="chip chip--sm"
                    :class="{ 'chip--active': filters.minPrice === preset.min && filters.maxPrice === preset.max }"
                    @click="applyPreset(preset)"
                >
                    {{ preset.label }}
                </button>
            </div>
        </section>

        <!-- Rating -->
        <section class="filters__group">
            <span class="filters__label">Rating</span>
            <div class="filters__ratings" role="radiogroup" aria-label="Minimum rating">
                <button
                    v-for="option in ratingOptions"
                    :key="option.value"
                    type="button"
                    role="radio"
                    class="rating-option"
                    :class="{ 'rating-option--active': filters.minRating === option.value }"
                    :aria-checked="filters.minRating === option.value"
                    @click="filters.minRating = option.value"
                >
                    <span v-if="option.value" class="rating-option__stars" aria-hidden="true">
                        <span v-for="i in 5" :key="i" :class="{ 'is-on': i <= option.value }">★</span>
                    </span>
                    {{ option.label }}
                </button>
            </div>
        </section>
    </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { ProductFiltersState } from '../types';

const filters = defineModel<ProductFiltersState>({ required: true });

defineProps<{
    categories: Array<{ name: string; count: number }>;
    priceBounds: { min: number; max: number };
    activeCount: number;
}>();

const emit = defineEmits<{ (e: 'reset'): void }>();

const pricePresets = [
    { label: 'Under $25', min: null, max: 25 },
    { label: '$25 – $100', min: 25, max: 100 },
    { label: '$100 – $500', min: 100, max: 500 },
    { label: '$500+', min: 500, max: null },
] as const;

const ratingOptions = [
    { value: 0, label: 'Any rating' },
    { value: 4, label: '& up' },
    { value: 3, label: '& up' },
];

const toggleCategory = (name: string) => {
    const list = filters.value.categories;
    filters.value.categories = list.includes(name) ? list.filter((c) => c !== name) : [...list, name];
};

const applyPreset = (preset: (typeof pricePresets)[number]) => {
    const isActive = filters.value.minPrice === preset.min && filters.value.maxPrice === preset.max;
    filters.value.minPrice = isActive ? null : preset.min;
    filters.value.maxPrice = isActive ? null : preset.max;
};

// An emptied number input gives '' — store that as "no limit".
const toLimit = (value: unknown) => (value === '' || value == null || Number.isNaN(value) ? null : Number(value));

const minPriceModel = computed({
    get: () => filters.value.minPrice ?? '',
    set: (v) => (filters.value.minPrice = toLimit(v)),
});

const maxPriceModel = computed({
    get: () => filters.value.maxPrice ?? '',
    set: (v) => (filters.value.maxPrice = toLimit(v)),
});
</script>

<style scoped lang="scss">
.filters {
    display: grid;
    gap: var(--space-7);
    padding: var(--space-7);
    background-color: var(--color-bg-raised);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    text-align: left;

    @media (min-width: 1280px) {
        position: sticky;
        top: var(--space-7);
    }

    &__head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--space-2);
    }

    &__title {
        margin: 0;
        font-size: var(--text-lg);
        line-height: 1;
    }

    &__reset {
        padding: 0;
        border: 0;
        background: none;
        font-size: var(--text-xs);
        color: var(--color-accent);

        &:hover {
            color: var(--color-accent-hover);
            text-decoration: underline;
        }
    }

    &__group {
        display: grid;
        gap: var(--space-3);
    }

    &__label {
        font-size: var(--text-xs);
        font-weight: var(--font-bold);
        letter-spacing: .06em;
        text-transform: uppercase;
        color: var(--color-text-muted);
    }

    &__chips {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
    }

    &__price {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        gap: var(--space-2);

        .form__input {
            min-width: 0;
            width: 100%;
        }
    }

    &__dash {
        color: var(--color-text-muted);
    }

    &__ratings {
        display: grid;
        gap: var(--space-1);
    }
}

.chip {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-1) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-full);
    background: none;
    color: var(--color-text);
    font-size: var(--text-sm);
    font-weight: var(--font-normal);
    text-transform: capitalize;
    transition: background-color var(--duration-fast), border-color var(--duration-fast), color var(--duration-fast);

    &:hover {
        border-color: var(--color-accent);
    }

    &--sm {
        font-size: var(--text-xs);
    }

    &--active {
        background-color: var(--color-accent);
        border-color: var(--color-accent);
        color: var(--color-accent-contrast);
    }

    &__count {
        font-size: var(--text-xs);
        opacity: .6;
    }
}

.rating-option {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border: 1px solid transparent;
    border-radius: var(--radius);
    background: none;
    color: var(--color-text);
    font-size: var(--text-sm);
    font-weight: var(--font-normal);
    text-align: left;

    &:hover {
        background-color: var(--color-accent-subtle);
    }

    &--active {
        border-color: var(--color-accent);
        background-color: var(--color-accent-subtle);
    }

    &__stars {
        letter-spacing: 1px;
        color: var(--color-rating-empty);

        .is-on {
            color: var(--color-rating);
        }
    }
}
</style>
