export type SystemAlertType = 'CRITICAL' | 'WARNING' | (string & {})

export interface SystemAlertResponse {
    id: number
    branch_id: number | null
    type: SystemAlertType
    message: string
    is_read: boolean
    created_at: string
}

export interface GetAlertsParams {
    unread_only?: boolean
    skip?: number
    limit?: number
}