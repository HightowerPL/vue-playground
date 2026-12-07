<template>
    <div class="library">
        <aside class="library__nav">
            <p class="library__nav-title">Library</p>

            <nav v-for="group in groups" :key="group.group" class="library__group">
                <p class="library__group-title">{{ group.group }}</p>
                <ul class="library__list">
                    <li v-for="item in group.items" :key="item.slug">
                        <router-link
                            :to="`/components/${item.slug}`"
                            class="library__link"
                            :class="[item.slug === current?.slug ? 'is-active' : '']"
                        >
                            {{ item.title }}
                        </router-link>
                    </li>
                </ul>
            </nav>
        </aside>

        <main class="library__content">
            <template v-if="current">
                <header class="library__header">
                    <h1 class="library__heading">{{ current.title }}</h1>
                    <p class="library__intro">{{ current.description }}</p>
                    <ul class="library__covers">
                        <li v-for="name in current.covers" :key="name" class="library__chip">{{ name }}</li>
                    </ul>
                </header>

                <Suspense>
                    <component :is="current.component" />
                    <template #fallback>
                        <p class="library__loading">Loading section…</p>
                    </template>
                </Suspense>
            </template>

            <p v-else class="library__loading">
                No section called “{{ route.params.slug }}”.
                <router-link :to="`/components/${defaultSlug}`">Back to {{ sections[0].title }}</router-link>.
            </p>
        </main>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { defaultSlug, findSection, groupedSections, sections } from './registry';

const route = useRoute();
const groups = groupedSections();

const current = computed(() => findSection((route.params.slug as string) || defaultSlug));
</script>

<style scoped lang="scss">
.library {
    --library-nav-width: 220px;

    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-8);
    width: 100%;
    max-width: 1320px;
    margin: 0 auto;
    // Side padding only on desktop; below it the layout gutter applies.
    padding: var(--space-8) 0 var(--space-13);
    text-align: left;

    @media screen and (min-width: 1024px) {
        grid-template-columns: var(--library-nav-width) minmax(0, 1fr);
        align-items: start;
        padding-inline: var(--space-6);
    }

    &__nav {
        display: grid;
        gap: var(--space-6);

        @media screen and (min-width: 1024px) {
            position: sticky;
            top: var(--space-8);
        }
    }

    &__nav-title {
        margin: 0;
        font-family: var(--font-display);
        font-size: var(--text-m);
        color: var(--color-accent);
    }

    &__group {
        display: grid;
        gap: var(--space-2);
    }

    &__group-title {
        margin: 0;
        font-size: var(--text-xs);
        text-transform: uppercase;
        letter-spacing: .08em;
        color: var(--color-text-muted);
    }

    &__list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: var(--space-1);
    }

    &__link {
        display: block;
        padding: var(--space-1) var(--space-2);
        border-left: 2px solid transparent;
        border-radius: var(--radius-sm);
        color: var(--color-text);
        font-weight: var(--font-normal);
        font-size: var(--text-sm);
        transition: color var(--duration), border-color var(--duration);

        &:hover {
            color: var(--color-accent);
        }

        &.is-active {
            color: var(--color-accent);
            border-left-color: var(--color-accent);
        }
    }

    &__content {
        display: grid;
        gap: var(--space-10);
        min-width: 0;
    }

    &__header {
        display: grid;
        gap: var(--space-3);
    }

    &__heading {
        margin: 0;
        font-size: var(--text-xl);
    }

    &__intro {
        margin: 0;
        max-width: 72ch;
        color: var(--color-text-muted);
    }

    &__covers {
        list-style: none;
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
        margin: var(--space-1) 0 0;
        padding: 0;
    }

    &__chip {
        padding: var(--space-0-5) var(--space-2);
        border: 1px solid var(--color-border);
        border-radius: var(--radius-full);
        font-size: var(--text-xs);
        color: var(--color-text-muted);
    }

    &__loading {
        color: var(--color-text-muted);
    }
}
</style>
