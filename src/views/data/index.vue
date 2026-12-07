<template>
    <div class="data-view">
        <PageHeader title="Data">
            <template #subtitle>
                Users fetched from
                <a href="https://dummyjson.com/docs/users" target="_blank" rel="noopener">DummyJSON</a>
            </template>

            <template #actions>
                <input
                    v-model="search"
                    type="search"
                    class="form__input data-view__search"
                    placeholder="Search name, email, company…"
                    aria-label="Search users"
                >
                <OutlinedButton :is-loading="loading" @click="fetchUsers">
                    Refresh
                </OutlinedButton>
            </template>
        </PageHeader>

        <p v-if="error" class="data-view__error">
            {{ error }}
        </p>

        <DataTable
            :columns="columns"
            :data="filteredRows"
            :loading="loading"
            :skeleton-rows="10"
            container-height="560px"
        >
            <template #cell-name="{ row }">
                <div class="user-cell">
                    <img :src="row.image" :alt="''" class="user-cell__avatar" loading="lazy">
                    <div class="user-cell__text">
                        <span class="user-cell__name">{{ row.name }}</span>
                        <span class="user-cell__email">{{ row.email }}</span>
                    </div>
                </div>
            </template>

            <template #cell-gender="{ value }">
                <span class="badge" :class="`badge--${value}`">{{ value }}</span>
            </template>

            <template #empty>
                <template v-if="search">No users match “{{ search }}”.</template>
                <template v-else>No users to display.</template>
            </template>

            <template #footer>
                <span v-if="loading">Loading users…</span>
                <span v-else>
                    Showing <strong>{{ filteredRows.length }}</strong> of {{ rows.length }} users
                </span>
                <span v-if="!loading && filteredRows.length > 50">Virtual scroll on</span>
            </template>
        </DataTable>

    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import DataTable, { type DataTableColumn } from '@/components/tables/DataTable.vue';
import OutlinedButton from '@/components/buttons/OutlinedButton.vue';
import PageHeader from '@/components/layout/PageHeader.vue';
import { apiGetUsers, type ApiUser } from '@/api/users';
// @ts-ignore — plain JS composable
import useDebouncedRef from '@/composables/useDebouncedRef.js';

// Artificial latency so the skeleton is visible in the playground. Set to 0 to disable.
const SIMULATED_DELAY_MS = 1500;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface UserRow {
    id: number;
    name: string;
    email: string;
    image: string;
    age: number;
    gender: string;
    company: string;
    title: string;
    city: string;
}

const columns: DataTableColumn[] = [
    { name: 'ID', field: 'id', sortable: true, align: 'right', width: '72px' },
    { name: 'User', field: 'name', sortable: true, width: '28%' },
    { name: 'Age', field: 'age', sortable: true, align: 'right', width: '80px' },
    { name: 'Gender', field: 'gender', sortable: true, width: '110px' },
    { name: 'Company', field: 'company', sortable: true },
    { name: 'Title', field: 'title', sortable: true },
    { name: 'City', field: 'city', sortable: true },
];

const rows = ref<UserRow[]>([]);
// Starts true so the first paint already shows the skeleton, not "no records".
const loading = ref(true);
const error = ref('');
const search = useDebouncedRef('', 250);

const toRow = (user: ApiUser): UserRow => ({
    id: user.id,
    name: `${user.firstName} ${user.lastName}`,
    email: user.email,
    image: user.image,
    age: user.age,
    gender: user.gender,
    company: user.company?.name ?? '',
    title: user.company?.title ?? '',
    city: user.address?.city ?? '',
});

const fetchUsers = async () => {
    loading.value = true;
    error.value = '';
    try {
        // Awaited together, so `loading` stays true until the rows are actually in.
        const [{ data }] = await Promise.all([apiGetUsers(), wait(SIMULATED_DELAY_MS)]);
        rows.value = data.users.map(toRow);
    } catch (e) {
        error.value = 'Could not load users. Check your connection and try again.';
        console.error(e);
    } finally {
        loading.value = false;
    }
};

const filteredRows = computed(() => {
    const query = String(search.value).trim().toLowerCase();
    if (!query) return rows.value;
    return rows.value.filter((row) =>
        [row.name, row.email, row.company, row.title, row.city].some((v) => v.toLowerCase().includes(query)),
    );
});

onMounted(fetchUsers);
</script>

<style scoped lang="scss">
.data-view {
    display: grid;
    gap: var(--space-7);
    padding: var(--space-7) 0;
    text-align: left;

    @media (min-width: 1024px) {
        padding: var(--space-7);
    }

    @media (min-width: 1280px) {
        padding: var(--space-10) var(--space-8);
    }

    &__search {
        min-width: 0;
        flex: 1;

        @media (min-width: 768px) {
            width: 300px;
        }
    }

    &__error {
        margin: 0;
        padding: var(--space-3) var(--space-4);
        border-radius: var(--radius);
        border: 1px solid var(--color-danger);
        color: var(--color-danger);
        font-size: var(--text-sm);
    }
}

.user-cell {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-width: 0;

    &__avatar {
        flex-shrink: 0;
        width: 32px;
        height: 32px;
        border-radius: var(--radius-full);
        background-color: var(--color-bg-sunken);
    }

    &__text {
        display: grid;
        min-width: 0;
    }

    &__name,
    &__email {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    &__name {
        font-weight: var(--font-medium);
        line-height: 1.2;
    }

    &__email {
        font-size: var(--text-xs);
        color: var(--color-text-muted);
    }
}

.badge {
    display: inline-block;
    padding: var(--space-0-5) var(--space-2);
    border-radius: var(--radius-full);
    font-size: var(--text-xs);
    font-weight: var(--font-medium);
    text-transform: capitalize;
    background-color: var(--color-accent-subtle);
    color: var(--color-accent);

    &--female {
        background-color: rgb(var(--rgb-rose) / .12);
        color: var(--color-rose);
    }
}
</style>
