import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { userApi } from '@/services/userApi'
import { useAuthStore } from '@/store/authStore'
import type { UserCreate, UserUpdate } from '@/types/user'

export const useUsers = () => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    return useQuery({
        queryKey: ['users'],
        queryFn: userApi.getUsers,
        enabled: isAdmin,
        staleTime: 60_000,
        refetchOnWindowFocus: false,
    })
}

export const useCreateUser = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (user: UserCreate) => userApi.createUser(user),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] })
            queryClient.invalidateQueries({ queryKey: ['analytics'] })
        },
    })
}

export const useUpdateUser = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, user }: { id: number; user: UserUpdate }) =>
            userApi.updateUser(id, user),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] })
            queryClient.invalidateQueries({ queryKey: ['analytics'] })
        },
    })
}

export const useDeleteUser = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: number) => userApi.deleteUser(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['users'] })
            queryClient.invalidateQueries({ queryKey: ['analytics'] })
        },
    })
}