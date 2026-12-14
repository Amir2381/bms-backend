import { ProductResponse } from './product'
import { User } from '@/store/authStore'

export interface CustomerResponse {
    id: number
    phone: string
    full_name: string
    created_at: string
}

export interface SaleItemCreate {
    product_id: number
    quantity: number
}

export interface SaleItemResponse {
    id: number
    product: ProductResponse
    quantity: number
    unit_price: number
}

export interface SaleCreate {
    user_id: number
    customer_id?: number | null
    items: SaleItemCreate[]
}

export interface SaleResponse {
    id: number
    user: User
    customer?: CustomerResponse | null
    items: SaleItemResponse[]
    sale_date: string
    created_at: string
}
