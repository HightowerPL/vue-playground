<template>
    <!-- Mobile-only top bar: the sidebar is off-canvas below 1024px and this
         burger is the way to open it. -->
    <header class="topbar">
        <router-link to="/" class="topbar__brand">PORTAL</router-link>

        <BurgerButton
            :class="[ isSidebarOpen ? 'opened' : '' ]"
            :aria-label="isSidebarOpen ? 'Close menu' : 'Open menu'"
            :aria-expanded="isSidebarOpen"
            aria-controls="sidebar"
            @click="globalStore.toggleSidebar()"
        />
    </header>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import BurgerButton from '@/components/buttons/BurgerButton.vue';
import { useGlobalStore } from '@/store/global.ts';

const globalStore = useGlobalStore();
const { isSidebarOpen } = storeToRefs(globalStore);

const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && isSidebarOpen.value) globalStore.hideSidebar();
};

onMounted(() => window.addEventListener('keydown', closeOnEscape));
onBeforeUnmount(() => window.removeEventListener('keydown', closeOnEscape));
</script>

<style scoped lang="scss">
.topbar {
    position: sticky;
    top: 0;
    // Above the open sidebar, so the burger can close it again.
    z-index: var(--z-burger);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    height: var(--topbar-height);
    padding-inline: var(--space-4) var(--space-2);
    border-bottom: 1px solid var(--color-border);
    background-color: color-mix(in srgb, var(--color-bg-raised) 85%, transparent);
    -webkit-backdrop-filter: blur(10px);
    backdrop-filter: blur(10px);

    @media screen and (min-width: 640px) {
        padding-inline: var(--space-7) var(--space-4);
    }

    @media screen and (min-width: 1024px) {
        display: none;
    }

    &__brand {
        font-family: var(--font-display);
        font-size: var(--text-xl);
        line-height: 1;
        letter-spacing: .04em;
        color: var(--color-text);
    }
}
</style>
