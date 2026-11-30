<template>
    <div class="select-box">
        <div class="select-box__overlay"
            :class="[showOptions ? 'show' : '']"
            @click="showOptions = !showOptions">
        </div>
        <div class="select-box__inner-wrapper">
            <label class="form__label mb-1">{{ label }} <span v-if="required" class="text-rose">*</span> </label>
            <button type="button" class="select-box__select" @click="showOptions = !showOptions" :class="[showOptions ? 'open' : '']">
                <span :class="[model ? '' : 'opacity-50']">
                    {{ model ? options.find(item => item.value == model)?.text : 'Please select an option' }}
                </span>
                <dropdownIcon class="select-box__dropdown"/>
            </button>
            <Transition name="fade-up">
                <div v-if="showOptions" class="select-box__options">
                    <label v-for="option in options" :key="option.value" class="select-box__option" :for="name + '-' + option.value" @click="showOptions = false">
                        <input v-model="model" type="radio" :name="name" :id="name + '-' + option.value" class="hidden" :value="option.value"  />
                        <span>{{ option.text }}</span>
                        <checkIcon v-if="option.value === model" class="w-4 h-4" />
                    </label>
                </div>
            </Transition>
            <Transition name="fade-up">
                <span v-if="errorMessage" class="absolute top-full left-0 text-xs text-rose" >{{ errorMessage }}</span>
            </Transition>
        </div>
    </div>

</template>

<script lang="ts" setup>
import { ref } from 'vue';
import dropdownIcon from '@/assets/icons/dropdown-icon.svg';
import checkIcon from '@/assets/icons/check-icon.svg';

const model = defineModel()
const showOptions = ref(false);
defineProps({
    name: {
        type: String,
        required: true
    },
    label: {
        type: String,
        required: true
    },
    options: {
        type: Array as () => Array<{ value: string; text: string }>,
        required: true
    },
    errorMessage: {
        type: String,
        default: ''
    },
    required: {
        type: Boolean,
        default: false
    }
});

</script>

<style scoped lang="scss">
.select-box {
    width: 100%;
    font-size: var(--fields-font-size);
    text-align: left;

    &__overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: var(--z-20);
        pointer-events: none;
        background-color: var(--color-overlay);
        transition: opacity var(--duration) ease-in-out;
        opacity: 0;

        &.show {
            opacity: 1;
            pointer-events: all;
        }
    }

    &__dropdown {
        width: var(--space-6);
        height: var(--space-6);
        position: absolute;
        right: var(--space-3);
        top: 50%;
        transform: translateY(-50%) rotate(0deg);
        fill: var(--select-box-dropdown-color);
        transition: transform var(--duration) ease-in-out;

        .open & {
            transform: translateY(-50%) rotate(180deg);
        }
    }

    &__inner-wrapper {
        position: relative;
        z-index: var(--z-20);
    }

    &__select {
        width: 100%;
        font-weight: var(--font-light);
        padding: var(--space-2) var(--space-3);
        background-color: var(--select-box-select-bg);
        color: var(--select-box-select-color);
        border: var(--select-box-select-border);
        cursor: pointer;
        text-align: left;
        position: relative;
    }

    &__options {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background-color: var(--select-box-option-bg);
        box-shadow: var(--shadow-sm);
        z-index: var(--z-dropdown);
        display: grid;
    }

    &__option {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: var(--space-2) var(--space-3);
        cursor: pointer;
        background-color: var(--select-box-option-bg);
        color: var(--select-box-option-font-color);
        text-align: left;

        span {
            text-transform: none;
            font-weight: var(--font-light);
            font-family: var(--font-body);
        }
        

        &:hover {
            background-color: var(--select-box-option-hover-bg);
        }
    }
}
</style>