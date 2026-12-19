import api from './api'
import { ImportSalesResponse } from '@/types/import'

export const importApi = {
    importSalesFile: async (
        file: File,
        onProgress?: (percent: number) => void
    ): Promise<ImportSalesResponse> => {
        const formData = new FormData()
        formData.append('file', file)

        const response = await api.post<ImportSalesResponse>(
            '/import/sales',
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                onUploadProgress: (progressEvent) => {
                    if (!onProgress || !progressEvent.total) return
                    const percent = Math.min(
                        100,
                        Math.round((progressEvent.loaded * 100) / progressEvent.total)
                    )
                    onProgress(percent)
                },
            }
        )

        return response.data
    },
}