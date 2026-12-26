import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { webhookApi } from '@/services/webhookApi'
import { useAuthStore } from '@/store/authStore'
import type { WebhookCreate } from '@/types/webhook'

interface UseWebhooksOptions {
    enabled?: boolean
}

export const useWebhooks = (options?: UseWebhooksOptions) => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    return useQuery({
        queryKey: ['webhooks'],
        queryFn: webhookApi.getWebhooks,
        enabled: isAdmin && (options?.enabled ?? true),
        staleTime: 30_000,
        refetchOnWindowFocus: false,
    })
}

export const useCreateWebhook = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (payload: WebhookCreate) => webhookApi.createWebhook(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['webhooks'] })
        },
    })
}

export const useDeleteWebhook = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (webhookId: number) => webhookApi.deleteWebhook(webhookId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['webhooks'] })
        },
    })
}