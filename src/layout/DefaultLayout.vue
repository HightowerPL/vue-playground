<template>
    <div class="h-screen w-screen relative">
        <div class="bg-pattern" aria-hidden="true"></div>

        <div class="flex flex-row h-screen w-screen overflow-y-hidden relative z-20">
            <Sidebar />
            <div class="flex flex-col flex-1 h-screen overflow-hidden overflow-y-auto"  >
                <Header />
                <!-- Side gutter for every view on small screens; on desktop
                     the views set their own widths. -->
                <main class="flex-1 w-full px-4 sm:px-7 lg:px-0">
                    <slot />
                </main>
                <ModalController/>
                <SnackBar/>
                <ThemeEditorPanel/>
            </div>
        </div>
    </div>

</template>

<script setup lang="ts">

import SnackBar from '../components/snackbar/SnackBar.vue'
import Sidebar from '../components/layout/Sidebar.vue'
import Header from '../components/layout/Header.vue'
import { useGlobalStore } from '../store/global.ts'
import { router } from '../router'
import ModalController from '../components/modals/ModalController.vue';
import ThemeEditorPanel from '../components/theme-editor/ThemeEditorPanel.vue';

const globalStore = useGlobalStore();

router.beforeEach((_to, _from, next) => {
    globalStore.hideSidebar()
    next()
});
</script>
