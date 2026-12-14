import { useQuery } from '@tanstack/react-query'
import { customerApi } from '@/services/customerApi'

export const useGetCustomers = () => {
    return useQuery({
        queryKey: ['customers'],
        queryFn: customerApi.getCustomers,
    })
}