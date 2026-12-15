import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { customerApi } from '@/services/customerApi'
import { CustomerCreate } from '@/types/customer'

export const useGetCustomers = () => {
    return useQuery({
        queryKey: ['customers'],
        queryFn: customerApi.getCustomers,
    })
}

export const useCreateCustomer = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (customer: CustomerCreate) => customerApi.createCustomer(customer),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['customers'] })
        },
    })
}