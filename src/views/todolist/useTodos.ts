import { computed, ref, watch } from 'vue';

export interface Todo {
    id: string,
    text: string,
    done: boolean,
}

export type TodoFilter = 'all' | 'active' | 'done';

// The list lives in this browser only. Storage can be unavailable (private
// mode, blocked site data), so every access is guarded and the list keeps
// working in memory without it.
export const STORAGE_KEY = 'vue-playground:todos';

const newId = () =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const isTodo = (value: unknown): value is Todo =>
    typeof value === 'object' && value !== null
    && typeof (value as Todo).id === 'string'
    && typeof (value as Todo).text === 'string'
    && typeof (value as Todo).done === 'boolean';

const read = (): Todo[] => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.filter(isTodo) : [];
    } catch {
        return [];
    }
};

export default function useTodos() {
    const todos = ref<Todo[]>(read());
    const filter = ref<TodoFilter>('all');

    watch(todos, list => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch {
            /* storage unavailable — keep the in-memory list */
        }
    }, { deep: true });

    const doneCount = computed(() => todos.value.filter(t => t.done).length);
    const activeCount = computed(() => todos.value.length - doneCount.value);

    const visible = computed(() => {
        if (filter.value === 'active') return todos.value.filter(t => !t.done);
        if (filter.value === 'done') return todos.value.filter(t => t.done);
        return todos.value;
    });

    /** Returns the new todo, or null when the text is blank. */
    const add = (text: string): Todo | null => {
        const trimmed = text.trim();
        if (!trimmed) return null;
        const todo = { id: newId(), text: trimmed, done: false };
        todos.value.push(todo);
        return todo;
    };

    const toggle = (id: string) => {
        const todo = todos.value.find(t => t.id === id);
        if (todo) todo.done = !todo.done;
    };

    /** Removes a todo and returns a function that puts it back where it was. */
    const remove = (id: string): (() => void) => {
        const index = todos.value.findIndex(t => t.id === id);
        if (index === -1) return () => {};
        const [removed] = todos.value.splice(index, 1);
        return () => {
            if (todos.value.some(t => t.id === removed.id)) return;
            todos.value.splice(Math.min(index, todos.value.length), 0, removed);
        };
    };

    /** Removes every finished todo and returns a function that restores them. */
    const clearDone = (): (() => void) => {
        const removed = todos.value
            .map((todo, index) => ({ todo, index }))
            .filter(({ todo }) => todo.done);
        todos.value = todos.value.filter(t => !t.done);
        // Reinsert at the old positions, in order, so anything added in the
        // meantime survives the undo.
        return () => removed.forEach(({ todo, index }) => {
            if (todos.value.some(t => t.id === todo.id)) return;
            todos.value.splice(Math.min(index, todos.value.length), 0, todo);
        });
    };

    return { todos, filter, visible, doneCount, activeCount, add, toggle, remove, clearDone };
}
