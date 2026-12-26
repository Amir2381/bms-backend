export type KnownAuditAction = 'UPDATE_PRODUCT_PRICE' | 'IMPORT_SALES'

export type AuditLogAction = KnownAuditAction | (string & {})

export interface AuditLogResponse {
    id: number
    user_id: number | null
    action: AuditLogAction
    entity_type: string
    entity_id: string | null
    details: Record<string, unknown> | null
    timestamp: string
}

export interface GetAuditLogsParams {
    skip?: number
    limit?: number
}