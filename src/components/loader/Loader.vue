<template>
    <div
        class="loader-wrapper"
        :class="{ 'loader-wrapper--plain': variant === 'simple' }"
    >
        <div class="loader"
            :class="[small ? 'small' : '', `loader--${variant}`, color]"
            role="status"
            aria-label="Loading"
        >
        </div>
    </div>
</template>

<script setup lang="ts">
    import type { PropType } from 'vue';

    defineProps({
        // 'current' (simple variant) follows the surrounding text colour.
        color: {
            type: String,
            default: 'red'
        },
        small: {
            type: Boolean,
            default: false
        },
        variant: {
            type: String as PropType<'ring' | 'simple'>,
            default: 'ring'
        }
    })

</script>

<style scoped lang="scss">
</style>
