<script setup lang="ts">
import { ref } from 'vue';


defineProps<{
    label: string
}>()

const isOpen = ref(false)

</script>

<template>
    <div class="accordion"
        :class="[isOpen ? 'opened' : '']"
    >
        <button 
            type="button" 
            class="accordion__btn"
            @click="isOpen = !isOpen"
        >
            <span class="text-lg">{{ label }}</span>
            <span class="chevron"></span>
        </button>
        <div 
            class="accordion__content"
        >
            <slot name="content" />
        </div>
    </div>
</template>

<style lang="scss">
.accordion {
    
    &__btn {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px 0;
        border-bottom: 1px solid var(--color-green);  
    }

    &__content {        
        padding: 24px 0 ;
        display: none;

        .accordion.opened & {
            display: block;
        }
    }
}

.chevron {
    width: 10px;
    height: 10px;
    position: relative;
    display: inline-block;
    transition: transform .3s;
    transform-origin: 45% 50%;

    .accordion.opened & {
     transform: rotate(180deg);        
    }

    &:before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        border-bottom: 2px solid var(--color-green);
        border-left: 2px solid var(--color-green);
        transform: rotate(-45deg);
        transform-origin: center;
    }
}
</style>