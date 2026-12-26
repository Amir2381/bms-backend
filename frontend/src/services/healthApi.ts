import api from './api'
import type { SystemHealthResponse } from '@/types/health'

export const healthApi = {
    getHealth: async (): Promise<SystemHealthResponse> => {
        const response = await api.get<SystemHealthResponse>('/health')
        return response.data
    },
}