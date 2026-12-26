import { useQuery } from '@tanstack/react-query'
import { healthApi } from '@/services/healthApi'
import { useAuthStore } from '@/store/authStore'

interface UseSystemHealthOptions {
    enabled?: boolean
}

export const useSystemHealth = (options?: UseSystemHealthOptions) => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    return useQuery({
        queryKey: ['system-health'],
        queryFn: healthApi.getHealth,
        enabled: isAdmin && (options?.enabled ?? true),
        staleTime: 15_000,
        refetchOnWindowFocus: false,
    })
}