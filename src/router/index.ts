import {
    createRouter,
    createWebHistory
} from "vue-router"

// Lazy-loaded route components for better performance
// Each route is code-split into a separate chunk that's only loaded when needed
export const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/',
            name: 'home',
            // Home page is eagerly loaded since it's the landing page
            component: () => import("../views/helloworld/view.vue")
        },
        {
            path: '/todolist',
            name: 'ToDo',
            component: () => import("../views/todolist/view.vue")
        },
        {
            path: '/form',
            name: 'Form',
            component: () => import("../views/form/view.vue")
        },
        {
            path: '/snack',
            name: 'Snackbar',
            component: () => import("../views/snack/view.vue")
        },
        {
            path: '/cats',
            name: 'Cats',
            component: () => import("../views/cats/view.vue")
        },
        {
            path: '/products',
            name: 'Products',
            component: () => import("../views/products/view.vue")
        },
        {
            path: '/quotes',
            name: 'Quotes',
            component: () => import("../views/quotes/index.vue")
        },
        {
            path: '/data',
            name: 'Data',
            component: () => import("../views/data/index.vue")
        },
        {
            // One shell, one page per registry entry. `:slug?` keeps /components
            // itself working — the view falls back to the first section.
            path: '/components/:slug?',
            name: 'Components',
            component: () => import("../views/components/index.vue")
        }
    ]
})