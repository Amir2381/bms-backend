import { useMutation, useQueryClient } from '@tanstack/react-query'
import { importApi } from '@/services/importApi'

export interface ImportSalesVariables {
    file: File
    onProgress?: (percent: number) => void
}

export const useImportSales = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ file, onProgress }: ImportSalesVariables) =>
            importApi.importSalesFile(file, onProgress),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sales'] })
            queryClient.invalidateQueries({ queryKey: ['products'] })
            queryClient.invalidateQueries({ queryKey: ['categories'] })
            queryClient.invalidateQueries({ queryKey: ['customers'] })
            queryClient.invalidateQueries({ queryKey: ['dashboard'] })
            queryClient.invalidateQueries({ queryKey: ['analytics'] })
            queryClient.invalidateQueries({ queryKey: ['alerts'] })
            queryClient.invalidateQueries({ queryKey: ['audit-logs'] })
        },
    })
}