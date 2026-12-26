import api from './api'
import type { AuditLogResponse, GetAuditLogsParams } from '@/types/auditLog'

export const auditLogApi = {
    getAuditLogs: async (
        params?: GetAuditLogsParams
    ): Promise<AuditLogResponse[]> => {
        const response = await api.get<AuditLogResponse[]>('/audit-logs', {
            params: {
                skip: params?.skip ?? 0,
                limit: params?.limit ?? 25,
            },
        })
        return response.data
    },
}