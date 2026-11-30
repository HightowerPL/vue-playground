<template>
    <motion.figure
        class="cat-tile"
        :class="{ 'is-loaded': loaded, 'is-broken': broken }"
        :style="{ aspectRatio: String(ratio) }"
        :initial="{ opacity: 0, y: 40 }"
        :while-in-view="{ opacity: 1, y: 0 }"
        :in-view-options="{ amount: 0.15, once: true }"
        :transition="{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }"
    >
        <button
            type="button"
            class="cat-tile__open"
            :aria-label="`Open cat ${index + 1} in full view`"
            @click="emit('open')"
        >
            <img
                v-if="!broken"
                class="cat-tile__image"
                :src="cat.url"
                alt=""
                loading="lazy"
                decoding="async"
                @load="loaded = true"
                @error="broken = true"
            >
            <span v-else class="cat-tile__broken">Image unavailable</span>
        </button>

        <span v-if="isGif" class="cat-tile__tag">GIF</span>

        <div class="cat-tile__actions">
            <button
                type="button"
                class="cat-tile__action"
                :class="{ 'is-active': favourite }"
                :aria-pressed="favourite"
                :aria-label="favourite ? 'Remove from favourites' : 'Add to favourites'"
                @click="emit('toggle-favourite')"
            >
                <OhVueIcon :name="favourite ? 'bi-heart-fill' : 'bi-heart'" />
            </button>
            <button
                type="button"
                class="cat-tile__action"
                aria-label="Open in full view"
                tabindex="-1"
                @click="emit('open')"
            >
                <OhVueIcon name="bi-arrows-angle-expand" />
            </button>
        </div>
    </motion.figure>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { motion } from 'motion-v';
import { OhVueIcon } from 'oh-vue-icons';
import { aspectRatio, type Cat } from '../types';

const props = defineProps<{
    cat: Cat;
    index: number;
    favourite: boolean;
}>();

const emit = defineEmits<{
    (e: 'open'): void;
    (e: 'toggle-favourite'): void;
}>();

const loaded = ref(false);
const broken = ref(false);

const ratio = computed(() => aspectRatio(props.cat));
const isGif = computed(() => props.cat.url.toLowerCase().endsWith('.gif'));
</script>

<style scoped lang="scss">
.cat-tile {
    position: relative;
    margin: 0;
    overflow: hidden;
    border-radius: var(--radius-lg);
    background-color: var(--color-bg-sunken);
    isolation: isolate;

    // Shimmer until the image has loaded — the box already has its final size.
    &::before {
        content: '';
        position: absolute;
        inset: 0;
        background-image: linear-gradient(90deg, transparent 0%, var(--color-bg-faint) 50%, transparent 100%);
        background-size: 200% 100%;
        background-repeat: no-repeat;
        animation: cat-shimmer 1.4s ease-in-out infinite;
        transition: opacity var(--duration);

        @media (prefers-reduced-motion: reduce) {
            animation: none;
        }
    }

    &.is-loaded::before,
    &.is-broken::before {
        opacity: 0;
        animation: none;
    }

    // Gradient that lifts the action buttons off bright photos.
    &::after {
        content: '';
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
        background: linear-gradient(to top, rgb(var(--rgb-pure-black) / .55) 0%, transparent 45%);
        opacity: 0;
        transition: opacity var(--duration);
    }

    &:hover::after,
    &:focus-within::after {
        opacity: 1;
    }

    &__open {
        display: block;
        width: 100%;
        height: 100%;
        padding: 0;
        border: 0;
        border-radius: inherit;
        background: none;
        cursor: zoom-in;

        &:focus-visible {
            outline: 3px solid var(--color-accent);
            outline-offset: -3px;
        }
    }

    &__image {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0;
        transform: scale(1.04);
        transition:
            opacity var(--duration-slow) ease,
            transform .8s var(--ease-out-quint);

        .is-loaded & {
            opacity: 1;
            transform: scale(1);
        }

        .cat-tile:hover & {
            transform: scale(1.06);
        }
    }

    &__broken {
        display: grid;
        place-items: center;
        height: 100%;
        font-size: var(--text-xs);
        color: var(--color-text-muted);
    }

    &__tag {
        position: absolute;
        top: var(--space-3);
        left: var(--space-3);
        z-index: 2;
        padding: var(--space-0-5) var(--space-2);
        border-radius: var(--radius-sm);
        background-color: rgb(var(--rgb-pure-black) / .6);
        color: var(--color-white);
        font-size: var(--text-xs);
        font-weight: var(--font-bold);
        letter-spacing: .06em;
        backdrop-filter: blur(4px);
    }

    &__actions {
        position: absolute;
        right: var(--space-3);
        bottom: var(--space-3);
        z-index: 2;
        display: flex;
        gap: var(--space-2);
        opacity: 0;
        transform: translateY(6px);
        transition: opacity var(--duration), transform var(--duration) var(--ease-out-quint);

        .cat-tile:hover &,
        .cat-tile:focus-within & {
            opacity: 1;
            transform: translateY(0);
        }

        // Touch screens have no hover — keep the actions reachable.
        @media (hover: none) {
            opacity: 1;
            transform: none;
        }
    }

    &__action {
        display: grid;
        place-items: center;
        width: 36px;
        height: 36px;
        padding: 0;
        border: 0;
        border-radius: var(--radius-full);
        background-color: rgb(var(--rgb-white) / .9);
        color: var(--color-black);
        transition: transform var(--duration-fast), background-color var(--duration-fast), color var(--duration-fast);

        svg {
            fill: currentColor;
        }

        &:hover {
            transform: scale(1.1);
        }

        &:active {
            transform: scale(.92);
        }

        &.is-active {
            background-color: var(--color-danger);
            color: var(--color-white);
        }
    }
}

// A favourited tile keeps its heart visible even without hover.
.cat-tile__actions:has(.is-active) {
    opacity: 1;
    transform: none;
}

@keyframes cat-shimmer {
    from { background-position: 150% 0; }
    to   { background-position: -50% 0; }
}
</style>
