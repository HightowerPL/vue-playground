<template>
    <section class="preview" :id="anchor">
        <header class="preview__header">
            <h3 class="preview__title">
                <a :href="`#${anchor}`" class="preview__anchor">{{ title }}</a>
            </h3>
            <p v-if="description" class="preview__description">{{ description }}</p>
            <code v-if="importPath" class="preview__path">{{ importPath }}</code>
        </header>

        <div class="preview__stage" :class="[dark ? 'preview__stage--contrast' : '']">
            <div class="preview__stage-inner" :style="stageStyle">
                <slot />
            </div>
        </div>

        <div v-if="$slots.controls" class="preview__controls">
            <span class="preview__controls-label">Controls</span>
            <div class="preview__controls-body">
                <slot name="controls" />
            </div>
        </div>

        <div v-if="code" class="preview__code">
            <button type="button" class="preview__code-toggle" @click="codeOpen = !codeOpen">
                <span class="preview__chevron" :class="[codeOpen ? 'is-open' : '']" />
                {{ codeOpen ? 'Hide code' : 'Show code' }}
            </button>

            <div v-show="codeOpen" class="preview__code-body">
                <button type="button" class="preview__copy" @click="copy">
                    {{ copied ? 'Copied' : 'Copy' }}
                </button>
                <pre class="preview__pre"><code>{{ code.trim() }}</code></pre>
            </div>
        </div>

        <table v-if="api.length" class="preview__api">
            <thead>
                <tr>
                    <th>Prop</th>
                    <th>Type</th>
                    <th>Default</th>
                    <th>Description</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="row in api" :key="row.name">
                    <td>
                        <code>{{ row.name }}</code>
                        <span v-if="row.required" class="preview__required" title="required">*</span>
                    </td>
                    <td><code class="preview__type">{{ row.type }}</code></td>
                    <td>
                        <code v-if="row.default" class="preview__default">{{ row.default }}</code>
                        <span v-else class="preview__muted">—</span>
                    </td>
                    <td>{{ row.description }}</td>
                </tr>
            </tbody>
        </table>
    </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { PropSpec } from './registry';

const props = withDefaults(defineProps<{
    title: string;
    description?: string;
    /** Import path shown under the title, e.g. `@/components/buttons/FilledButton.vue`. */
    importPath?: string;
    /** Usage snippet. Shown behind a toggle so long pages stay scannable. */
    code?: string;
    /** Prop reference table rows. */
    api?: PropSpec[];
    /** Renders the stage on the opposite surface — useful for components meant to sit on a card. */
    dark?: boolean;
    /** Caps the demo width so full-width fields do not stretch across the page. */
    stageWidth?: string;
}>(), {
    description: '',
    importPath: '',
    code: '',
    api: () => [],
    dark: false,
    stageWidth: '',
});

const codeOpen = ref(false);
const copied = ref(false);

const anchor = computed(() => props.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'));

const stageStyle = computed(() => (props.stageWidth ? { maxWidth: props.stageWidth } : undefined));

async function copy() {
    try {
        await navigator.clipboard.writeText(props.code.trim());
        copied.value = true;
        setTimeout(() => (copied.value = false), 1500);
    } catch {
        // Clipboard is unavailable over plain http on some browsers — fail quietly.
        copied.value = false;
    }
}
</script>

<style scoped lang="scss">
// Component tokens are declared on the block itself rather than `:root`, so the
// scoped-style attribute selector still matches them (see _theme.scss).
.preview {
    --preview-gap: var(--space-4);
    --preview-border: 1px solid var(--color-border);
    --preview-radius: var(--radius);
    --preview-stage-bg: var(--color-bg-raised);
    --preview-code-bg: rgb(var(--rgb-pure-black) / .35);

    display: grid;
    gap: var(--preview-gap);
    scroll-margin-top: var(--space-8);

    &__title {
        font-size: var(--text-lg);
        margin: 0;
    }

    &__anchor {
        color: var(--color-text);
        font-weight: inherit;

        &:hover {
            color: var(--color-accent);
        }
    }

    &__description {
        margin: var(--space-2) 0 0;
        color: var(--color-text-muted);
        font-size: var(--text-sm);
        max-width: 68ch;
    }

    &__path {
        display: inline-block;
        margin-top: var(--space-2);
        font-size: var(--text-xs);
        color: var(--color-accent);
    }

    &__stage {
        border: var(--preview-border);
        border-radius: var(--preview-radius);
        background-color: var(--preview-stage-bg);
        padding: var(--space-7);

        &--contrast {
            --preview-stage-bg: var(--color-bg);
        }
    }

    &__stage-inner {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-4);
    }

    &__controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-4);
        padding: var(--space-3) var(--space-4);
        border: var(--preview-border);
        border-radius: var(--preview-radius);

        &-label {
            font-family: var(--font-display);
            font-size: var(--text-xs);
            text-transform: uppercase;
            letter-spacing: .08em;
            color: var(--color-text-muted);
        }

        &-body {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: var(--space-4);
        }
    }

    &__code-toggle {
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
        padding: 0;
        border: 0;
        background: none;
        color: var(--color-text-muted);
        font-size: var(--text-sm);
        font-family: inherit;

        &:hover {
            color: var(--color-accent);
        }
    }

    &__chevron {
        width: 8px;
        height: 8px;
        border-right: 2px solid currentColor;
        border-bottom: 2px solid currentColor;
        transform: rotate(-45deg);
        transition: transform var(--duration);

        &.is-open {
            transform: rotate(45deg);
        }
    }

    &__code-body {
        position: relative;
        margin-top: var(--space-3);
    }

    &__copy {
        position: absolute;
        top: var(--space-2);
        right: var(--space-2);
        padding: var(--space-1) var(--space-3);
        font-size: var(--text-xs);
        font-family: inherit;
        color: var(--color-text);
        background-color: var(--color-bg-raised);
        border: var(--preview-border);
        border-radius: var(--radius-sm);

        &:hover {
            color: var(--color-accent);
            border-color: var(--color-accent);
        }
    }

    &__pre {
        margin: 0;
        padding: var(--space-4);
        padding-right: var(--space-13);
        overflow-x: auto;
        background-color: var(--preview-code-bg);
        border-radius: var(--preview-radius);
        font-size: var(--text-xs);
        line-height: 1.6;
        text-align: left;
        color: var(--color-text);
    }

    &__api {
        width: 100%;
        border-collapse: collapse;
        font-size: var(--text-sm);
        text-align: left;

        th, td {
            padding: var(--space-2) var(--space-3);
            border-bottom: 1px solid var(--color-border);
            vertical-align: top;
        }

        th {
            font-family: var(--font-display);
            font-weight: var(--font-normal);
            text-transform: uppercase;
            letter-spacing: .06em;
            font-size: var(--text-xs);
            color: var(--color-text-muted);
        }

        td:last-child {
            color: var(--color-text-muted);
        }
    }

    &__type { color: var(--color-accent) }
    &__default { color: var(--color-text-muted) }
    &__required { color: var(--color-danger) }
    &__muted { color: var(--color-text-muted) }

    code {
        font-size: .95em;
    }
}
</style>
