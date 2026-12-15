import type { CategoryResponse } from './category'

export type { CategoryResponse }

export interface ProductCreate {
    name: string
    price: number
    cost_price?: number
    stock: number
    category_id?: number | null
}

export interface ProductResponse {
    id: number
    name: string
    price: number
    cost_price: number
    stock: number
    category_id?: number | null
    category?: CategoryResponse | null
}

export type ProductSortOption = 'price' | '-price' | 'name' | '-name'

export interface GetProductsParams {
    page?: number
    size?: number
    name?: string
    in_stock?: boolean
    sort?: ProductSortOption
}