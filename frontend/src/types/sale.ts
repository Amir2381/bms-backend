import { ProductResponse } from './product'
import { CustomerResponse } from './customer'
import { User } from '@/store/authStore'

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