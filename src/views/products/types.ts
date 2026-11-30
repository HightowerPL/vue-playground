// Shape returned by https://fakestoreapi.com/products
export interface Product {
    id: number;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
    rating: { rate: number; count: number };
}

export type ProductSort = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'popular' | 'name';

export interface ProductFiltersState {
    search: string;
    categories: string[];
    minPrice: number | null;
    maxPrice: number | null;
    minRating: number;
    sort: ProductSort;
}

export const createDefaultFilters = (): ProductFiltersState => ({
    search: '',
    categories: [],
    minPrice: null,
    maxPrice: null,
    minRating: 0,
    sort: 'featured',
});

export const formatPrice = (value: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
