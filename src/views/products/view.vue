<template>
    <div class="container-fluid">
        <div class="product-grid py-8 xl:pt-10">
            <div class="product-grid__header">
                <h2 class="headline-2 text-3xl">Products</h2>
            </div>
            <div class="product-grid__filters filters bg-lightBlack min-h-[400px] card "></div>
            <div class="product-grid__list grid md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
                <template v-if="products.length > 0">
                    <ProductCard v-for="product in products" :key="product.id" :product="product" />
                </template>
            </div>
        </div>
    </div>

</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ProductCard from './components/ProductCard.vue'
// @ts-ignore
import { apiGetProducts } from '@/api/products.js'

interface Product {
    id: number;
    image: string;
    name: string;
    title: string;
    description: string;
    category: string;
    price: number;
}

const products = ref<Product[]>([])

onMounted(async () => {
    getProducts()
})

const getProducts = () => {
    apiGetProducts()
        .then((response: { data: Product[] }) => {
            products.value = response.data
        })
}


</script>

<style scoped lang="scss">
.product-grid {
    display: grid;
    grid-template-columns: 1fr;
    align-items: start;
    gap: 1rem;

    @media (min-width: 1280px) {
        grid-template-areas: 
        'header header'
        'filters list';
        grid-template-columns: 20% auto;
        gap: 24px;
    }

    &__header {
        grid-area: header;
        text-align: left;
    }
    &__filters {
        grid-area: filters;
    }

    &__list {
        grid-area: list;
    }
}
</style>