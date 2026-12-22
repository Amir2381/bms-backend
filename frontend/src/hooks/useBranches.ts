import { useQuery } from '@tanstack/react-query'
import { branchApi } from '@/services/branchApi'
import { useAuthStore } from '@/store/authStore'

export const useBranches = () => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    return useQuery({
        queryKey: ['branches'],
        queryFn: branchApi.getBranches,
        enabled: isAdmin,
        staleTime: 5 * 60_000,
        refetchOnWindowFocus: false,
    })
}