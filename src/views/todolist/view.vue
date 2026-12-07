<template>
    <div class="flex flex-col justify-start py-8">
        <div class="todo-page w-full max-w-[640px] mx-auto">
            <PageHeader class="mb-6" title="To Do List" :subtitle="summary" />

            <div
                v-if="todos.length"
                class="todo-progress mb-6"
                role="progressbar"
                aria-label="Tasks done"
                :aria-valuenow="doneCount"
                aria-valuemin="0"
                :aria-valuemax="todos.length"
            >
                <span class="todo-progress__fill" :style="{ width: `${progress}%` }" />
            </div>

            <form class="todo-form" @submit.prevent="submit">
                <label for="new-todo" class="sr-only">New task</label>
                <input
                    id="new-todo"
                    ref="input"
                    v-model="newTodo"
                    class="form__input todo-form__input"
                    name="new-todo"
                    placeholder="What needs doing?"
                    autocomplete="off"
                    maxlength="200"
                >
                <button class="todo-form__add" type="submit" aria-label="Add task">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                </button>
            </form>

            <div v-if="todos.length" class="todo-toolbar">
                <div class="todo-filters" role="radiogroup" aria-label="Show">
                    <button
                        v-for="f in FILTERS"
                        :key="f.value"
                        type="button"
                        role="radio"
                        class="todo-filters__option"
                        :aria-checked="filter === f.value"
                        @click="filter = f.value"
                    >
                        {{ f.label }} <span class="todo-filters__count">{{ counts[f.value] }}</span>
                    </button>
                </div>
                <button
                    v-if="doneCount"
                    type="button"
                    class="todo-toolbar__clear"
                    @click="clearFinished"
                >
                    Clear done
                </button>
            </div>

            <Transition name="todo-fade" mode="out-in">
                <TransitionGroup
                    v-if="visible.length"
                    :key="'list'"
                    name="todo"
                    tag="ul"
                    class="todo-list"
                >
                    <li
                        v-for="todo in visible"
                        :key="todo.id"
                        class="todo"
                        :class="{ 'todo--done': todo.done }"
                    >
                        <label class="todo__check">
                            <input
                                type="checkbox"
                                class="sr-only"
                                :checked="todo.done"
                                @change="toggle(todo.id)"
                            >
                            <span class="todo__box" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M20 6 9 17l-5-5" />
                                </svg>
                            </span>
                            <span class="todo__text">{{ todo.text }}</span>
                        </label>
                        <button
                            type="button"
                            class="todo__delete"
                            :aria-label="`Delete “${todo.text}”`"
                            @click="deleteTodo(todo)"
                        >
                            <OhVueIcon name="fa-trash" />
                        </button>
                    </li>
                </TransitionGroup>

                <p v-else :key="filter" class="todo-empty">
                    {{ emptyMessage }}
                </p>
            </Transition>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { OhVueIcon } from 'oh-vue-icons';
import PageHeader from '@/components/layout/PageHeader.vue';
import { useSnackbar } from '@/store/snackbar';
import useTodos, { type Todo, type TodoFilter } from './useTodos';

const snackbar = useSnackbar();
const { todos, filter, visible, doneCount, activeCount, add, toggle, remove, clearDone } = useTodos();

const FILTERS: { value: TodoFilter, label: string }[] = [
    { value: 'all',    label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'done',   label: 'Done' },
];

const newTodo = ref('');
const input = ref<HTMLInputElement | null>(null);

const counts = computed<Record<TodoFilter, number>>(() => ({
    all: todos.value.length,
    active: activeCount.value,
    done: doneCount.value,
}));

const progress = computed(() =>
    todos.value.length ? Math.round((doneCount.value / todos.value.length) * 100) : 0
);

const summary = computed(() => {
    const total = todos.value.length;
    if (!total) return 'No tasks yet — add your first one below';
    if (!activeCount.value) return `All ${total} done — nice work`;
    return `${activeCount.value} left · ${doneCount.value} of ${total} done`;
});

const emptyMessage = computed(() => {
    if (!todos.value.length) return 'Nothing to do yet. Add a task above.';
    if (filter.value === 'active') return 'Nothing left — everything is done.';
    return 'Nothing finished yet.';
});

function submit() {
    if (!add(newTodo.value)) {
        snackbar.show({
            content: 'Task cannot be empty',
            type: 'error',
            timeout: 4000,
        });
        input.value?.focus();
        return;
    }
    newTodo.value = '';
    // A new task is active — make sure it is not hidden by the "Done" filter.
    if (filter.value === 'done') filter.value = 'all';
}

function deleteTodo(todo: Todo) {
    const undo = remove(todo.id);
    snackbar.show({
        content: `“${todo.text}” deleted`,
        type: 'info',
        onAction: undo,
        timeout: 5000,
        variant: 'soft',
    });
}

function clearFinished() {
    const count = doneCount.value;
    const undo = clearDone();
    snackbar.show({
        content: `${count} finished ${count === 1 ? 'task' : 'tasks'} cleared`,
        type: 'info',
        onAction: undo,
        timeout: 5000,
        variant: 'soft',
    });
}
</script>

<style scoped lang="scss">
.todo-page {
    --todo-radius: var(--radius);
}

// ── progress ────────────────────────────────────────────────────────────────
.todo-progress {
    height: 6px;
    overflow: hidden;
    border-radius: var(--radius-full);
    background-color: var(--color-bg-sunken);

    &__fill {
        display: block;
        height: 100%;
        border-radius: inherit;
        background-color: var(--color-accent);
        transition: width var(--duration-slow) var(--ease-out-quint);
    }
}

// ── form ────────────────────────────────────────────────────────────────────
.todo-form {
    display: flex;
    gap: var(--space-2);

    &__input {
        flex: 1;
        min-width: 0;
        transition: border-color var(--duration-fast);

        &:focus {
            border-color: var(--color-accent);
        }
    }

    &__add {
        flex-shrink: 0;
        display: grid;
        place-items: center;
        width: 52px;
        // The global `button` rule pads every button; a fixed-size icon
        // button needs none, or the icon is pushed off-centre.
        padding: 0;
        border: none;
        border-radius: var(--todo-radius);
        background-color: var(--color-accent);
        color: var(--color-white);
        transition: background-color var(--duration-fast), transform var(--duration-fast);

        svg {
            width: 22px;
            height: 22px;
        }

        &:hover {
            background-color: var(--color-accent-hover);
        }

        &:active {
            transform: scale(.94);
        }
    }
}

// ── toolbar ─────────────────────────────────────────────────────────────────
.todo-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    margin-top: var(--space-6);

    &__clear {
        padding: 0;
        border: none;
        background: none;
        color: var(--color-text-muted);
        font-size: var(--text-sm);
        text-decoration: underline;
        text-underline-offset: 3px;

        &:hover {
            color: var(--color-danger);
        }
    }
}

.todo-filters {
    display: inline-flex;
    padding: 3px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-full);

    &__option {
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
        padding: var(--space-1) var(--space-4);
        border: none;
        border-radius: var(--radius-full);
        background: none;
        color: var(--color-text);
        font-size: var(--text-sm);
        transition: background-color var(--duration-fast), color var(--duration-fast);

        &[aria-checked="true"] {
            background-color: var(--color-accent);
            color: var(--color-accent-contrast);
        }
    }

    &__count {
        font-size: var(--text-xs);
        opacity: .65;
    }
}

// ── list ────────────────────────────────────────────────────────────────────
.todo-list {
    position: relative;
    display: grid;
    gap: var(--space-2);
    margin-top: var(--space-4);
}

.todo {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    width: 100%;
    padding: var(--space-1) var(--space-1) var(--space-1) var(--space-4);
    border: 1px solid var(--color-border);
    border-left: 3px solid var(--color-accent);
    border-radius: var(--todo-radius);
    background-color: var(--color-bg-raised);
    box-shadow: var(--shadow-sm);
    transition: border-color var(--duration), opacity var(--duration);

    &--done {
        border-left-color: var(--color-border);
        opacity: .7;
    }

    &__check {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: var(--space-3);
        padding: var(--space-3) 0;
        cursor: pointer;
        text-align: left;
    }

    &__box {
        flex-shrink: 0;
        display: grid;
        place-items: center;
        width: 22px;
        height: 22px;
        border: 2px solid var(--color-border-strong, var(--color-accent));
        border-radius: 6px;
        color: var(--color-white);
        transition: background-color var(--duration-fast), border-color var(--duration-fast);

        svg {
            width: 14px;
            height: 14px;
            stroke-dasharray: 24;
            stroke-dashoffset: 24;
            transition: stroke-dashoffset var(--duration) var(--ease-out-quint);
        }
    }

    &__check:hover &__box {
        border-color: var(--color-accent);
    }

    input:focus-visible + &__box {
        outline: 2px solid var(--color-accent);
        outline-offset: 2px;
    }

    &--done &__box {
        border-color: var(--color-accent);
        background-color: var(--color-accent);

        svg {
            stroke-dashoffset: 0;
        }
    }

    &__text {
        overflow-wrap: anywhere;
        color: var(--color-text);
        font-size: var(--text-base);
        line-height: var(--leading-base);
        text-decoration: line-through transparent;
        transition: color var(--duration), text-decoration-color var(--duration);
    }

    &--done &__text {
        color: var(--color-text-muted);
        text-decoration-color: currentColor;
    }

    &__delete {
        flex-shrink: 0;
        display: grid;
        place-items: center;
        width: 40px;
        height: 40px;
        padding: 0;
        border: none;
        border-radius: var(--todo-radius);
        background: none;
        color: var(--color-text-muted);
        opacity: .6;
        transition: opacity var(--duration-fast), color var(--duration-fast), background-color var(--duration-fast);

        &:hover,
        &:focus-visible {
            opacity: 1;
            color: var(--color-danger);
            background-color: var(--color-bg-faint);
        }
    }

    // Desktop: the delete button only shows up on the row in use.
    @media (hover: hover) {
        &__delete {
            opacity: 0;
        }

        &:hover &__delete {
            opacity: .6;
        }

        &:hover &__delete:hover,
        & &__delete:focus-visible {
            opacity: 1;
        }
    }
}

.todo-empty {
    margin-top: var(--space-6);
    padding: var(--space-8) var(--space-4);
    border: 1px dashed var(--color-border);
    border-radius: var(--todo-radius);
    color: var(--color-text-muted);
}

// ── transitions ─────────────────────────────────────────────────────────────
.todo-enter-active,
.todo-leave-active {
    transition: opacity var(--duration), transform var(--duration) var(--ease-out-quint);
}

.todo-leave-active {
    position: absolute;
}

.todo-enter-from {
    opacity: 0;
    transform: translateY(-8px);
}

.todo-leave-to {
    opacity: 0;
    transform: translateX(30px);
}

.todo-move {
    transition: transform var(--duration) var(--ease-out-quint);
}

.todo-fade-enter-active,
.todo-fade-leave-active {
    transition: opacity var(--duration-fast);
}

.todo-fade-enter-from,
.todo-fade-leave-to {
    opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
    .todo-enter-from,
    .todo-leave-to {
        transform: none;
    }

    .todo-move {
        transition: none;
    }
}
</style>
