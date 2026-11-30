<template>
    <div class="container-fluid">
        <div class="product-grid py-8">
            <PageHeader
                class="product-grid__header"
                title="Products"
                subtitle="Fetched from Fake Store API"
            >
                <template #actions>
                    <Selectbox
                        v-model="filters.sort"
                        class="product-grid__sort"
                        name="product-sort"
                        label="Sort by"
                        :options="sortOptions"
                    />
                </template>
            </PageHeader>

            <ProductFilters
                v-model="filters"
                class="product-grid__filters"
                :categories="categories"
                :price-bounds="priceBounds"
                :active-count="activeFilterCount"
                @reset="resetFilters"
            />

            <section class="product-grid__results">
                <div class="product-grid__summary">
                    <span v-if="loading">Loading products…</span>
                    <span v-else>
                        <strong>{{ visibleProducts.length }}</strong>
                        of {{ products.length }} products
                    </span>
                </div>

                <p v-if="error" class="product-grid__error">{{ error }}</p>

                <div class="product-grid__list">
                    <template v-if="loading">
                        <div v-for="i in 8" :key="`skeleton-${i}`" class="product-skeleton" aria-hidden="true">
                            <div class="product-skeleton__media"></div>
                            <div class="product-skeleton__line" style="width: 40%"></div>
                            <div class="product-skeleton__line" style="width: 90%"></div>
                            <div class="product-skeleton__line" style="width: 70%"></div>
                            <div class="product-skeleton__line product-skeleton__line--lg" style="width: 30%"></div>
                        </div>
                    </template>

                    <TransitionGroup v-else name="product" appear>
                        <ProductCard v-for="product in visibleProducts" :key="product.id" :product="product" />
                    </TransitionGroup>
                </div>

                <div v-if="!loading && !error && visibleProducts.length === 0" class="product-grid__empty">
                    <p>No products match these filters.</p>
                    <OutlinedButton small @click="resetFilters">Clear filters</OutlinedButton>
                </div>
            </section>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import ProductCard from './components/ProductCard.vue';
import ProductFilters from './components/ProductFilters.vue';
import PageHeader from '@/components/layout/PageHeader.vue';
import Selectbox from '@/components/fields/Selectbox.vue';
import OutlinedButton from '@/components/buttons/OutlinedButton.vue';
// @ts-ignore — plain JS API module
import { apiGetProducts } from '@/api/products.js';
import { createDefaultFilters, type Product, type ProductFiltersState, type ProductSort } from './types';

const products = ref<Product[]>([]);
const loading = ref(true);
const error = ref('');
const filters = ref<ProductFiltersState>(createDefaultFilters());

const sortOptions: Array<{ value: ProductSort; text: string }> = [
    { value: 'featured', text: 'Featured' },
    { value: 'price-asc', text: 'Price: low to high' },
    { value: 'price-desc', text: 'Price: high to low' },
    { value: 'rating', text: 'Best rated' },
    { value: 'popular', text: 'Most reviewed' },
    { value: 'name', text: 'Name A–Z' },
];

const getProducts = async () => {
    loading.value = true;
    error.value = '';
    try {
        // Fake Store has 20 products — fetch them all and filter client-side.
        const { data } = await apiGetProducts(20);
        products.value = data;
    } catch (e) {
        error.value = 'Could not load products. Check your connection and try again.';
        console.error(e);
    } finally {
        loading.value = false;
    }
};

onMounted(getProducts);

// ── filter options derived from the data ──────────────────────────────────
const categories = computed(() => {
    const counts = new Map<string, number>();
    products.value.forEach((p) => counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
});

const priceBounds = computed(() => {
    if (!products.value.length) return { min: 0, max: 0 };
    const prices = products.value.map((p) => p.price);
    return { min: Math.min(...prices), max: Math.max(...prices) };
});

// ── filtering + sorting ────────────────────────────────────────────────────
const visibleProducts = computed(() => {
    const f = filters.value;
    const query = f.search.trim().toLowerCase();

    const result = products.value.filter((p) => {
        if (query && !`${p.title} ${p.description}`.toLowerCase().includes(query)) return false;
        if (f.categories.length && !f.categories.includes(p.category)) return false;
        if (f.minPrice != null && p.price < f.minPrice) return false;
        if (f.maxPrice != null && p.price > f.maxPrice) return false;
        if (f.minRating && p.rating.rate < f.minRating) return false;
        return true;
    });

    const sorters: Record<ProductSort, ((a: Product, b: Product) => number) | null> = {
        featured: null,
        'price-asc': (a, b) => a.price - b.price,
        'price-desc': (a, b) => b.price - a.price,
        rating: (a, b) => b.rating.rate - a.rating.rate,
        popular: (a, b) => b.rating.count - a.rating.count,
        name: (a, b) => a.title.localeCompare(b.title),
    };
    const sorter = sorters[f.sort];
    return sorter ? [...result].sort(sorter) : result;
});

const activeFilterCount = computed(() => {
    const f = filters.value;
    return (
        (f.search.trim() ? 1 : 0) +
        f.categories.length +
        (f.minPrice != null || f.maxPrice != null ? 1 : 0) +
        (f.minRating ? 1 : 0)
    );
});

const resetFilters = () => {
    // Keep the chosen sort order — it is not a filter.
    filters.value = { ...createDefaultFilters(), sort: filters.value.sort };
};
</script>

<style scoped lang="scss">
.product-grid {
    display: grid;
    grid-template-columns: 1fr;
    align-items: start;
    gap: var(--space-7);

    @media (min-width: 1280px) {
        grid-template-areas:
            'header header'
            'filters results';
        grid-template-columns: 280px minmax(0, 1fr);
        gap: var(--space-7) var(--space-8);
    }

    &__header {
        grid-area: header;
    }

    &__sort {
        min-width: 220px;
        text-align: left;
    }

    &__filters {
        grid-area: filters;
    }

    &__results {
        grid-area: results;
        display: grid;
        gap: var(--space-4);
        min-width: 0;
        overflow-x: hidden;
    }

    &__summary {
        text-align: left;
        font-size: var(--text-sm);
        color: var(--color-text-muted);

        strong {
            color: var(--color-text);
        }
    }

    &__list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        gap: var(--space-6);
    }

    &__error {
        margin: 0;
        padding: var(--space-3) var(--space-4);
        border: 1px solid var(--color-danger);
        border-radius: var(--radius);
        color: var(--color-danger);
        font-size: var(--text-sm);
        text-align: left;
    }

    &__empty {
        display: grid;
        justify-items: center;
        gap: var(--space-4);
        padding: var(--space-12) var(--space-4);
        border: 1px dashed var(--color-border);
        border-radius: var(--radius);
        color: var(--color-text-muted);

        p {
            margin: 0;
        }
    }
}

// ── skeleton ────────────────────────────────────────────────────────────────
.product-skeleton {
    display: grid;
    gap: var(--space-3);
    padding-bottom: var(--space-4);
    background-color: var(--color-bg-raised);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    overflow: hidden;

    &__media,
    &__line {
        background-color: var(--color-bg-sunken);
        background-image: linear-gradient(90deg, transparent 0%, var(--color-bg-faint) 50%, transparent 100%);
        background-size: 200% 100%;
        background-repeat: no-repeat;
        animation: product-skeleton 1.4s ease-in-out infinite;

        @media (prefers-reduced-motion: reduce) {
            animation: none;
        }
    }

    &__media {
        aspect-ratio: 1;
    }

    &__line {
        height: var(--space-3);
        margin: 0 var(--space-4);
        border-radius: var(--radius-full);

        &--lg {
            height: var(--space-6);
            margin-top: var(--space-2);
        }
    }
}

@keyframes product-skeleton {
    from { background-position: 150% 0; }
    to   { background-position: -50% 0; }
}

// ── list transitions ────────────────────────────────────────────────────────
.product-enter-active,
.product-leave-active {
    transition: opacity var(--duration) ease, transform var(--duration) var(--ease-out-quint);
}

.product-enter-from,
.product-leave-to {
    opacity: 0;
    transform: scale(.96);
}

// Leaving cards drop out of the flow so the rest can glide into place.
.product-leave-active {
    position: absolute;
    visibility: hidden;
}

.product-move {
    transition: transform var(--duration-slow) var(--ease-out-quint);
}
</style>
