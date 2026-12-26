export interface WebhookCreate {
    url: string
}

export interface WebhookResponse {
    id: number
    url: string
    is_active: boolean
    created_at: string
}