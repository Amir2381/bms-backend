import api from './api'
import type { UserCreate, UserResponse, UserUpdate } from '@/types/user'

export const userApi = {
    getUsers: async (): Promise<UserResponse[]> => {
        const response = await api.get<UserResponse[]>('/users')
        return response.data
    },

    createUser: async (user: UserCreate): Promise<UserResponse> => {
        const response = await api.post<UserResponse>('/users', user)
        return response.data
    },

    updateUser: async (id: number, user: UserUpdate): Promise<UserResponse> => {
        const response = await api.put<UserResponse>(`/users/${id}`, user)
        return response.data
    },

    deleteUser: async (id: number): Promise<void> => {
        await api.delete(`/users/${id}`)
    },
}