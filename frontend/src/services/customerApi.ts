import api from './api'
import { CustomerResponse } from '@/types/sale'

export const customerApi = {
    getCustomers: async () => {
        const response = await api.get<CustomerResponse[]>('/customers')
        return response.data
    },
}