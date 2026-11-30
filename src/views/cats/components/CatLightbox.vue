<template>
    <Teleport to="body">
        <Transition name="lightbox">
            <div
                v-if="cat"
                class="lightbox"
                role="dialog"
                aria-modal="true"
                aria-label="Cat viewer"
                @click.self="emit('close')"
            >
                <div class="lightbox__bar">
                    <span class="lightbox__counter">{{ index + 1 }} / {{ total }}</span>

                    <div class="lightbox__tools">
                        <button
                            type="button"
                            class="lightbox__tool"
                            :class="{ 'is-active': favourite }"
                            :aria-pressed="favourite"
                            :aria-label="favourite ? 'Remove from favourites' : 'Add to favourites'"
                            @click="emit('toggle-favourite')"
                        >
                            <OhVueIcon :name="favourite ? 'bi-heart-fill' : 'bi-heart'" />
                        </button>
                        <a
                            class="lightbox__tool"
                            :href="cat.url"
                            target="_blank"
                            rel="noopener"
                            aria-label="Open original in a new tab"
                        >
                            <OhVueIcon name="bi-box-arrow-up-right" />
                        </a>
                        <button
                            ref="closeButton"
                            type="button"
                            class="lightbox__tool"
                            aria-label="Close"
                            @click="emit('close')"
                        >
                            <OhVueIcon name="bi-x-lg" />
                        </button>
                    </div>
                </div>

                <button
                    type="button"
                    class="lightbox__nav lightbox__nav--prev"
                    :disabled="index === 0"
                    aria-label="Previous cat"
                    @click="emit('navigate', -1)"
                >
                    <OhVueIcon name="bi-chevron-left" />
                </button>

                <Transition :name="`slide-${direction}`" mode="out-in">
                    <img
                        :key="cat.id"
                        class="lightbox__image"
                        :src="cat.url"
                        alt=""
                        @click="emit('close')"
                    >
                </Transition>

                <button
                    type="button"
                    class="lightbox__nav lightbox__nav--next"
                    :disabled="index >= total - 1"
                    aria-label="Next cat"
                    @click="emit('navigate', 1)"
                >
                    <OhVueIcon name="bi-chevron-right" />
                </button>

                <p class="lightbox__hint">← → to browse · Esc to close</p>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onUnmounted, ref, watch } from 'vue';
import { OhVueIcon } from 'oh-vue-icons';
import type { Cat } from '../types';

const props = defineProps<{
    cat: Cat | null;
    index: number;
    total: number;
    favourite: boolean;
}>();

const emit = defineEmits<{
    (e: 'close'): void;
    (e: 'navigate', step: 1 | -1): void;
    (e: 'toggle-favourite'): void;
}>();

const closeButton = ref<HTMLButtonElement | null>(null);
const direction = ref<'next' | 'prev'>('next');

watch(
    () => props.index,
    (now, before) => {
        direction.value = now >= before ? 'next' : 'prev';
    },
);

const onKeydown = (event: KeyboardEvent) => {
    if (!props.cat) return;
    if (event.key === 'Escape') emit('close');
    else if (event.key === 'ArrowRight' && props.index < props.total - 1) emit('navigate', 1);
    else if (event.key === 'ArrowLeft' && props.index > 0) emit('navigate', -1);
    else if (event.key.toLowerCase() === 'f') emit('toggle-favourite');
};

// Listen only while open, and move focus into the dialog when it appears.
watch(
    () => Boolean(props.cat),
    async (open) => {
        if (open) {
            window.addEventListener('keydown', onKeydown);
            await nextTick();
            closeButton.value?.focus();
        } else {
            window.removeEventListener('keydown', onKeydown);
        }
    },
);

onUnmounted(() => window.removeEventListener('keydown', onKeydown));
</script>

<style scoped lang="scss">
.lightbox {
    position: fixed;
    inset: 0;
    z-index: var(--z-modal);
    display: grid;
    grid-template-columns: auto 1fr auto;
    grid-template-rows: auto 1fr auto;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-4);
    background-color: rgb(var(--rgb-pure-black) / .88);
    backdrop-filter: blur(6px);
    color: var(--color-white);

    &__bar {
        grid-column: 1 / -1;
        display: flex;
        align-items: center;
        justify-content: space-between;
    }

    &__counter {
        font-size: var(--text-sm);
        font-variant-numeric: tabular-nums;
        opacity: .75;
    }

    &__tools {
        display: flex;
        gap: var(--space-2);
    }

    &__tool,
    &__nav {
        display: grid;
        place-items: center;
        padding: 0;
        border: 0;
        border-radius: var(--radius-full);
        background-color: rgb(var(--rgb-white) / .12);
        color: var(--color-white);
        transition: background-color var(--duration-fast), transform var(--duration-fast);

        svg {
            fill: currentColor;
        }

        &:hover:not(:disabled) {
            background-color: rgb(var(--rgb-white) / .25);
            color: var(--color-white);
        }

        &:focus-visible {
            outline: 2px solid var(--color-accent);
            outline-offset: 2px;
        }
    }

    &__tool {
        width: 40px;
        height: 40px;

        &.is-active {
            background-color: var(--color-danger);
        }
    }

    &__nav {
        width: 48px;
        height: 48px;

        svg {
            width: 22px;
            height: 22px;
        }

        &:disabled {
            opacity: .25;
            cursor: default;
        }

        @media (max-width: 639px) {
            position: absolute;
            bottom: var(--space-6);

            &--prev { left: var(--space-6); }
            &--next { right: var(--space-6); }
        }
    }

    &__image {
        grid-column: 2;
        justify-self: center;
        max-width: 100%;
        max-height: calc(100vh - 160px);
        object-fit: contain;
        border-radius: var(--radius);
        box-shadow: var(--shadow-lg);
        cursor: zoom-out;

        @media (max-width: 639px) {
            grid-column: 1 / -1;
        }
    }

    &__hint {
        grid-column: 1 / -1;
        margin: 0;
        text-align: center;
        font-size: var(--text-xs);
        opacity: .5;

        @media (hover: none) {
            display: none;
        }
    }
}

// ── transitions ─────────────────────────────────────────────────────────────
.lightbox-enter-active,
.lightbox-leave-active {
    transition: opacity var(--duration) ease;
}

.lightbox-enter-from,
.lightbox-leave-to {
    opacity: 0;
}

.slide-next-enter-active,
.slide-next-leave-active,
.slide-prev-enter-active,
.slide-prev-leave-active {
    transition: opacity var(--duration-fast) ease, transform var(--duration-fast) var(--ease-out-quint);
}

.slide-next-enter-from,
.slide-prev-leave-to {
    opacity: 0;
    transform: translateX(24px);
}

.slide-next-leave-to,
.slide-prev-enter-from {
    opacity: 0;
    transform: translateX(-24px);
}
</style>
