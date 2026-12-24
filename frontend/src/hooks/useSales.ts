import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { saleApi } from '@/services/saleApi'
import { SaleCreate } from '@/types/sale'

export const useGetSales = () => {
    return useQuery({
        queryKey: ['sales'],
        queryFn: saleApi.getSales,
    })
}

export const useCreateSale = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (sale: SaleCreate) => saleApi.createSale(sale),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sales'] })
            queryClient.invalidateQueries({ queryKey: ['products'] })
            queryClient.invalidateQueries({ queryKey: ['dashboard'] })
            queryClient.invalidateQueries({ queryKey: ['analytics'] })
            queryClient.invalidateQueries({ queryKey: ['alerts'] })
            window.setTimeout(() => {
                queryClient.invalidateQueries({ queryKey: ['alerts'] })
            }, 1500)
        },
    })
}