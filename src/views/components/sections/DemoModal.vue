<template>
    <div class="demo-modal">
        <h3 class="demo-modal__title">{{ title }}</h3>
        <p class="demo-modal__body">
            This content was passed to <code>openModal()</code> as a component. BaseModal supplies the overlay,
            the card and the click-outside handler; everything inside is yours.
        </p>
        <div class="demo-modal__actions">
            <OutlinedButton small @click="closeTopModal">Cancel</OutlinedButton>
            <FilledButton small @click="closeTopModal">Got it</FilledButton>
        </div>
    </div>
</template>

<script setup lang="ts">
import useModalStore from '@/composables/useModalStore';
import FilledButton from '@/components/buttons/FilledButton.vue';
import OutlinedButton from '@/components/buttons/OutlinedButton.vue';

withDefaults(defineProps<{ title?: string }>(), { title: 'A modal' });

const { closeTopModal } = useModalStore();
</script>

<style scoped lang="scss">
.demo-modal {
    display: grid;
    gap: var(--space-4);
    max-width: 420px;
    text-align: left;

    &__title {
        margin: 0;
        font-size: var(--text-lg);
    }

    &__body {
        margin: 0;
        color: var(--color-text-muted);
        font-size: var(--text-sm);

        code { color: var(--color-accent) }
    }

    &__actions {
        display: flex;
        justify-content: flex-end;
        gap: var(--space-3);
    }
}
</style>
