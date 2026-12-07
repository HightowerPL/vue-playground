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
            description="Transient messages that stack. The component is mounted once in DefaultLayout — you never place it yourself, you call the Pinia store and a bar appears. Each bar counts down with a progress line, pauses while hovered or focused, and can be swiped away."
            :api="snackbarApi"
            :code="snackbarCode"
        >
            <FilledButton small @click="notify('success')">Show success</FilledButton>
            <FilledButton small color="warning" @click="notify('warning')">Show warning</FilledButton>
            <FilledButton small color="red" @click="notify('error')">Show error</FilledButton>
            <FilledButton small color="blue" @click="notify('info')">Show info</FilledButton>
            <OutlinedButton small @click="snackbar.hide()">Hide all</OutlinedButton>

            <template #controls>
                <span class="control">open: <code>{{ snackbar.items.length }}</code></span>
                <span class="control">latest: <code>{{ snackbar.getType || '—' }}</code></span>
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
    { name: 'show({ content, type, operationType?, buttonUrl?, buttonLabel?, timeout?, variant? })', type: 'store action → id', description: 'Adds a bar to the stack and returns its id. At most 5 are kept; the oldest is dropped.' },
    { name: 'hide(id?)', type: 'store action', description: 'Closes one bar, or all of them when called without an id.' },
    { name: 'setPosition(position)', type: 'store action', description: "'top' | 'bottom' + '-left' | '-center' | '-right'. Default 'top-right'." },
    { name: 'type', type: "'success' | 'warning' | 'error' | 'info'", description: 'Picks the icon and the semantic colour token; unknown values fall back to info.' },
    { name: 'operationType', type: 'string | null', description: 'When set, a bold title is shown above the message.' },
    { name: 'buttonUrl', type: 'string', description: 'When set, renders a router-link (labelled by buttonLabel) that also closes the bar.' },
    { name: 'onAction', type: '() => void', description: "Without buttonUrl, renders a button (default label 'Undo') that runs the callback and closes the bar." },
    { name: 'timeout', type: 'number', default: '8000', description: 'Milliseconds before it hides itself; 0 keeps it until dismissed.' },
    { name: 'variant', type: "'solid' | 'soft'", default: "'solid'", description: 'Solid colour fill, or a raised surface with a coloured edge.' },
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
    variant: 'soft',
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
