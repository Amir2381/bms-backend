import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '@/services/analyticsApi'
import type { DashboardData, DashboardQueryParams } from '@/types/analytics'

interface UseDashboardOptions {
    enabled?: boolean
}

export const useDashboardData = (
    params?: DashboardQueryParams,
    options?: UseDashboardOptions
) => {
    return useQuery<DashboardData>({
        queryKey: ['dashboard', params ?? {}],
        queryFn: () => analyticsApi.getDashboard(params),
        enabled: options?.enabled ?? true,
        staleTime: 60_000,
        refetchOnWindowFocus: false,
    })
}