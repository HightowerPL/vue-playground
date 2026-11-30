import { computed, ref, watch } from 'vue';
import type { Cat } from './types';

// Favourites live in this browser only — a per-viewer convenience, not shared data.
// Storage can be unavailable (private mode, blocked site data), so every access
// is guarded and the gallery keeps working without it.
const STORAGE_KEY = 'vue-playground:favourite-cats';

const read = (): Cat[] => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

// Module-level state, so every component sees the same list.
const favourites = ref<Cat[]>(read());

watch(
    favourites,
    (list) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch {
            /* storage unavailable — keep the in-memory list */
        }
    },
    { deep: true },
);

export default function useFavouriteCats() {
    const ids = computed(() => new Set(favourites.value.map((c) => c.id)));

    const isFavourite = (id: string) => ids.value.has(id);

    const toggleFavourite = (cat: Cat) => {
        favourites.value = isFavourite(cat.id)
            ? favourites.value.filter((c) => c.id !== cat.id)
            : [{ id: cat.id, url: cat.url, width: cat.width, height: cat.height }, ...favourites.value];
    };

    return { favourites, isFavourite, toggleFavourite };
}
