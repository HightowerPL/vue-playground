<template>
    <Teleport to="body">
        <Transition name="slide-in">
            <aside v-if="globalStore.getIsThemeEditorOpen" class="theme-editor" aria-label="Theme editor">
                <header class="theme-editor__header">
                    <div>
                        <h2 class="theme-editor__title">Theme editor</h2>
                        <p class="theme-editor__subtitle">
                            Editing <strong>{{ isDark ? 'dark' : 'light' }}</strong> ·
                            {{ count }} {{ count === 1 ? 'override' : 'overrides' }}
                        </p>
                    </div>
                    <button type="button" class="theme-editor__close" aria-label="Close" @click="close">×</button>
                </header>

                <p class="theme-editor__note">
                    Layer 1 tokens are shared by both themes. Layer 2 tokens describe a role, so an edit applies to the
                    theme currently on screen — switch the theme to set the other one.
                </p>

                <div class="theme-editor__body">
                    <section class="fonts">
                        <p class="fonts__title">Font pairing</p>

                        <label
                            v-for="pairing in fontPairings"
                            :key="pairing.id"
                            class="fonts__option"
                            :class="[activePairingId === pairing.id ? 'is-active' : '']"
                        >
                            <input
                                class="fonts__radio"
                                type="radio"
                                name="font-pairing"
                                :value="pairing.id"
                                :checked="activePairingId === pairing.id"
                                @change="choosePairing(pairing)"
                            />
                            <span class="fonts__text">
                                <span
                                    class="fonts__label"
                                    :style="pairing.display ? { fontFamily: pairing.display } : undefined"
                                >{{ pairing.label }}</span>
                                <span class="fonts__note">{{ pairing.note }}</span>
                            </span>
                        </label>

                        <p v-if="activePairingId === null" class="fonts__custom">
                            Custom — the font tokens have been edited by hand and no longer match a preset.
                        </p>
                    </section>

                    <section v-for="group in tokenGroups" :key="group.id" class="group">
                        <button type="button" class="group__toggle" @click="toggle(group.id)">
                            <span class="group__chevron" :class="[open.has(group.id) ? 'is-open' : '']" />
                            {{ group.title }}
                            <span class="group__layer">L{{ group.layer }}</span>
                            <span v-if="groupCount(group)" class="group__badge">{{ groupCount(group) }}</span>
                        </button>

                        <div v-show="open.has(group.id)" class="group__body">
                            <TokenRow
                                v-for="token in group.tokens"
                                :key="token.name"
                                :spec="token"
                                :value="values[token.name] || ''"
                                :overridden="isOverridden(token.name, scopeForToken(group, token, isDark))"
                                @update="(v) => update(group, token, v)"
                                @reset="reset(group, token)"
                            />
                        </div>
                    </section>
                </div>

                <footer class="theme-editor__footer">
                    <div class="theme-editor__actions">
                        <button type="button" class="action" :disabled="!count" @click="showExport = !showExport">
                            {{ showExport ? 'Hide SCSS' : 'Export SCSS' }}
                        </button>
                        <button type="button" class="action action--danger" :disabled="!count" @click="resetAll">
                            Reset all
                        </button>
                    </div>

                    <div v-if="showExport" class="theme-editor__export">
                        <button type="button" class="action action--copy" @click="copyExport">
                            {{ copied ? 'Copied' : 'Copy' }}
                        </button>
                        <pre class="theme-editor__pre"><code>{{ scss }}</code></pre>
                    </div>
                </footer>
            </aside>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import TokenRow from './TokenRow.vue';
import { useGlobalStore } from '@/store/global';
import { type TokenGroup, type TokenSpec, readToken, tokenGroups } from '@/composables/useDesignTokens';
import { scopeForToken, useThemeEditor } from '@/composables/useThemeEditor';
import {
    AUTHORED_PAIRING,
    type FontPairing,
    ensureFontStylesheet,
    fontPairings,
    matchPairing,
} from '@/composables/useFontPairings';

const globalStore = useGlobalStore();
const { isDarkMode: isDark } = storeToRefs(globalStore);

const { count, setToken, resetToken, resetAll, applyPairing, isOverridden, exportScss } = useThemeEditor();

const open = reactive(new Set<string>(['palette', 'roles']));
const values = reactive<Record<string, string>>({});
const showExport = ref(false);
const copied = ref(false);

function refresh() {
    for (const group of tokenGroups) {
        for (const token of group.tokens) {
            values[token.name] = readToken(token.name);
        }
    }
}

function toggle(id: string) {
    open.has(id) ? open.delete(id) : open.add(id);
}

function groupCount(group: TokenGroup): number {
    return group.tokens.filter((token) =>
        isOverridden(token.name, scopeForToken(group, token, isDark.value)),
    ).length;
}

function update(group: TokenGroup, token: TokenSpec, value: string) {
    setToken(token.name, value, scopeForToken(group, token, isDark.value));
    refresh();
}

function reset(group: TokenGroup, token: TokenSpec) {
    resetToken(token.name, scopeForToken(group, token, isDark.value));
    refresh();
}

/**
 * Derived from the live token values rather than from the stored id, so a
 * hand-edit of --font-display shows up honestly as `null` (custom) instead of
 * leaving a radio checked that no longer describes the page.
 */
const activePairingId = computed<string | null>(() => {
    const matched = matchPairing(values['--font-display'] || '', values['--font-body'] || '');
    if (matched) return matched.id;

    const untouched =
        !isOverridden('--font-display', 'base') && !isOverridden('--font-body', 'base');
    return untouched ? AUTHORED_PAIRING : null;
});

function choosePairing(pairing: FontPairing) {
    applyPairing(pairing);
    refresh();
}

const scss = computed(() => exportScss());

async function copyExport() {
    try {
        await navigator.clipboard.writeText(scss.value);
        copied.value = true;
        setTimeout(() => (copied.value = false), 1500);
    } catch {
        copied.value = false;
    }
}

function close() {
    globalStore.toggleThemeEditor(false);
}

// Re-read whenever the panel opens or the theme flips — the computed values
// behind layer 2 change with the theme.
watch(
    () => [globalStore.getIsThemeEditorOpen, isDark.value],
    ([isOpen]) => {
        if (!isOpen) return;
        // Load every preset's faces once the editor is open, so each option in
        // the list can render its own label in its own typeface.
        fontPairings.forEach(ensureFontStylesheet);
        requestAnimationFrame(refresh);
    },
    { immediate: true },
);
</script>

<style scoped lang="scss">
.theme-editor {
    --editor-width: 360px;

    position: fixed;
    top: 0;
    right: 0;
    z-index: var(--z-above-all);
    display: flex;
    flex-direction: column;
    width: min(var(--editor-width), 100vw);
    height: 100vh;
    background-color: var(--color-bg-raised);
    border-left: 1px solid var(--color-border);
    box-shadow: var(--shadow-lg);
    color: var(--color-text);
    text-align: left;

    &__header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--space-3);
        padding: var(--space-4);
        border-bottom: 1px solid var(--color-border);
    }

    &__title {
        margin: 0;
        font-size: var(--text-m);
    }

    &__subtitle {
        margin: var(--space-1) 0 0;
        font-size: var(--text-xs);
        color: var(--color-text-muted);

        strong { color: var(--color-accent) }
    }

    &__close {
        padding: 0 var(--space-2);
        border: 0;
        background: none;
        font-size: var(--text-lg);
        line-height: 1;
        color: var(--color-text-muted);

        &:hover { color: var(--color-accent) }
    }

    &__note {
        margin: 0;
        padding: var(--space-3) var(--space-4);
        font-size: var(--text-xs);
        color: var(--color-text-muted);
        border-bottom: 1px solid var(--color-border);
    }

    &__body {
        flex: 1 1 auto;
        overflow-y: auto;
        padding: var(--space-3) var(--space-4);
        display: grid;
        gap: var(--space-2);
        align-content: start;
    }

    &__footer {
        border-top: 1px solid var(--color-border);
        padding: var(--space-3) var(--space-4);
        display: grid;
        gap: var(--space-3);
    }

    &__actions {
        display: flex;
        gap: var(--space-2);
    }

    &__export {
        position: relative;
    }

    &__pre {
        margin: 0;
        max-height: 220px;
        overflow: auto;
        padding: var(--space-3);
        padding-right: var(--space-11);
        background-color: var(--color-bg);
        border-radius: var(--radius-sm);
        font-size: var(--text-xs);
        line-height: 1.6;
    }
}

.action {
    flex: 1 1 auto;
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: none;
    color: var(--color-text);
    font-family: inherit;
    font-size: var(--text-xs);
    transition: color var(--duration), border-color var(--duration);

    &:hover:not(:disabled) {
        color: var(--color-accent);
        border-color: var(--color-accent);
    }

    &:disabled {
        opacity: .4;
        cursor: not-allowed;
    }

    &--danger:hover:not(:disabled) {
        color: var(--color-danger);
        border-color: var(--color-danger);
    }

    &--copy {
        position: absolute;
        top: var(--space-2);
        right: var(--space-2);
        flex: 0 0 auto;
        z-index: var(--z-10);
        background-color: var(--color-bg-raised);
    }
}

.fonts {
    display: grid;
    gap: var(--space-2);
    padding-bottom: var(--space-4);
    border-bottom: 1px solid var(--color-border);

    &__title {
        margin: 0;
        font-family: var(--font-display);
        font-size: var(--text-base);
        color: var(--color-text);
    }

    &__option {
        display: flex;
        align-items: flex-start;
        gap: var(--space-2);
        padding: var(--space-2);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-sm);
        cursor: pointer;
        transition: border-color var(--duration);

        &:hover {
            border-color: var(--color-accent-soft);
        }

        &.is-active {
            border-color: var(--color-accent);
        }
    }

    &__radio {
        flex: 0 0 auto;
        margin-top: 3px;
        accent-color: var(--color-accent);
    }

    &__text {
        display: grid;
        gap: 2px;
        min-width: 0;
    }

    &__label {
        font-size: var(--text-base);
        color: var(--color-text);
    }

    &__note {
        font-size: var(--text-xs);
        line-height: 1.5;
        color: var(--color-text-muted);
    }

    &__custom {
        margin: 0;
        font-size: var(--text-xs);
        color: var(--color-warning);
    }
}

.group {
    display: grid;
    gap: var(--space-2);

    &__toggle {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        width: 100%;
        padding: var(--space-2) 0;
        border: 0;
        background: none;
        color: var(--color-text);
        // font-family: var(--font-display);
        font-size: var(--text-base);
        text-align: left;

        &:hover { color: var(--color-accent) }
    }

    &__chevron {
        width: 7px;
        height: 7px;
        border-right: 2px solid currentColor;
        border-bottom: 2px solid currentColor;
        transform: rotate(-45deg);
        transition: transform var(--duration);

        &.is-open { transform: rotate(45deg) }
    }

    &__layer,
    &__badge {
        font-family: var(--font-body);
        font-size: var(--text-xs);
        padding: 1px var(--space-2);
        border-radius: var(--radius-full);
    }

    &__layer {
        border: 1px solid var(--color-border);
        color: var(--color-text-muted);
    }

    &__badge {
        margin-left: auto;
        background-color: var(--color-accent);
        color: var(--color-accent-contrast);
    }

    &__body {
        display: grid;
        gap: var(--space-2);
        padding-bottom: var(--space-3);
    }
}
</style>
