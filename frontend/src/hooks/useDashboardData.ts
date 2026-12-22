import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '@/services/analyticsApi'
import type { DashboardData, DashboardQueryParams } from '@/types/analytics'

export const useDashboardData = (params?: DashboardQueryParams) => {
    return useQuery<DashboardData>({
        queryKey: ['dashboard', params ?? {}],
        queryFn: () => analyticsApi.getDashboard(params),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
    })
}