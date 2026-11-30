<template>
    <div class="sections">
        <ComponentPreview
            title="Loader"
            import-path="@/components/loader/Loader.vue"
            description="A spinner in two sizes. The `color` prop picks the ring colour from the same variant names the buttons use."
            :api="loaderApi"
            :code="loaderCode"
        >
            <div class="loaders">
                <span v-for="c in loaderColors" :key="c" class="loaders__item">
                    <Loader :color="c" />
                    <code>{{ c }}</code>
                </span>
                <span class="loaders__item">
                    <Loader small color="green" />
                    <code>small</code>
                </span>
            </div>
            <div class="loaders">
                <span v-for="c in loaderColors" :key="`simple-${c}`" class="loaders__item">
                    <Loader variant="simple" :color="c" />
                    <code>simple · {{ c }}</code>
                </span>
                <span class="loaders__item">
                    <Loader variant="simple" small color="green" />
                    <code>simple · small</code>
                </span>
                <span class="loaders__item">
                    <OutlinedButton is-loading>Save</OutlinedButton>
                    <code>in a button</code>
                </span>
            </div>
        </ComponentPreview>

        <ComponentPreview
            title="SnackBar"
            import-path="@/components/snackbar/SnackBar.vue"
            description="A transient message. The component is mounted once in DefaultLayout — you never place it yourself, you call the Pinia store and it appears."
            :api="snackbarApi"
            :code="snackbarCode"
        >
            <FilledButton small @click="notify('success')">Show success</FilledButton>
            <FilledButton small @click="notify('warning')">Show warning</FilledButton>
            <FilledButton small color="red" @click="notify('error')">Show error</FilledButton>
            <FilledButton small color="blue" @click="notify('info')">Show info</FilledButton>
            <OutlinedButton small @click="snackbar.hide()">Hide</OutlinedButton>

            <template #controls>
                <span class="control">open: <code>{{ snackbar.isOpen }}</code></span>
                <span class="control">type: <code>{{ snackbar.getType }}</code></span>
            </template>
        </ComponentPreview>

        <ComponentPreview
            title="BaseModal"
            import-path="@/components/modals/BaseModal.vue"
            description="The overlay and card. You do not render it directly — ModalController sits in DefaultLayout and renders whatever component you push through the modal store, so modals stack and the top one closes first."
            :api="modalApi"
            :code="modalCode"
        >
            <FilledButton small @click="openModal(DemoModal, { title: 'A modal' })">Open a modal</FilledButton>
            <OutlinedButton small @click="openStacked">Open two, stacked</OutlinedButton>

            <template #controls>
                <span class="control">open modals: <code>{{ modals.length }}</code></span>
            </template>
        </ComponentPreview>

    </div>
</template>

<script setup lang="ts">
import ComponentPreview from '../ComponentPreview.vue';
import DemoModal from './DemoModal.vue';
import Loader from '@/components/loader/Loader.vue';
import FilledButton from '@/components/buttons/FilledButton.vue';
import OutlinedButton from '@/components/buttons/OutlinedButton.vue';
import useModalStore from '@/composables/useModalStore';
import { useSnackbar } from '@/store/snackbar';
import type { PropSpec } from '../registry';

const snackbar = useSnackbar();
const { modals, openModal } = useModalStore();

const loaderColors = ['green', 'blue', 'red', 'black'];

const messages: Record<string, string> = {
    success: 'Your changes have been saved.',
    warning: 'This will overwrite the existing draft.',
    error: 'Something went wrong — nothing was saved.',
    info: 'Heads up: this is only a demo message.',
};

function notify(type: string) {
    snackbar.show({
        content: messages[type],
        type,
        operationType: type === 'success' ? 'save' : null,
        timeout: 4000,
    });
}

function openStacked() {
    openModal(DemoModal, { title: 'First modal' });
    openModal(DemoModal, { title: 'Second modal — closes first' });
}

const loaderApi: PropSpec[] = [
    { name: 'color', type: "'red' | 'green' | 'blue' | 'black'", default: "'red'", description: 'Applied as a class; the matching rule sets --loader-spinner-color.' },
    { name: 'small', type: 'boolean', default: 'false', description: 'Switches to the 24px size.' },
    { name: 'variant', type: "'ring' | 'simple'", default: "'ring'", description: "'simple' is a single ring with one arc and no backdrop; with color=\"current\" it follows the surrounding text colour (used inside buttons)." },
];

const snackbarApi: PropSpec[] = [
    { name: 'show({ content, type, operationType?, buttonUrl?, timeout? })', type: 'store action', description: 'Opens the bar and auto-hides after `timeout` (default 8000ms).' },
    { name: 'hide()', type: 'store action', description: 'Closes it immediately.' },
    { name: 'type', type: "'success' | 'warning' | 'error' | string", description: 'Picks the semantic background token: success, warning, danger, otherwise info.' },
    { name: 'buttonUrl', type: 'string', description: 'When set, renders a router-link on the bar.' },
];

const modalApi: PropSpec[] = [
    { name: 'openModal(component, props?)', type: 'store action', description: 'Pushes a modal onto the stack.' },
    { name: 'closeTopModal()', type: 'store action', description: 'Pops the topmost modal.' },
    { name: 'modals', type: 'readonly Modal[]', description: 'The current stack; only the top one renders.' },
    { name: '@close', type: 'event', description: 'BaseModal emits this when the overlay is clicked.' },
];

const loaderCode = `<Loader color="green" />
<Loader small color="blue" />
<Loader variant="simple" color="green" />
<Loader variant="simple" color="current" /> <!-- inherits text colour -->`;

const snackbarCode = `import { useSnackbar } from '@/store/snackbar';

const snackbar = useSnackbar();

snackbar.show({
    content: 'Your changes have been saved.',
    type: 'success',
    timeout: 4000,
});`;

const modalCode = `import useModalStore from '@/composables/useModalStore';
import ConfirmModal from './ConfirmModal.vue';

const { openModal } = useModalStore();

openModal(ConfirmModal, { title: 'Delete this item?' });`;
</script>

<style scoped lang="scss">
.sections {
    display: grid;
    gap: var(--space-10);
}

.loaders {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-8);

    &__item {
        display: grid;
        justify-items: center;
        gap: var(--space-2);

        code {
            font-size: var(--text-xs);
            color: var(--color-text-muted);
        }
    }
}

.control {
    font-size: var(--text-xs);
    color: var(--color-text-muted);

    code { color: var(--color-accent) }
}
</style>
