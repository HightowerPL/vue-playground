<template>
    <header class="page-header">
        <div class="page-header__text">
            <component :is="headingTag" class="page-header__title">
                <slot name="title">{{ title }}</slot>
            </component>
            <p v-if="subtitle || $slots.subtitle" class="page-header__subtitle">
                <slot name="subtitle">{{ subtitle }}</slot>
            </p>
        </div>

        <div v-if="$slots.actions" class="page-header__actions">
            <slot name="actions" />
        </div>
    </header>
</template>

<script setup lang="ts">
// Page-level title bar: heading + optional subtitle on the left, actions
// (search, buttons, filters…) on the right. Wraps under each other on mobile.
withDefaults(defineProps<{
    title?: string;
    subtitle?: string;
    headingTag?: 'h1' | 'h2' | 'h3';
}>(), {
    title: '',
    subtitle: '',
    headingTag: 'h2',
});
</script>

<style scoped lang="scss">
.page-header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-4);
    text-align: left;

    &__title {
        margin: 0;
        font-size: var(--text-xl);
        line-height: 1;
    }

    &__subtitle {
        margin: var(--space-2) 0 0;
        font-size: var(--text-sm);
        color: var(--color-text-muted);
    }

    &__actions {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        width: 100%;

        @media (min-width: 768px) {
            width: auto;
        }
    }
}
</style>
