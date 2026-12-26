import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiKeyApi } from '@/services/apiKeyApi'
import { useAuthStore } from '@/store/authStore'
import type { ApiKeyCreate } from '@/types/apiKey'

interface UseApiKeysOptions {
    enabled?: boolean
}

export const useApiKeys = (options?: UseApiKeysOptions) => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    return useQuery({
        queryKey: ['api-keys'],
        queryFn: apiKeyApi.getApiKeys,
        enabled: isAdmin && (options?.enabled ?? true),
        staleTime: 30_000,
        refetchOnWindowFocus: false,
    })
}

export const useCreateApiKey = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (payload: ApiKeyCreate) => apiKeyApi.createApiKey(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['api-keys'] })
        },
    })
}

export const useRevokeApiKey = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (keyId: number) => apiKeyApi.revokeApiKey(keyId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['api-keys'] })
        },
    })
}