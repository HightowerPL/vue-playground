<template>
    <div class="token-row" :class="[overridden ? 'is-overridden' : '']">
        <div class="token-row__head">
            <label class="token-row__label" :for="inputId">
                {{ spec.label }}
                <code class="token-row__name">({{ spec.name }})</code>
                <span v-if="overridden" class="token-row__dot" title="Overridden" />
            </label>
            <button
                v-if="overridden"
                type="button"
                class="token-row__reset"
                title="Reset to the authored value"
                @click="$emit('reset')"
            >
                reset
            </button>
        </div>

        <div class="token-row__inputs">
            <input
                v-if="hex"
                :id="inputId"
                class="token-row__color"
                type="color"
                :value="hex"
                @input="onColor"
            />
            
            <span v-else-if="hasSwatch" class="token-row__swatch" :style="{ background: preview }" />

            <input
                class="token-row__text"
                :class="[hasSwatch ? '' : 'token-row__text--wide']"
                type="text"
                :value="raw"
                :placeholder="spec.kind === 'channels' ? 'r g b' : ''"
                spellcheck="false"
                @change="onText"
                @keyup.enter="onText"
            />
        </div>

        <p v-if="spec.hint" class="token-row__hint">{{ spec.hint }}</p>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
    type TokenSpec,
    channelsToHex,
    cssColorToHex,
    hexToChannels,
    showsSwatch,
    tokenToCss,
} from '@/composables/useDesignTokens';

const props = defineProps<{
    spec: TokenSpec;
    /** The token's current computed value, overrides included. */
    value: string;
    overridden: boolean;
}>();

const emit = defineEmits<{
    (e: 'update', value: string): void;
    (e: 'reset'): void;
}>();

const inputId = computed(() => `token-${props.spec.name.replace(/[^a-z0-9]/gi, '-')}`);

// Colours get a picker; gradients only a preview, since no native input can
// edit one — both still fall through to the text field.
const hasSwatch = computed(() => showsSwatch(props.spec.kind));

const raw = computed(() => props.value);

const preview = computed(() => tokenToCss(props.spec, props.value));

/**
 * The hex a colour input can show. Channel tokens convert cleanly; semantic
 * colours only do when they are opaque — a token like `rgb(255 255 255 / .7)`
 * has no hex form, so the row falls back to a swatch plus the text field.
 */
const hex = computed(() => {
    if (props.spec.kind === 'channels') return channelsToHex(props.value);
    if (props.spec.kind === 'color') return cssColorToHex(props.value);
    return '';
});

function onColor(event: Event) {
    const next = (event.target as HTMLInputElement).value;
    emit('update', props.spec.kind === 'channels' ? hexToChannels(next) : next);
}

function onText(event: Event) {
    emit('update', (event.target as HTMLInputElement).value);
}
</script>

<style scoped lang="scss">
.token-row {
    display: grid;
    gap: var(--space-1);
    // padding: var(--space-2) var(--space-3);
    // border: 1px solid var(--color-border);
    // border-radius: var(--radius-sm);

    &.is-overridden {
        border-color: var(--color-accent);
    }

    &__head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-2);
    }

    &__label {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        font-size: var(--text-sm);
        color: var(--color-text);
    }

    &__dot {
        width: 6px;
        height: 6px;
        border-radius: var(--radius-full);
        background-color: var(--color-accent);
    }

    &__reset {
        padding: 0;
        border: 0;
        background: none;
        font-family: inherit;
        font-size: var(--text-xs);
        color: var(--color-text-muted);

        &:hover {
            color: var(--color-accent);
        }
    }

    &__inputs {
        display: flex;
        align-items: center;
        gap: 0;
    }

    &__color,
    &__swatch {
        display: inline-block;
        flex: 0 0 auto;
        width: 36px;
        height: 40px;
        background: transparent;
        cursor: pointer;
    }

    &__text {
        flex: 1 1 auto;
        min-width: 0;
        padding: 6px var(--space-2);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-sm);
        background-color: var(--color-bg);
        color: var(--color-text);
        font-family: inherit;
        font-size: var(--text-xs);
    }

    &__name {
        font-size: var(--text-xs);
        color: var(--color-accent);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    &__hint {
        margin: 0;
        font-size: var(--text-xs);
        color: var(--color-text-muted);
        font-style: italic;
    }
}
</style>
