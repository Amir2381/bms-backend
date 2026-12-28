import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '@/services/analyticsApi'
import { useAuthStore } from '@/store/authStore'
import type {
    BranchFilterParams,
    CategoryPerformanceQueryParams,
    CrossSellingQueryParams,
    DashboardQueryParams,
    ForecastQueryParams,
    InventoryAlertsQueryParams,
    RfmQueryParams,
    SalespersonPerformanceQueryParams,
    TrendsQueryParams,
} from '@/types/analytics'

const ANALYTICS_QUERY_OPTIONS = {
    staleTime: 60_000,
    refetchOnWindowFocus: false,
} as const

interface AnalyticsHookOptions {
    enabled?: boolean
}

export const useDashboardAnalytics = (
    params?: DashboardQueryParams,
    options?: AnalyticsHookOptions
) => {
    return useQuery({
        queryKey: ['dashboard', params ?? {}],
        queryFn: () => analyticsApi.getDashboard(params),
        enabled: options?.enabled ?? true,
        ...ANALYTICS_QUERY_OPTIONS,
    })
}

export const useSalesTrends = (
    params?: TrendsQueryParams,
    options?: AnalyticsHookOptions
) => {
    return useQuery({
        queryKey: ['analytics', 'trends', params ?? {}],
        queryFn: () => analyticsApi.getTrends(params),
        enabled: options?.enabled ?? true,
        ...ANALYTICS_QUERY_OPTIONS,
    })
}

export const useCategoryPerformance = (
    params?: CategoryPerformanceQueryParams,
    options?: AnalyticsHookOptions
) => {
    return useQuery({
        queryKey: ['analytics', 'categories', params ?? {}],
        queryFn: () => analyticsApi.getCategoryPerformance(params),
        enabled: options?.enabled ?? true,
        ...ANALYTICS_QUERY_OPTIONS,
    })
}

export const useProactiveInsights = (
    params?: BranchFilterParams,
    options?: AnalyticsHookOptions
) => {
    return useQuery({
        queryKey: ['analytics', 'insights', params ?? {}],
        queryFn: () => analyticsApi.getProactiveInsights(params),
        enabled: options?.enabled ?? true,
        ...ANALYTICS_QUERY_OPTIONS,
    })
}

export const useSalesForecast = (
    params?: ForecastQueryParams,
    options?: AnalyticsHookOptions
) => {
    return useQuery({
        queryKey: ['analytics', 'forecast', params ?? {}],
        queryFn: () => analyticsApi.getSalesForecast(params),
        enabled: options?.enabled ?? true,
        ...ANALYTICS_QUERY_OPTIONS,
    })
}

export const useRfmSegmentation = (
    params?: RfmQueryParams,
    options?: AnalyticsHookOptions
) => {
    return useQuery({
        queryKey: ['analytics', 'rfm', params ?? {}],
        queryFn: () => analyticsApi.getRfmSegmentation(params),
        enabled: options?.enabled ?? true,
        ...ANALYTICS_QUERY_OPTIONS,
    })
}

export const useBranchComparison = (options?: AnalyticsHookOptions) => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    return useQuery({
        queryKey: ['analytics', 'branches', 'compare'],
        queryFn: analyticsApi.getBranchComparison,
        enabled: isAdmin && (options?.enabled ?? true),
        ...ANALYTICS_QUERY_OPTIONS,
    })
}

export const useSalespersonPerformance = (
    params?: SalespersonPerformanceQueryParams,
    options?: AnalyticsHookOptions
) => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    return useQuery({
        queryKey: ['analytics', 'salespersons', params ?? {}],
        queryFn: () => analyticsApi.getSalespersonPerformance(params),
        enabled: isAdmin && (options?.enabled ?? true),
        ...ANALYTICS_QUERY_OPTIONS,
    })
}

export const useCrossSelling = (
    params?: CrossSellingQueryParams,
    options?: AnalyticsHookOptions
) => {
    return useQuery({
        queryKey: ['analytics', 'cross-selling', params ?? {}],
        queryFn: () => analyticsApi.getCrossSelling(params),
        enabled: options?.enabled ?? true,
        ...ANALYTICS_QUERY_OPTIONS,
    })
}

export const useInventoryAlerts = (
    params?: InventoryAlertsQueryParams,
    options?: AnalyticsHookOptions
) => {
    return useQuery({
        queryKey: ['analytics', 'inventory-alerts', params ?? {}],
        queryFn: () => analyticsApi.getInventoryAlerts(params),
        enabled: options?.enabled ?? true,
        ...ANALYTICS_QUERY_OPTIONS,
    })
}