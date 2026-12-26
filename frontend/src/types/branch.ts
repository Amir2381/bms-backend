export interface BranchCreate {
    name: string
    location?: string | null
}

export interface BranchUpdate {
    name: string
    location?: string | null
}

export interface BranchResponse {
    id: number
    name: string
    location: string | null
}