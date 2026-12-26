import api from './api'
import type { WebhookCreate, WebhookResponse } from '@/types/webhook'

export const webhookApi = {
    getWebhooks: async (): Promise<WebhookResponse[]> => {
        const response = await api.get<WebhookResponse[]>('/webhooks')
        return response.data
    },

    createWebhook: async (payload: WebhookCreate): Promise<WebhookResponse> => {
        const response = await api.post<WebhookResponse>('/webhooks', payload)
        return response.data
    },

    deleteWebhook: async (webhookId: number): Promise<void> => {
        await api.delete(`/webhooks/${webhookId}`)
    },
}