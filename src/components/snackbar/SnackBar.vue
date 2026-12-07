<template>
    <section
        class="snackbars"
        :class="[`snackbars--${snackbar.position}`, isTop ? 'snackbars--top' : 'snackbars--bottom']"
        aria-live="polite"
        aria-label="Notifications"
    >
        <TransitionGroup name="snackbar" tag="div" class="snackbars__list">
            <SnackbarItem
                v-for="item in ordered"
                :key="item.id"
                :item="item"
                @dismiss="snackbar.hide(item.id)"
            />
        </TransitionGroup>
    </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useSnackbar } from '@/store/snackbar';
import SnackbarItem from './SnackbarItem.vue';

const snackbar = useSnackbar();

const isTop = computed(() => snackbar.position.startsWith('top'));

// The newest bar always sits nearest the screen edge it is pinned to.
const ordered = computed(() =>
    isTop.value ? [...snackbar.items].reverse() : snackbar.items
);
</script>

<style scoped lang="scss">
.snackbars {
    position: fixed;
    z-index: var(--z-snackbar);
    width: min(400px, calc(100vw - var(--space-8)));
    pointer-events: none;

    &--top    { top: var(--space-7);    --snack-enter-y: -24px; }
    &--bottom { bottom: var(--space-7); --snack-enter-y: 24px; }

    &--top-left,     &--bottom-left   { left: var(--space-7); }
    &--top-right,    &--bottom-right  { right: var(--space-7); }
    &--top-center,   &--bottom-center { left: 50%; transform: translateX(-50%); }

    &__list {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
    }

    // On a phone every position collapses to a full-width strip.
    @media (max-width: 639px) {
        left: var(--space-4);
        right: var(--space-4);
        width: auto;
        transform: none;
    }

    // Below the mobile top bar, which would otherwise cover them.
    @media (max-width: 1023px) {
        &--top { top: calc(var(--topbar-height) + var(--space-3)); }
    }
}
</style>
