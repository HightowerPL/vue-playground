<template>
    <article class="product-card">
        <div class="product-card__media">
            <img
                class="product-card__image"
                :src="product.image"
                :alt="product.title"
                loading="lazy"
            >

            <div class="product-card__badges">
                <span v-if="isBestseller" class="product-card__badge product-card__badge--hot">Bestseller</span>
                <span v-if="isTopRated" class="product-card__badge">Top rated</span>
            </div>

            <span class="product-card__category">{{ product.category }}</span>
        </div>

        <div class="product-card__body">
            <div class="product-card__rating" :title="`${product.rating.rate} out of 5`">
                <span class="stars" :style="{ '--rating': product.rating.rate }" aria-hidden="true">★★★★★</span>
                <span class="product-card__rate">{{ product.rating.rate.toFixed(1) }}</span>
                <span class="product-card__reviews">({{ product.rating.count }} reviews)</span>
            </div>

            <h3 class="product-card__title" :title="product.title">{{ product.title }}</h3>
            <p class="product-card__description">{{ product.description }}</p>
        </div>

        <footer class="product-card__footer">
            <div class="product-card__price">
                <span class="product-card__price-now">{{ formatPrice(product.price) }}</span>
                <span v-if="product.price >= 50" class="product-card__shipping">Free shipping</span>
            </div>

            <button
                type="button"
                class="product-card__cart"
                :class="{ 'is-added': justAdded }"
                :aria-label="`Add ${product.title} to cart`"
                @click="addToCart"
            >
                <OhVueIcon :name="justAdded ? 'bi-check-lg' : 'io-cart-sharp'" />
                <span>{{ justAdded ? 'Added' : 'Add' }}</span>
            </button>
        </footer>
    </article>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { OhVueIcon } from 'oh-vue-icons';
import { useSnackbar } from '@/store/snackbar';
import { formatPrice, type Product } from '../types';

const props = defineProps<{ product: Product }>();

const snackbar = useSnackbar();
const justAdded = ref(false);
let resetTimer: ReturnType<typeof setTimeout> | null = null;

const isBestseller = computed(() => props.product.rating.count >= 400);
const isTopRated = computed(() => props.product.rating.rate >= 4.5);

const addToCart = () => {
    justAdded.value = true;
    snackbar.show({
        content: `“${props.product.title}” added to cart`,
        type: 'success',
        operationType: null,
        timeout: 3000,
    });

    if (resetTimer) clearTimeout(resetTimer);
    resetTimer = setTimeout(() => (justAdded.value = false), 1500);
};

onUnmounted(() => {
    if (resetTimer) clearTimeout(resetTimer);
});
</script>

<style scoped lang="scss">
.product-card {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    background-color: var(--color-bg-raised);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    color: var(--color-text);
    text-align: left;
    transition:
        transform var(--duration) var(--ease-out-quint),
        box-shadow var(--duration) var(--ease-out-quint),
        border-color var(--duration);

    &:hover {
        transform: translateY(-4px);
        box-shadow: var(--shadow-lg);
        border-color: var(--color-accent-soft);
    }

    // ── media ───────────────────────────────────────────────────────────────
    &__media {
        position: relative;
        aspect-ratio: 1;
        // Product shots are cut out on white, so the frame stays white in both themes.
        background-color: var(--color-white);
        overflow: hidden;
    }

    &__image {
        position: absolute;
        inset: 12%;
        width: 76%;
        height: 76%;
        object-fit: contain;
        transition: transform var(--duration-slow) var(--ease-out-quint);

        .product-card:hover & {
            transform: scale(1.06);
        }
    }

    &__badges {
        position: absolute;
        top: var(--space-3);
        left: var(--space-3);
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-1);
    }

    &__badge {
        padding: var(--space-0-5) var(--space-2);
        border-radius: var(--radius-sm);
        background-color: var(--color-accent);
        color: var(--color-accent-contrast);
        font-size: var(--text-xs);
        font-weight: var(--font-bold);
        text-transform: uppercase;
        letter-spacing: .04em;

        &--hot {
            background-color: var(--color-danger);
            color: var(--color-white);
        }
    }

    &__category {
        position: absolute;
        bottom: var(--space-3);
        left: var(--space-3);
        padding: var(--space-0-5) var(--space-2);
        border-radius: var(--radius-full);
        background-color: rgb(var(--rgb-black) / .75);
        color: var(--color-white);
        font-size: var(--text-xs);
        text-transform: capitalize;
        backdrop-filter: blur(4px);
    }

    // ── body ────────────────────────────────────────────────────────────────
    &__body {
        display: grid;
        align-content: start;
        gap: var(--space-2);
        flex: 1;
        padding: var(--space-4) var(--space-4) 0;
    }

    &__rating {
        display: flex;
        align-items: center;
        gap: var(--space-1);
        font-size: var(--text-xs);
    }

    &__rate {
        font-weight: var(--font-bold);
    }

    &__reviews {
        color: var(--color-text-muted);
    }

    &__title {
        margin: 0;
        font-family: var(--font-body);
        font-size: var(--text-base);
        font-weight: var(--font-medium);
        line-height: 1.35;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }

    &__description {
        margin: 0;
        font-size: var(--text-sm);
        color: var(--color-text-muted);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }

    // ── footer ──────────────────────────────────────────────────────────────
    &__footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-3);
        padding: var(--space-4);
    }

    &__price {
        display: grid;
    }

    &__price-now {
        font-size: var(--text-m);
        font-weight: var(--font-bold);
        line-height: 1.1;
    }

    &__shipping {
        font-size: var(--text-xs);
        color: var(--color-accent);
    }

    &__cart {
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
        padding: var(--space-2) var(--space-4);
        border-radius: var(--radius-full);
        background-color: var(--color-accent);
        color: var(--color-accent-contrast);
        font-size: var(--text-sm);
        transition: background-color var(--duration-fast), transform var(--duration-fast);

        svg {
            fill: currentColor;
        }

        &:hover {
            background-color: var(--color-accent-hover);
        }

        &:active {
            transform: scale(.96);
        }

        &.is-added {
            background-color: var(--color-accent-subtle);
            color: var(--color-accent);
        }
    }
}

// Partial stars: a gradient clipped to the glyphs fills `--rating` out of 5.
.stars {
    --percent: calc(var(--rating) / 5 * 100%);
    font-size: var(--text-sm);
    letter-spacing: 1px;
    line-height: 1;
    background: linear-gradient(
        90deg,
        var(--color-rating) var(--percent),
        var(--color-rating-empty) var(--percent)
    );
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
}
</style>
