<template>
    <div class="py-8">
        <div class="container-sm mx-auto cats">
            <PageHeader title="Cats" :subtitle="subtitle">
                <template #actions>
                    <div class="segmented" role="tablist" aria-label="Gallery">
                        <button
                            v-for="tab in tabs"
                            :key="tab.value"
                            type="button"
                            role="tab"
                            class="segmented__option"
                            :class="{ 'is-active': view === tab.value }"
                            :aria-selected="view === tab.value"
                            @click="setView(tab.value)"
                        >
                            <OhVueIcon :name="tab.icon" class="segmented__icon" />
                            {{ tab.label }}
                            <span v-if="tab.value === 'favourites' && favourites.length" class="segmented__count">
                                {{ favourites.length }}
                            </span>
                        </button>
                    </div>
                </template>
            </PageHeader>

            <p v-if="error" class="cats__error">
                {{ error }}
                <button type="button" class="cats__retry" @click="loadMore">Try again</button>
            </p>

            <!-- Masonry: tiles are dealt into the shortest column, so appending never reshuffles what is on screen -->
            <div ref="gridRef" class="masonry" :style="{ '--columns': columnCount }">
                <div v-for="(column, c) in columns" :key="c" class="masonry__column">
                    <CatTile
                        v-for="item in column"
                        :key="item.cat.id"
                        :cat="item.cat"
                        :index="item.index"
                        :favourite="isFavourite(item.cat.id)"
                        @open="openLightbox(item.index)"
                        @toggle-favourite="toggleFavourite(item.cat)"
                    />

                    <template v-if="showSkeleton">
                        <div
                            v-for="s in 3"
                            :key="`skeleton-${s}`"
                            class="masonry__skeleton"
                            :style="{ aspectRatio: String(skeletonRatios[(c + s) % skeletonRatios.length]) }"
                        ></div>
                    </template>
                </div>
            </div>

            <div v-if="view === 'favourites' && favourites.length === 0" class="cats__empty">
                <OhVueIcon name="bi-heart" class="cats__empty-icon" />
                <p>No favourites yet.</p>
                <p class="cats__empty-hint">Hover a cat and tap the heart to keep it here.</p>
            </div>

            <!-- Sentinel for infinite scroll -->
            <!-- v-show, not v-if: the observer must keep watching the same element across tab switches -->
            <div v-show="view !== 'favourites'" ref="sentinel" class="cats__sentinel">
                <span v-if="loading && items.length" class="cats__loading">
                    <span></span><span></span><span></span>
                </span>
            </div>
        </div>

        <CatLightbox
            :cat="lightboxCat"
            :index="lightboxIndex"
            :total="visibleCats.length"
            :favourite="lightboxCat ? isFavourite(lightboxCat.id) : false"
            @close="lightboxIndex = -1"
            @navigate="navigate"
            @toggle-favourite="lightboxCat && toggleFavourite(lightboxCat)"
        />
    </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';
import { OhVueIcon } from 'oh-vue-icons';
import PageHeader from '@/components/layout/PageHeader.vue';
import CatTile from './components/CatTile.vue';
import CatLightbox from './components/CatLightbox.vue';
import useFavouriteCats from './useFavouriteCats';
import { aspectRatio, type Cat, type CatSource } from './types';
// @ts-ignore — plain JS API module
import apiGetCats from '@/api/cats.js';

type GalleryView = CatSource | 'favourites';

const PAGE_SIZE = 12;
// If the sentinel is still on screen after a page lands, keep going — but
// never more than this many pages in a row without the user scrolling.
const MAX_CHAINED_LOADS = 4;

const tabs: Array<{ value: GalleryView; label: string; icon: string }> = [
    { value: 'photos', label: 'Photos', icon: 'bi-images' },
    { value: 'gifs', label: 'GIFs', icon: 'bi-film' },
    { value: 'favourites', label: 'Favourites', icon: 'bi-heart-fill' },
];

const { favourites, isFavourite, toggleFavourite } = useFavouriteCats();

const view = ref<GalleryView>('photos');
// Which source `cats` currently holds — lets Favourites → Photos return to the
// list already loaded instead of starting over.
const loadedSource = ref<CatSource>('photos');
const cats = ref<Cat[]>([]);
const loading = ref(false);
const error = ref('');
const seen = new Set<string>();
let requestId = 0;

const visibleCats = computed(() => (view.value === 'favourites' ? favourites.value : cats.value));
const items = computed(() => visibleCats.value.map((cat, index) => ({ cat, index })));

const subtitle = computed(() => {
    if (view.value === 'favourites') return `${favourites.value.length} saved in this browser`;
    return 'From The Cat API — scroll for more, click a cat to open it';
});

// ── loading ────────────────────────────────────────────────────────────────
const loadMore = async () => {
    if (loading.value || view.value === 'favourites') return;

    const source = view.value;
    const id = ++requestId;
    loading.value = true;
    error.value = '';

    try {
        const { data } = await apiGetCats({ limit: PAGE_SIZE, type: source });
        if (id !== requestId) return; // tab changed while this was in flight

        // The API serves random images, so repeats happen — drop them.
        const fresh = (data as Cat[]).filter((cat) => !seen.has(cat.id));
        fresh.forEach((cat) => seen.add(cat.id));
        cats.value = [...cats.value, ...fresh];
    } catch (e) {
        if (id !== requestId) return;
        error.value = 'Could not fetch more cats.';
        console.error(e);
    } finally {
        if (id === requestId) loading.value = false;
    }
};

const setView = (next: GalleryView) => {
    if (next === view.value) return;
    view.value = next;
    lightboxIndex.value = -1;
    if (next === 'favourites') return;

    if (next !== loadedSource.value) {
        requestId++; // invalidate any request for the previous source
        loading.value = false;
        loadedSource.value = next;
        cats.value = [];
        seen.clear();
    }
    nextTick(fillViewport);
};

// ── infinite scroll ────────────────────────────────────────────────────────
const sentinel = ref<HTMLElement | null>(null);
// Start fetching a little before the user actually reaches the end.
const PREFETCH_MARGIN = 600;
let observer: IntersectionObserver | null = null;
let filling = false;

// Measured directly rather than read from the observer: its callback lands
// asynchronously, so right after a page renders it would still report the old state.
const sentinelNearViewport = () => {
    const el = sentinel.value;
    if (!el || view.value === 'favourites') return false;
    return el.getBoundingClientRect().top < window.innerHeight + PREFETCH_MARGIN;
};

// Loads pages until the sentinel leaves the viewport (or the cap is hit), so a
// tall screen never ends up stuck with a half-empty grid and nothing to scroll.
const fillViewport = async () => {
    if (filling) return;
    filling = true;
    try {
        for (let i = 0; i < MAX_CHAINED_LOADS; i++) {
            await loadMore();
            await nextTick();
            if (error.value || !sentinelNearViewport()) break;
        }
    } finally {
        filling = false;
    }
};

const observeSentinel = () => {
    observer?.disconnect();
    observer = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting) fillViewport();
        },
        { rootMargin: `0px 0px ${PREFETCH_MARGIN}px 0px` },
    );
    if (sentinel.value) observer.observe(sentinel.value);
};

// ── masonry ────────────────────────────────────────────────────────────────
const gridRef = ref<HTMLElement | null>(null);
const columnCount = ref(3);
let resizeObserver: ResizeObserver | null = null;

const updateColumns = (width: number) => {
    columnCount.value = width < 480 ? 1 : width < 768 ? 2 : 3;
};

const columns = computed(() => {
    const cols = Array.from({ length: columnCount.value }, () => [] as typeof items.value);
    const heights = new Array(columnCount.value).fill(0);

    items.value.forEach((item) => {
        // Greedy: each tile goes to the currently shortest column. Heights are
        // relative (1 / aspect ratio) because every column has the same width.
        const target = heights.indexOf(Math.min(...heights));
        cols[target].push(item);
        heights[target] += 1 / aspectRatio(item.cat);
    });

    return cols;
});

const showSkeleton = computed(() => loading.value && cats.value.length === 0 && view.value !== 'favourites');
const skeletonRatios = [0.8, 1.25, 1, 0.75, 1.4];

// ── lightbox ───────────────────────────────────────────────────────────────
const lightboxIndex = ref(-1);
const lightboxCat = computed(() => visibleCats.value[lightboxIndex.value] ?? null);

const openLightbox = (index: number) => {
    lightboxIndex.value = index;
};

const navigate = (step: 1 | -1) => {
    const next = lightboxIndex.value + step;
    if (next < 0 || next >= visibleCats.value.length) return;
    lightboxIndex.value = next;

    // Browsing towards the end quietly fetches the next page.
    if (view.value !== 'favourites' && next >= cats.value.length - 3) loadMore();
};

// ── lifecycle ──────────────────────────────────────────────────────────────
onMounted(() => {
    if (gridRef.value) {
        updateColumns(gridRef.value.clientWidth);
        resizeObserver = new ResizeObserver(([entry]) => updateColumns(entry.contentRect.width));
        resizeObserver.observe(gridRef.value);
    }
    observeSentinel();
    fillViewport();
});

onUnmounted(() => {
    observer?.disconnect();
    resizeObserver?.disconnect();
    requestId++;
});
</script>

<style scoped lang="scss">
.cats {
    display: grid;
    gap: var(--space-8);

    &__error {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-4);
        margin: 0;
        padding: var(--space-3) var(--space-4);
        border: 1px solid var(--color-danger);
        border-radius: var(--radius);
        color: var(--color-danger);
        font-size: var(--text-sm);
    }

    &__retry {
        padding: var(--space-1) var(--space-3);
        border: 1px solid currentColor;
        border-radius: var(--radius-full);
        background: none;
        color: inherit;
        font-size: var(--text-xs);
    }

    &__empty {
        display: grid;
        justify-items: center;
        gap: var(--space-2);
        padding: var(--space-12) var(--space-4);
        border: 1px dashed var(--color-border);
        border-radius: var(--radius-lg);
        color: var(--color-text-muted);

        p {
            margin: 0;
        }
    }

    &__empty-icon {
        width: 32px;
        height: 32px;
        margin-bottom: var(--space-2);
        fill: var(--color-danger);
    }

    &__empty-hint {
        font-size: var(--text-sm);
    }

    &__sentinel {
        display: grid;
        place-items: center;
        min-height: var(--space-10);
    }

    &__loading {
        display: flex;
        gap: var(--space-2);

        span {
            width: 8px;
            height: 8px;
            border-radius: var(--radius-full);
            background-color: var(--color-accent);
            animation: cats-bounce 1s ease-in-out infinite;

            &:nth-child(2) { animation-delay: .15s; }
            &:nth-child(3) { animation-delay: .3s; }
        }
    }
}

// ── segmented control ──────────────────────────────────────────────────────
.segmented {
    display: inline-flex;
    gap: var(--space-1);
    padding: var(--space-1);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-full);
    background-color: var(--color-bg-raised);

    &__option {
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
        padding: var(--space-2) var(--space-4);
        border: 0;
        border-radius: var(--radius-full);
        background: none;
        color: var(--color-text-muted);
        font-size: var(--text-sm);
        font-weight: var(--font-medium);
        transition: background-color var(--duration-fast), color var(--duration-fast);

        &:hover {
            color: var(--color-text);
        }

        &.is-active {
            background-color: var(--color-accent);
            color: var(--color-accent-contrast);
        }

        &:focus-visible {
            outline: 2px solid var(--color-accent);
            outline-offset: 2px;
        }
    }

    &__icon {
        width: 14px;
        height: 14px;
        fill: currentColor;

        @media (max-width: 479px) {
            display: none;
        }
    }

    &__count {
        min-width: 18px;
        padding: 0 var(--space-1);
        border-radius: var(--radius-full);
        background-color: rgb(var(--rgb-pure-black) / .15);
        font-size: var(--text-xs);
        line-height: 18px;
        text-align: center;
    }
}

// ── masonry ────────────────────────────────────────────────────────────────
.masonry {
    display: grid;
    grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
    gap: var(--space-4);
    align-items: start;

    @media (min-width: 768px) {
        gap: var(--space-6);
    }

    &__column {
        display: grid;
        gap: var(--space-4);

        @media (min-width: 768px) {
            gap: var(--space-6);
        }
    }

    &__skeleton {
        border-radius: var(--radius-lg);
        background-color: var(--color-bg-sunken);
        background-image: linear-gradient(90deg, transparent 0%, var(--color-bg-faint) 50%, transparent 100%);
        background-size: 200% 100%;
        background-repeat: no-repeat;
        animation: cats-shimmer 1.4s ease-in-out infinite;

        @media (prefers-reduced-motion: reduce) {
            animation: none;
        }
    }
}

@keyframes cats-shimmer {
    from { background-position: 150% 0; }
    to   { background-position: -50% 0; }
}

@keyframes cats-bounce {
    0%, 100% { transform: translateY(0); opacity: .5; }
    50%      { transform: translateY(-6px); opacity: 1; }
}
</style>
