<template>
    <div class="snack-page flex flex-col justify-start w-full max-w-[1000px] mx-auto py-8 lg:px-7 xl:px-0">
        <PageHeader
            class="mb-9"
            title="Snackbar"
            subtitle="Write a message, tune the settings and fire as many as you like — they stack"
        />

        <div class="snack-page__grid">

            <!-- ── message + triggers ─────────────────────────────────────── -->
            <Card class="grid gap-5 content-start">
                <div class="text-left">
                    <label for="msg" class="form__label block mb-1 text-green font-bold">Message</label>
                    <textarea
                        id="msg"
                        name="msg"
                        class="form__textarea w-full"
                        v-model="msg"
                        rows="4"
                        placeholder="Leave empty to use a sample message for each type"
                    />
                    <div class="snack-page__chips">
                        <button
                            v-for="preset in PRESETS"
                            :key="preset.label"
                            type="button"
                            class="snack-chip"
                            :class="{ 'snack-chip--active': msg === preset.text }"
                            @click="msg = preset.text"
                        >
                            {{ preset.label }}
                        </button>
                    </div>
                </div>

                <div class="grid sm:grid-cols-2 gap-3">
                    <FilledButton
                        v-for="t in TYPES"
                        :key="t.type"
                        :color="t.button"
                        @click="openSnack(t.type)"
                    >
                        {{ t.label }}
                    </FilledButton>
                </div>

                <div class="flex flex-wrap gap-3">
                    <OutlinedButton small @click="showAll">Show all four</OutlinedButton>
                    <OutlinedButton small color="red" :disabled="!snackbar.isOpen" @click="snackbar.hide()">
                        Clear all{{ snackbar.items.length ? ` (${snackbar.items.length})` : '' }}
                    </OutlinedButton>
                </div>
            </Card>

            <!-- ── settings ───────────────────────────────────────────────── -->
            <Card class="grid gap-6 content-start text-left">
                <div>
                    <span class="snack-page__label">Style</span>
                    <div class="segmented" role="radiogroup" aria-label="Style">
                        <button
                            v-for="v in VARIANTS"
                            :key="v"
                            type="button"
                            role="radio"
                            class="segmented__option"
                            :aria-checked="variant === v"
                            @click="variant = v"
                        >
                            {{ v }}
                        </button>
                    </div>
                </div>

                <div>
                    <span class="snack-page__label">Position · <span class="text-muted font-normal">{{ positionLabel }}</span></span>
                    <div class="screen" role="radiogroup" aria-label="Position">
                        <button
                            v-for="p in POSITIONS"
                            :key="p"
                            type="button"
                            role="radio"
                            class="screen__spot"
                            :class="`screen__spot--${p}`"
                            :aria-checked="snackbar.position === p"
                            :aria-label="p.replace('-', ' ')"
                            @click="snackbar.setPosition(p)"
                        >
                            <span class="screen__bar" />
                        </button>
                    </div>
                </div>

                <div>
                    <label for="duration" class="snack-page__label">
                        Duration · <span class="text-muted font-normal">{{ durationLabel }}</span>
                    </label>
                    <input
                        id="duration"
                        v-model.number="timeout"
                        type="range"
                        class="snack-page__range"
                        min="0"
                        max="15000"
                        step="500"
                    >
                </div>

                <div class="grid gap-3">
                    <Toggle v-model="withTitle" name="snack-title" label="Show a title" />
                    <Toggle v-model="withAction" name="snack-action" label="Add an action button" />
                </div>
            </Card>
        </div>

        <!-- ── code ───────────────────────────────────────────────────────── -->
        <Card class="mt-6 text-left">
            <div class="flex items-center justify-between mb-3">
                <span class="snack-page__label mb-0">The call for your last snackbar</span>
                <button type="button" class="snack-page__copy" @click="copyCode">
                    {{ copied ? 'Copied!' : 'Copy' }}
                </button>
            </div>
            <pre class="snack-page__code"><code>{{ code }}</code></pre>
        </Card>

        <!-- ── gallery ────────────────────────────────────────────────────── -->
        <Card class="mt-6 text-left">
            <span class="snack-page__label">Every type, both styles</span>
            <div class="snack-page__gallery">
                <SnackbarItem
                    v-for="item in gallery"
                    :key="item.id"
                    :item="item"
                    preview
                />
            </div>
        </Card>
    </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import FilledButton from '@/components/buttons/FilledButton.vue';
import OutlinedButton from '@/components/buttons/OutlinedButton.vue';
import PageHeader from '@/components/layout/PageHeader.vue';
import Toggle from '@/components/fields/Toggle.vue';
import SnackbarItem from '@/components/snackbar/SnackbarItem.vue';
import {
    useSnackbar,
    DEFAULT_POSITION,
    type Snackbar,
    type SnackbarOptions,
    type SnackbarPosition,
    type SnackbarType,
    type SnackbarVariant,
} from '@/store/snackbar';

const snackbar = useSnackbar();

const TYPES: { type: SnackbarType, label: string, button: string }[] = [
    { type: 'success', label: 'Success', button: 'accent' },
    { type: 'warning', label: 'Warning', button: 'warning' },
    { type: 'error',   label: 'Error',   button: 'red' },
    { type: 'info',    label: 'Info',    button: 'blue' },
];

const SAMPLE: Record<SnackbarType, string> = {
    success: 'Your changes have been saved.',
    warning: 'This will overwrite the existing draft.',
    error:   'Something went wrong — nothing was saved.',
    info:    'Heads up: a new version is available.',
};

const PRESETS = [
    { label: 'Saved',       text: 'All set — your profile has been updated.' },
    { label: 'Upload',      text: 'Upload failed: the file is larger than 10 MB.' },
    { label: 'Offline',     text: "You're offline. We'll retry as soon as the connection is back." },
    { label: 'Undo',        text: '3 items moved to the trash.' },
    { label: 'Long text',   text: 'This is a deliberately long message to show how the bar wraps its text across several lines without pushing the close button or the icon out of place.' },
];

const VARIANTS: SnackbarVariant[] = ['solid', 'soft'];
const POSITIONS: SnackbarPosition[] = [
    'top-left', 'top-center', 'top-right',
    'bottom-left', 'bottom-center', 'bottom-right',
];

const msg = ref('');
const variant = ref<SnackbarVariant>('solid');
const timeout = ref(5000);
const withTitle = ref(true);
const withAction = ref(false);
const lastType = ref<SnackbarType>('success');

const positionLabel = computed(() => snackbar.position.replace('-', ' '));
const durationLabel = computed(() =>
    timeout.value ? `${(timeout.value / 1000).toFixed(1)} s` : 'until dismissed'
);

function buildOptions(type: SnackbarType): SnackbarOptions {
    return {
        content: msg.value.trim() || SAMPLE[type],
        type,
        operationType: withTitle.value ? type : null,
        ...(withAction.value ? { buttonUrl: '/products', buttonLabel: 'View products' } : {}),
        timeout: timeout.value,
        variant: variant.value,
    };
}

function openSnack(type: SnackbarType) {
    lastType.value = type;
    snackbar.show(buildOptions(type));
}

// ── "show all" fires the four with a small stagger ─────────────────────────
let staggerTimers: ReturnType<typeof setTimeout>[] = [];

function showAll() {
    staggerTimers.forEach(clearTimeout);
    staggerTimers = TYPES.map((t, i) => setTimeout(() => openSnack(t.type), i * 180));
}

onUnmounted(() => staggerTimers.forEach(clearTimeout));

// ── live code ───────────────────────────────────────────────────────────────
const quote = (value: string) => `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

const code = computed(() => {
    const o = buildOptions(lastType.value);
    const lines = [
        `content: ${quote(String(o.content))},`,
        `type: ${quote(o.type)},`,
        o.operationType ? `operationType: ${quote(o.operationType)},` : '',
        o.buttonUrl ? `buttonUrl: ${quote(o.buttonUrl)},` : '',
        o.buttonLabel ? `buttonLabel: ${quote(o.buttonLabel)},` : '',
        `timeout: ${o.timeout},${o.timeout ? '' : ' // stays until dismissed'}`,
        o.variant !== 'solid' ? `variant: ${quote(o.variant!)},` : '',
    ].filter(Boolean);

    return [
        `import { useSnackbar } from '@/store/snackbar';`,
        ``,
        `const snackbar = useSnackbar();`,
        ...(snackbar.position !== DEFAULT_POSITION
            ? [``, `snackbar.setPosition(${quote(snackbar.position)});`]
            : []),
        ``,
        `snackbar.show({`,
        ...lines.map(line => `    ${line}`),
        `});`,
    ].join('\n');
});

const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | null = null;

async function copyCode() {
    try {
        await navigator.clipboard.writeText(code.value);
        copied.value = true;
        if (copiedTimer) clearTimeout(copiedTimer);
        copiedTimer = setTimeout(() => (copied.value = false), 1500);
    } catch {
        // Clipboard can be blocked (insecure origin); the code is selectable anyway.
    }
}

onUnmounted(() => { if (copiedTimer) clearTimeout(copiedTimer); });

// ── gallery ─────────────────────────────────────────────────────────────────
const gallery = computed<Snackbar[]>(() =>
    VARIANTS.flatMap((v, vi) => TYPES.map((t, ti) => ({
        id: -(vi * 10 + ti + 1),
        content: SAMPLE[t.type],
        type: t.type,
        operationType: t.type,
        buttonUrl: t.type === 'info' ? '/products' : '',
        buttonLabel: 'View products',
        timeout: t.type === 'success' ? 5000 : 0,
        variant: v,
    })))
);
</script>

<style scoped lang="scss">
.snack-page {
    &__grid {
        display: grid;
        gap: var(--space-6);

        @media (min-width: 900px) {
            grid-template-columns: 3fr 2fr;
        }
    }

    &__label {
        display: block;
        margin-bottom: var(--space-2);
        font-size: var(--text-sm);
        font-weight: var(--font-bold);
        color: var(--color-text);
        text-transform: capitalize;
    }

    &__chips {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
        margin-top: var(--space-3);
    }

    &__range {
        width: 100%;
        accent-color: var(--color-accent);
        cursor: pointer;
    }

    &__code {
        margin: 0;
        padding: var(--space-4);
        overflow-x: auto;
        border-radius: var(--radius);
        background-color: rgb(var(--rgb-pure-black) / .3);
        color: var(--color-text);
        font-size: var(--text-xs);
        line-height: 1.7;
    }

    &__copy {
        padding: var(--space-1) var(--space-3);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-full);
        background: none;
        color: var(--color-text);
        font-size: var(--text-xs);
        transition: border-color var(--duration-fast), color var(--duration-fast);

        &:hover {
            border-color: var(--color-accent);
            color: var(--color-accent);
        }
    }

    &__gallery {
        display: grid;
        gap: var(--space-4);

        @media (min-width: 768px) {
            grid-template-columns: 1fr 1fr;
            grid-auto-flow: column;
            grid-template-rows: repeat(4, auto);
        }
    }
}

.snack-chip {
    padding: var(--space-1) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-full);
    background: none;
    color: var(--color-text);
    font-size: var(--text-xs);
    transition: background-color var(--duration-fast), border-color var(--duration-fast), color var(--duration-fast);

    &:hover {
        border-color: var(--color-accent);
    }

    &--active {
        background-color: var(--color-accent);
        border-color: var(--color-accent);
        color: var(--color-accent-contrast);
    }
}

.segmented {
    display: inline-flex;
    padding: 3px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-full);

    &__option {
        padding: var(--space-1) var(--space-5);
        border: none;
        border-radius: var(--radius-full);
        background: none;
        color: var(--color-text);
        font-size: var(--text-sm);
        text-transform: capitalize;
        transition: background-color var(--duration-fast), color var(--duration-fast);

        &[aria-checked="true"] {
            background-color: var(--color-accent);
            color: var(--color-accent-contrast);
        }
    }
}

// A miniature screen: click the spot the bars should stack in.
.screen {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    grid-template-rows: repeat(2, 1fr);
    aspect-ratio: 16 / 9;
    max-width: 260px;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    background-color: var(--color-bg-sunken);

    &__spot {
        display: flex;
        padding: var(--space-1);
        border: none;
        border-radius: var(--radius-sm);
        background: none;
        transition: background-color var(--duration-fast);

        &:hover {
            background-color: var(--color-bg-faint);
        }

        &--top-left      { align-items: flex-start; justify-content: flex-start; }
        &--top-center    { align-items: flex-start; justify-content: center; }
        &--top-right     { align-items: flex-start; justify-content: flex-end; }
        &--bottom-left   { align-items: flex-end;   justify-content: flex-start; }
        &--bottom-center { align-items: flex-end;   justify-content: center; }
        &--bottom-right  { align-items: flex-end;   justify-content: flex-end; }

        &[aria-checked="true"] .screen__bar {
            background-color: var(--color-accent);
            transform: scale(1.1);
        }
    }

    &__bar {
        width: 60%;
        height: 10px;
        border-radius: var(--radius-sm);
        background-color: var(--color-border);
        transition: background-color var(--duration-fast), transform var(--duration-fast);
    }
}
</style>
