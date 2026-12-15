import api from './api'
import {
    CategoryCreate,
    CategoryResponse,
    CategoryUpdate,
} from '@/types/category'

export const categoryApi = {
    getCategories: async () => {
        const response = await api.get<CategoryResponse[]>('/categories')
        return response.data
    },

    createCategory: async (category: CategoryCreate) => {
        const response = await api.post<CategoryResponse>('/categories', category)
        return response.data
    },

    updateCategory: async (id: number, category: CategoryUpdate) => {
        const response = await api.put<CategoryResponse>(`/categories/${id}`, category)
        return response.data
    },

    deleteCategory: async (id: number) => {
        const response = await api.delete<{ message: string }>(`/categories/${id}`)
        return response.data
    },
}