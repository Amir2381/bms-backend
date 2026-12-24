import api from './api'
import type { GetAlertsParams, SystemAlertResponse } from '@/types/alert'

export const alertApi = {
    getAlerts: async (params?: GetAlertsParams): Promise<SystemAlertResponse[]> => {
        const response = await api.get<SystemAlertResponse[]>('/alerts', {
            params: {
                unread_only: params?.unread_only ?? false,
                skip: params?.skip ?? 0,
                limit: params?.limit ?? 100,
            },
        })
        return response.data
    },

    markAlertAsRead: async (alertId: number): Promise<SystemAlertResponse> => {
        const response = await api.put<SystemAlertResponse>(`/alerts/${alertId}/read`)
        return response.data
    },
}