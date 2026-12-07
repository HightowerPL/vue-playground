<template>
    <nav class="sidebar"
        id="sidebar"
        aria-label="Main"
        :class="[ isSidebarOpen ? 'opened' : '' ]"
    >
        <div class="sidebar__header">
            <h1 class="text-2xl font-bold">V3P</h1>
        </div>
        <div class="sidebar__body">

            <div v-for="group in PAGE_GROUPS" :key="group.name" class="mt-6 first:mt-4">

                <p class="uppercase font-bold text-xs tracking-widest text-green px-4 mb-3">{{ group.name }}</p>

                <ul class="sidebar__nav" v-if="group.pages.length > 0">
                    <li v-for="page in group.pages" :key="page.path" class="sidebar__nav-item">
                        <router-link
                            class="sidebar__nav-link"
                            :to="page.path"
                        >
                            <OhVueIcon
                                class="sidebar__icon"
                                :name="page.icon"
                            />
                            {{ page.name }}
                        </router-link>
                    </li>
                </ul>
            </div>

        </div>


        <div class="sidebar__footer">
            <Toggle
                :label="sidebarIsDarkMode ? 'Dark Mode' : 'Light Mode'"
                name="dark_mode"
                v-model="sidebarIsDarkMode"
            />

            <button
                type="button"
                class="sidebar__theme-btn"
                title="Open the theme editor"
                @click="globalStore.toggleThemeEditor()"
            >
                <OhVueIcon class="sidebar__theme-icon" name="bi-palette-fill" />
                Theme
            </button>
        </div> 
    </nav>
</template>

<script setup lang="ts">
import { OhVueIcon } from 'oh-vue-icons';
import { ref, watch } from 'vue';
import { useGlobalStore } from '@/store/global.ts';
import { storeToRefs } from 'pinia';
import Toggle from '@/components/fields/Toggle.vue';
import { PAGE_GROUPS } from '@/router/pages';

const globalStore = useGlobalStore();
const { isSidebarOpen, isDarkMode } = storeToRefs(globalStore);

const sidebarIsDarkMode = ref(isDarkMode.value);

watch(sidebarIsDarkMode, () => {
    globalStore.toggleDarkMode()
})

</script>

<style scoped lang="scss">


</style>