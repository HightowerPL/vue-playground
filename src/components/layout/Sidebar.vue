<template>
    <nav class="sidebar"
        :class="[ isSidebarOpen ? 'opened' : '' ]"
    >
        <div class="sidebar__header">
            <h1 class="text-2xl font-bold">PORTAL</h1>
        </div>
        <div class="sidebar__body">

            <div v-for="item in items" :key="item.id" class="mt-6">

                <p class="uppercase font-bold  text-green px-4 mb-4">{{ item.name }}</p>

                <ul class="sidebar__nav mb-6" v-if="item.subitems && item.subitems.length > 0">
                    <li v-for="subitem in item.subitems" :key="subitem.id" class="sidebar__nav-item">
                        <router-link
                            data-n="PRODUCTS"
                            class="sidebar__nav-link"
                            :to="subitem.path"
                        >
                            <OhVueIcon
                                class="sidebar__icon"
                                :name="subitem.icon"
                            />
                            {{ subitem.name }}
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
                <OhVueIcon class="sidebar__theme-icon" name="io-pencil" />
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

const globalStore = useGlobalStore();
const { isSidebarOpen, isDarkMode } = storeToRefs(globalStore);

const sidebarIsDarkMode = ref(isDarkMode.value);

const items = ref([
    { 
        id: 1, 
        name: 'General',
        path: '',
        subitems: [
            { id: 110, name: 'Home', path: '/', icon: 'ri-home-5-fill' },
            { id: 216, name: 'To do', path: '/todolist', icon: 'co-todoist' },
            { id: 227, name: 'Snackbar', path: '/snack', icon: 'fa-flag' },
            { id: 234, name: 'Cats', path: '/cats', icon: 'fa-cat' },
            { id: 248, name: 'Form', path: '/form', icon: 'si-formstack' },
            { id: 259, name: 'Products', path: '/products', icon: 'io-cart-sharp' },
            { id: 260, name: 'Quotes', path: '/quotes', icon: 'bi-chat-left-quote-fill' },
            { id: 260, name: 'Components', path: '/components', icon: 'bi-chat-left-quote-fill' },
        ]
    },
]);

            // { id: 15, name: 'Teams', path: '/teams', icon: 'fa-people-arrows' },
            // { id: 16, name: 'Players', path: '/players', icon: 'bi-people-fill' },


watch(sidebarIsDarkMode, () => {
    globalStore.toggleDarkMode()
})

</script>

<style scoped lang="scss">


</style>