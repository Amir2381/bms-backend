import api from './api'
import { ProductCreate, ProductResponse, GetProductsParams } from '../types/product'
import { PaginatedResponse } from '../types/common'

export const productApi = {
    getProducts: async (params?: GetProductsParams) => {
        const response = await api.get<PaginatedResponse<ProductResponse>>('/products', { params })
        return response.data
    },

    createProduct: async (product: ProductCreate) => {
        const response = await api.post<ProductResponse>('/products', product)
        return response.data
    },

    updateProduct: async (id: number, product: ProductCreate) => {
        const response = await api.put<ProductResponse>(`/products/${id}`, product)
        return response.data
    },

    deleteProduct: async (id: number) => {
        const response = await api.delete<{ message: string }>(`/products/${id}`)
        return response.data
    }
}