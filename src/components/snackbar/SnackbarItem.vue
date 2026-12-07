<template>
    <div
        class="snackbar"
        :class="[
            `snackbar--${item.type}`,
            `snackbar--${item.variant}`,
            { 'is-dragging': dragging, 'snackbar--preview': preview },
        ]"
        :role="isUrgent ? 'alert' : 'status'"
        :style="dragStyle"
        @mouseenter="hovered = true"
        @mouseleave="hovered = false"
        @focusin="focused = true"
        @focusout="focused = false"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
    >
        <span class="snackbar__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path :d="ICONS[item.type]" />
            </svg>
        </span>

        <div class="snackbar__body">
            <p v-if="item.operationType" class="snackbar__title">{{ TITLES[item.type] }}</p>
            <!-- Interpolated, never v-html: the text can come straight from user input. -->
            <p class="snackbar__text">{{ item.content }}</p>
            <router-link
                v-if="item.buttonUrl"
                :to="item.buttonUrl"
                class="snackbar__action"
                @click="emit('dismiss')"
            >
                {{ item.buttonLabel }}
            </router-link>
            <button
                v-else-if="item.onAction"
                type="button"
                class="snackbar__action"
                @click="runAction"
            >
                {{ item.buttonLabel }}
            </button>
        </div>

        <button
            v-if="!preview"
            type="button"
            class="snackbar__close"
            aria-label="Dismiss notification"
            @click="emit('dismiss')"
        >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                <path :d="ICONS.error" />
            </svg>
        </button>

        <span
            v-if="item.timeout"
            class="snackbar__progress"
            :style="{
                animationDuration: `${item.timeout}ms`,
                animationPlayState: isPaused ? 'paused' : 'running',
            }"
        />
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Snackbar, SnackbarType } from '@/store/snackbar';

const props = withDefaults(defineProps<{
    item: Snackbar,
    /** Static rendering for showcases: no countdown, no close, no swipe. */
    preview?: boolean,
}>(), {
    preview: false,
});

const emit = defineEmits<{ dismiss: [] }>();

const ICONS: Record<SnackbarType, string> = {
    success: 'M20 6 9 17l-5-5',
    error:   'M18 6 6 18M6 6l12 12',
    warning: 'M12 7v6M12 17h.01',
    info:    'M12 11v6M12 7h.01',
};

const TITLES: Record<SnackbarType, string> = {
    success: 'Success',
    error:   'Error',
    warning: 'Warning',
    info:    'Info',
};

function runAction() {
    props.item.onAction?.();
    emit('dismiss');
}

const isUrgent = computed(() => props.item.type === 'error' || props.item.type === 'warning');

// ── countdown — pauses while the bar is hovered, focused or dragged ─────────
const hovered = ref(false);
const focused = ref(false);
const dragging = ref(false);
const isPaused = computed(() => hovered.value || focused.value || dragging.value);

let timer: ReturnType<typeof setTimeout> | null = null;
let startedAt = 0;
let remaining = props.item.timeout;

function startTimer() {
    if (props.preview || !props.item.timeout || timer) return;
    startedAt = Date.now();
    timer = setTimeout(() => emit('dismiss'), remaining);
}

function stopTimer() {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    remaining = Math.max(0, remaining - (Date.now() - startedAt));
}

watch(isPaused, paused => (paused ? stopTimer() : startTimer()));
onMounted(startTimer);
onBeforeUnmount(stopTimer);

// ── swipe to dismiss ────────────────────────────────────────────────────────
const SWIPE_THRESHOLD = 80;
const dragX = ref(0);
const leaveX = ref('0px');
let startX = 0;

const dragStyle = computed(() => ({
    '--snack-drag-x': `${dragX.value}px`,
    '--snack-drag-opacity': String(Math.max(0.2, 1 - Math.abs(dragX.value) / 250)),
    '--snack-leave-x': leaveX.value,
}));

function onPointerDown(event: PointerEvent) {
    if (props.preview || event.button !== 0) return;
    if ((event.target as HTMLElement).closest('a, button')) return;
    dragging.value = true;
    startX = event.clientX;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
}

function onPointerMove(event: PointerEvent) {
    if (dragging.value) dragX.value = event.clientX - startX;
}

function onPointerUp() {
    if (!dragging.value) return;
    dragging.value = false;
    if (Math.abs(dragX.value) > SWIPE_THRESHOLD) {
        // Fly out the way it was thrown, from where it was let go.
        leaveX.value = `${Math.sign(dragX.value) * 110}%`;
        emit('dismiss');
    } else {
        dragX.value = 0;
    }
}
</script>

<style scoped lang="scss">
.snackbar {
    --snack-color: var(--color-info);
    --snack-radius: var(--radius);

    position: relative;
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    width: 100%;
    padding: var(--space-4) var(--space-10) var(--space-4) var(--space-4);
    overflow: hidden;
    border-radius: var(--snack-radius);
    box-shadow: var(--shadow-lg);
    text-align: left;
    pointer-events: auto;
    touch-action: pan-y;
    user-select: none;
    cursor: grab;
    transform: translateX(var(--snack-drag-x, 0px));
    opacity: var(--snack-drag-opacity, 1);
    transition:
        transform var(--duration) var(--ease-out-quint),
        opacity var(--duration);

    &.is-dragging {
        cursor: grabbing;
        transition: none;
    }

    &--preview {
        cursor: default;
    }

    // ── types — only re-point the one colour everything else reads ──────────
    &--success { --snack-color: var(--color-success) }
    &--warning { --snack-color: var(--color-warning) }
    &--error   { --snack-color: var(--color-danger) }
    &--info    { --snack-color: var(--color-info) }

    // ── variants ────────────────────────────────────────────────────────────
    &--solid {
        --snack-icon-bg: rgb(var(--rgb-white) / .2);
        --snack-icon-color: var(--color-white);
        --snack-progress: rgb(var(--rgb-white) / .55);

        background:
            linear-gradient(135deg, rgb(var(--rgb-white) / .14), transparent 60%),
            var(--snack-color);
        color: var(--color-white);
    }

    &--soft {
        --snack-icon-bg: color-mix(in srgb, var(--snack-color) 18%, transparent);
        --snack-icon-color: var(--snack-color);
        --snack-progress: var(--snack-color);

        background-color: var(--color-bg-raised);
        color: var(--color-text);
        border: 1px solid var(--color-border);
        border-left: 4px solid var(--snack-color);
    }

    // ── parts ───────────────────────────────────────────────────────────────
    &__icon {
        flex-shrink: 0;
        display: grid;
        place-items: center;
        width: 32px;
        height: 32px;
        border-radius: var(--radius-full);
        background-color: var(--snack-icon-bg);
        color: var(--snack-icon-color);

        svg {
            width: 18px;
            height: 18px;
        }
    }

    &__body {
        flex: 1;
        min-width: 0;
        padding-top: 6px;
    }

    &__title {
        margin-bottom: var(--space-1);
        font-weight: var(--font-bold);
        font-size: var(--text-base);
    }

    &__text {
        font-size: var(--text-sm);
        line-height: var(--leading-base);
        overflow-wrap: anywhere;
        white-space: pre-line;
    }

    &__action {
        display: inline-block;
        margin-top: var(--space-3);
        padding: var(--space-1) var(--space-3);
        border: 1px solid currentColor;
        border-radius: var(--radius-full);
        background-color: transparent;
        font-family: inherit;
        line-height: inherit;
        font-size: var(--text-xs);
        font-weight: var(--font-bold);
        letter-spacing: .04em;
        text-transform: uppercase;
        color: inherit;
        transition: background-color var(--duration-fast);

        &:hover {
            background-color: rgb(var(--rgb-white) / .15);
        }
    }

    &--soft &__action {
        color: var(--snack-color);
    }

    &__close {
        position: absolute;
        top: var(--space-3);
        right: var(--space-3);
        display: grid;
        place-items: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border: none;
        border-radius: var(--radius-full);
        background: none;
        color: inherit;
        opacity: .7;
        transition: opacity var(--duration-fast), background-color var(--duration-fast), transform var(--duration);

        svg {
            width: 14px;
            height: 14px;
        }

        &:hover,
        &:focus-visible {
            opacity: 1;
            background-color: rgb(var(--rgb-pure-black) / .12);
            transform: rotate(90deg);
        }
    }

    &__progress {
        position: absolute;
        left: 0;
        bottom: 0;
        width: 100%;
        height: 3px;
        background-color: var(--snack-progress);
        transform-origin: left;
        animation: snackbar-countdown linear forwards;
    }

    &--preview &__progress {
        animation: none;
        transform: scaleX(.6);
    }

    // ── list transitions (class names come from the TransitionGroup in
    //    SnackBar.vue; doubled up so they beat the base transform) ──────────
    &.snackbar-enter-active {
        transition:
            transform .5s cubic-bezier(.34, 1.56, .64, 1),
            opacity var(--duration);
    }

    &.snackbar-enter-from {
        opacity: 0;
        transform: translateY(var(--snack-enter-y, -24px)) scale(.92);
    }

    &.snackbar-leave-active {
        position: absolute;
        transition:
            transform var(--duration) ease-in,
            opacity var(--duration) ease-in;
    }

    &.snackbar-leave-to {
        opacity: 0;
        transform: translateX(var(--snack-leave-x, 0px)) scale(.92);
    }

    &.snackbar-move {
        transition: transform .4s var(--ease-out-quint);
    }

    @media (prefers-reduced-motion: reduce) {
        &.snackbar-enter-from,
        &.snackbar-leave-to {
            transform: none;
        }

        &.snackbar-enter-active,
        &.snackbar-leave-active,
        &.snackbar-move {
            transition: opacity var(--duration-fast);
        }
    }
}

@keyframes snackbar-countdown {
    from { transform: scaleX(1) }
    to   { transform: scaleX(0) }
}
</style>
