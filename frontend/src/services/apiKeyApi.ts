import api from './api'
import type { ApiKeyCreate, ApiKeyResponse } from '@/types/apiKey'

export const apiKeyApi = {
    getApiKeys: async (): Promise<ApiKeyResponse[]> => {
        const response = await api.get<ApiKeyResponse[]>('/api-keys')
        return response.data
    },

    createApiKey: async (payload: ApiKeyCreate): Promise<ApiKeyResponse> => {
        const response = await api.post<ApiKeyResponse>('/api-keys', payload)
        return response.data
    },

    revokeApiKey: async (keyId: number): Promise<ApiKeyResponse> => {
        const response = await api.post<ApiKeyResponse>(`/api-keys/${keyId}/revoke`)
        return response.data
    },
}