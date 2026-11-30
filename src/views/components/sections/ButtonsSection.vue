<template>
    <div class="sections">
        <ComponentPreview
            title="FilledButton"
            import-path="@/components/buttons/FilledButton.vue"
            description="The primary action. Colour variants only re-point --btn-bg-color, so a theme change carries through without touching the component."
            :api="filledApi"
            :code="filledCode"
        >
            <FilledButton>Save changes</FilledButton>
            <FilledButton color="blue">Info</FilledButton>
            <FilledButton color="red">Delete</FilledButton>
            <FilledButton color="black">Neutral</FilledButton>
            <FilledButton small>Small</FilledButton>
            <FilledButton :is-loading="loading" @click="runLoading">
                {{ loading ? 'Working' : 'Click to load' }}
            </FilledButton>
        </ComponentPreview>

        <ComponentPreview
            title="OutlinedButton"
            import-path="@/components/buttons/OutlinedButton.vue"
            description="The secondary action. Same props as FilledButton — it fills in on hover rather than at rest."
            :api="filledApi"
            :code="outlinedCode"
        >
            <OutlinedButton>Cancel</OutlinedButton>
            <OutlinedButton color="blue">Info</OutlinedButton>
            <OutlinedButton color="red">Delete</OutlinedButton>
            <OutlinedButton small>Small</OutlinedButton>
        </ComponentPreview>

        <ComponentPreview
            title="RoundedButton"
            import-path="@/components/buttons/RoundedButton.vue"
            description="A fixed-size circular target for a single icon. It carries no colour of its own — pass utilities for the surface you need."
            :api="roundedApi"
            :code="roundedCode"
        >
            <RoundedButton class="bg-accent">
                <OhVueIcon class="w-5 h-5 fill-black" name="io-pencil" />
            </RoundedButton>
            <RoundedButton class="bg-rose">
                <OhVueIcon class="w-5 h-5 fill-white" name="fa-trash" />
            </RoundedButton>
            <RoundedButton class="border border-line">
                <OhVueIcon class="w-5 h-5 fill-white" name="io-close-outline" />
            </RoundedButton>
        </ComponentPreview>

        <ComponentPreview
            title="BurgerButton"
            import-path="@/components/buttons/BurgerButton.vue"
            description="The mobile menu trigger. It animates between the bars and the cross when the `opened` class is present, and hides itself from 1024px up — so this demo keeps it visible on its own."
            :code="burgerCode"
        >
            <div class="burger-demo">
                <BurgerButton :class="[burgerOpen ? 'opened' : '']" @click="burgerOpen = !burgerOpen" />
                <span class="burger-demo__state">class: {{ burgerOpen ? 'opened' : '—' }}</span>
            </div>
        </ComponentPreview>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { OhVueIcon } from 'oh-vue-icons';
import ComponentPreview from '../ComponentPreview.vue';
import FilledButton from '@/components/buttons/FilledButton.vue';
import OutlinedButton from '@/components/buttons/OutlinedButton.vue';
import RoundedButton from '@/components/buttons/RoundedButton.vue';
import BurgerButton from '@/components/buttons/BurgerButton.vue';
import type { PropSpec } from '../registry';

const loading = ref(false);
const burgerOpen = ref(false);

function runLoading() {
    loading.value = true;
    setTimeout(() => (loading.value = false), 1600);
}

const filledApi: PropSpec[] = [
    { name: 'color', type: "'green' | 'blue' | 'red' | 'black'", default: "'green'", description: 'Maps to a .btn-* variant, which re-points --btn-bg-color at a semantic token.' },
    { name: 'isLoading', type: 'boolean', default: 'false', description: 'Swaps the label for a Loader and disables the button.' },
    { name: 'small', type: 'boolean', default: 'false', description: 'Applies the .btn--small size tokens.' },
    { name: 'full', type: 'boolean', default: 'false', description: 'Stretches the button to the full width of its container.' },
];

const roundedApi: PropSpec[] = [
    { name: 'type', type: "'button' | 'submit' | 'reset'", default: "'button'", description: 'Native button type.' },
];

const filledCode = `<FilledButton color="green" @click="save">Save changes</FilledButton>
<FilledButton color="red" small>Delete</FilledButton>
<FilledButton :is-loading="isSaving">Save</FilledButton>`;

const outlinedCode = `<OutlinedButton @click="cancel">Cancel</OutlinedButton>
<OutlinedButton color="red" small>Delete</OutlinedButton>`;

const roundedCode = `<RoundedButton class="bg-accent" @click="edit">
    <OhVueIcon class="w-5 h-5 fill-black" name="io-pencil" />
</RoundedButton>`;

const burgerCode = `<BurgerButton
    :class="[isSidebarOpen ? 'opened' : '']"
    @click="toggleSidebar"
/>`;
</script>

<style scoped lang="scss">
.sections {
    display: grid;
    gap: var(--space-10);
}

.burger-demo {
    display: flex;
    align-items: center;
    gap: var(--space-4);

    // BurgerButton hides itself on desktop; the library needs it on show.
    :deep(.burger) {
        display: flex;
    }

    &__state {
        font-size: var(--text-xs);
        color: var(--color-text-muted);
    }
}
</style>
