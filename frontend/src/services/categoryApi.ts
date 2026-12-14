import api from './api'
import { CategoryResponse } from '@/types/product'

export const categoryApi = {
    getCategories: async () => {
        const response = await api.get<CategoryResponse[]>('/categories')
        return response.data
    },
}
