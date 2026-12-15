export interface CustomerCreate {
    full_name: string
    phone: string
}

export interface CustomerResponse {
    id: number
    phone: string
    full_name: string
    created_at: string
}