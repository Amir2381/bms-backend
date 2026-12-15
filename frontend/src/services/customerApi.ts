import api from './api'
import { CustomerCreate, CustomerResponse } from '@/types/customer'

export const customerApi = {
    getCustomers: async () => {
        const response = await api.get<CustomerResponse[]>('/customers')
        return response.data
    },

    createCustomer: async (customer: CustomerCreate) => {
        const response = await api.post<CustomerResponse>('/customers', customer)
        return response.data
    },
}