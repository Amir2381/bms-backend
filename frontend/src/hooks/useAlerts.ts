import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { alertApi } from '@/services/alertApi'
import { useAuthStore } from '@/store/authStore'

interface UseGetAlertsOptions {
    refetchInterval?: number | false
    limit?: number
    enabled?: boolean
}

export const useGetAlerts = (
    unreadOnly: boolean = false,
    options?: UseGetAlertsOptions
) => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'
    const limit = options?.limit ?? 100

    return useQuery({
        queryKey: ['alerts', { unreadOnly, limit }],
        queryFn: () =>
            alertApi.getAlerts({
                unread_only: unreadOnly,
                limit,
            }),
        enabled: isAdmin && (options?.enabled ?? true),
        staleTime: 30_000,
        refetchInterval: options?.refetchInterval ?? false,
        refetchOnWindowFocus: false,
    })
}

export const useMarkAlertAsRead = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (alertId: number) => alertApi.markAlertAsRead(alertId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['alerts'] })
        },
    })
}