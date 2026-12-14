import api from './api'
import { SaleCreate, SaleResponse } from '@/types/sale'

export const saleApi = {
    getSales: async () => {
        const response = await api.get<SaleResponse[]>('/sales')
        return response.data
    },

    createSale: async (sale: SaleCreate) => {
        const response = await api.post<SaleResponse>('/sales', sale)
        return response.data
    },
}
