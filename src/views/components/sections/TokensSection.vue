<template>
    <div class="sections">
        <section v-for="group in tokenGroups" :key="group.id" class="tokens">
            <header class="tokens__header">
                <h3 class="tokens__title">
                    {{ group.title }}
                    <span class="tokens__layer">layer {{ group.layer }}</span>
                </h3>
                <p class="tokens__description">{{ group.description }}</p>
            </header>

            <ul class="tokens__grid" :class="[`tokens__grid--${swatchKind(group)}`]">
                <li v-for="token in group.tokens" :key="token.name" class="token">
                    <!-- colour or gradient -->
                    <span
                        v-if="showsSwatch(token.kind)"
                        class="token__swatch"
                        :style="{ background: tokenToCss(token, values[token.name]) }"
                    />

                    <!-- length: a bar whose width is the value itself -->
                    <span v-else-if="token.kind === 'length'" class="token__bar-track">
                        <span class="token__bar" :style="{ width: `var(${token.name})` }" />
                    </span>

                    <!-- shadow -->
                    <span
                        v-else-if="token.kind === 'shadow'"
                        class="token__shadow"
                        :style="{ boxShadow: `var(${token.name})` }"
                    />

                    <!-- font -->
                    <span v-else-if="token.kind === 'font'" class="token__specimen" :style="{ fontFamily: `var(${token.name})` }">Ag</span>

                    <!-- plain keyword or number: nothing to draw, just label it -->
                    <span v-else class="token__plain">{{ token.kind }}</span>

                    <span class="token__meta">
                        <span class="token__label">{{ token.label }}</span>
                        <code class="token__name">{{ token.name }}</code>
                        <code class="token__value">{{ values[token.name] || '—' }}</code>
                        <span v-if="token.hint" class="token__hint">{{ token.hint }}</span>
                    </span>
                </li>
            </ul>
        </section>

        <p class="tokens__footnote">
            Values are read from the live <code>:root</code>, so switching the theme in the sidebar updates this page.
            Palette entries are RGB channel triplets rather than colours — that is what lets Tailwind apply opacity
            modifiers like <code>bg-accent/50</code> to the same token.
        </p>
    </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useGlobalStore } from '@/store/global';
import {
    type TokenGroup,
    readToken,
    showsSwatch,
    tokenGroups,
    tokenToCss,
} from '@/composables/useDesignTokens';

const { isDarkMode } = storeToRefs(useGlobalStore());

const values = reactive<Record<string, string>>({});

function refresh() {
    for (const group of tokenGroups) {
        for (const token of group.tokens) {
            values[token.name] = readToken(token.name);
        }
    }
}

const swatchKind = (group: TokenGroup) => (group.tokens.every((t) => t.kind === 'length') ? 'compact' : 'default');

onMounted(refresh);

// The theme swap rewrites the semantic layer, so re-read once the class lands.
watch(isDarkMode, () => requestAnimationFrame(refresh));
</script>

<style scoped lang="scss">
.sections {
    display: grid;
    gap: var(--space-10);
}

.tokens {
    display: grid;
    gap: var(--space-4);

    &__title {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        margin: 0;
        font-size: var(--text-lg);
    }

    &__layer {
        padding: var(--space-0-5) var(--space-2);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-full);
        font-family: var(--font-body);
        font-size: var(--text-xs);
        color: var(--color-text-muted);
    }

    &__description {
        margin: var(--space-2) 0 0;
        max-width: 72ch;
        color: var(--color-text-muted);
        font-size: var(--text-sm);
    }

    &__grid {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: var(--space-3);
        grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));

        &--compact {
            grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        }
    }

    &__footnote {
        margin: 0;
        padding: var(--space-4);
        border-left: 2px solid var(--color-accent);
        background-color: var(--color-bg-raised);
        border-radius: var(--radius-sm);
        color: var(--color-text-muted);
        font-size: var(--text-sm);
        max-width: 80ch;
    }
}

.token {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    min-width: 0;

    &__swatch,
    &__shadow,
    &__specimen,
    &__plain {
        flex: 0 0 auto;
        width: 44px;
        height: 44px;
        border-radius: var(--radius-sm);
    }

    &__swatch {
        border: 1px solid var(--color-border);
    }

    &__shadow {
        background-color: var(--color-bg-raised);
    }

    &__specimen {
        display: grid;
        place-items: center;
        font-size: var(--text-m);
        background-color: var(--color-bg-raised);
    }

    &__plain {
        display: grid;
        place-items: center;
        background-color: var(--color-bg-raised);
        font-size: var(--text-xs);
        color: var(--color-text-muted);
    }

    &__bar-track {
        flex: 0 0 96px;
        display: flex;
        align-items: center;
        height: 44px;
    }

    &__bar {
        display: block;
        height: 10px;
        min-width: 1px;
        max-width: 96px;
        background-color: var(--color-accent);
        border-radius: var(--radius-full);
    }

    &__meta {
        display: grid;
        gap: 1px;
        min-width: 0;
    }

    &__label {
        font-size: var(--text-sm);
    }

    &__name,
    &__value {
        font-size: var(--text-xs);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    &__name { color: var(--color-accent) }
    &__value { color: var(--color-text-muted) }

    &__hint {
        font-size: var(--text-xs);
        color: var(--color-text-muted);
        opacity: .8;
    }
}
</style>
