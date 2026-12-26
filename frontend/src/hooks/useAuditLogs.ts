import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { auditLogApi } from '@/services/auditLogApi'
import { useAuthStore } from '@/store/authStore'
import type { GetAuditLogsParams } from '@/types/auditLog'

export const useAuditLogs = (params?: GetAuditLogsParams) => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'
    const skip = params?.skip ?? 0
    const limit = params?.limit ?? 25

    return useQuery({
        queryKey: ['audit-logs', { skip, limit }],
        queryFn: () => auditLogApi.getAuditLogs({ skip, limit }),
        enabled: isAdmin,
        staleTime: 30_000,
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
    })
}