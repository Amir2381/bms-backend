export interface ApiKeyCreate {
    name: string
    scopes: string[]
    expires_at?: string | null
}

export interface ApiKeyResponse {
    id: number
    name: string
    key: string
    scopes: string[]
    expires_at: string | null
    is_active: boolean
    created_at: string
}