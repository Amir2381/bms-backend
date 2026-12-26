export type UserRole = 'ADMIN' | 'SALESPERSON'

export interface UserCreate {
    full_name: string
    email: string
    password: string
    role: UserRole
    branch_id?: number
}

export interface UserUpdate {
    full_name: string
    email: string
    role?: UserRole
    branch_id?: number
}

export interface UserResponse {
    id: number
    full_name: string
    email: string
    role: UserRole
    branch_id: number
}
