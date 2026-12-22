import api from './api'
import type {
    BranchComparisonResponse,
    BranchFilterParams,
    CategoryPerformanceQueryParams,
    CategoryPerformanceResponse,
    DashboardData,
    DashboardQueryParams,
    ForecastQueryParams,
    ProactiveInsightsResponse,
    RFMSegmentationResponse,
    RfmQueryParams,
    SalesForecastResponse,
    SalesTrendResponse,
    SalespersonPerformanceQueryParams,
    SalespersonPerformanceResponse,
    TrendsQueryParams,
} from '@/types/analytics'

const cleanParams = <T extends object>(params?: T): Record<string, unknown> | undefined => {
    if (!params) return undefined

    const cleaned: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== '') {
            cleaned[key] = value
        }
    }

    return Object.keys(cleaned).length > 0 ? cleaned : undefined
}

export const analyticsApi = {
    getDashboard: async (params?: DashboardQueryParams): Promise<DashboardData> => {
        const response = await api.get<DashboardData>('/analytics/dashboard', {
            params: cleanParams(params),
        })
        return response.data
    },

    getTrends: async (params?: TrendsQueryParams): Promise<SalesTrendResponse> => {
        const response = await api.get<SalesTrendResponse>('/analytics/trends', {
            params: cleanParams(params),
        })
        return response.data
    },

    getCategoryPerformance: async (
        params?: CategoryPerformanceQueryParams
    ): Promise<CategoryPerformanceResponse> => {
        const response = await api.get<CategoryPerformanceResponse>(
            '/analytics/categories/performance',
            { params: cleanParams(params) }
        )
        return response.data
    },

    getProactiveInsights: async (
        params?: BranchFilterParams
    ): Promise<ProactiveInsightsResponse> => {
        const response = await api.get<ProactiveInsightsResponse>('/analytics/insights', {
            params: cleanParams(params),
        })
        return response.data
    },

    getSalesForecast: async (
        params?: ForecastQueryParams
    ): Promise<SalesForecastResponse> => {
        const response = await api.get<SalesForecastResponse>('/analytics/forecast', {
            params: cleanParams(params),
        })
        return response.data
    },

    getRfmSegmentation: async (
        params?: RfmQueryParams
    ): Promise<RFMSegmentationResponse> => {
        const response = await api.get<RFMSegmentationResponse>('/analytics/customers/rfm', {
            params: cleanParams(params),
        })
        return response.data
    },

    getBranchComparison: async (): Promise<BranchComparisonResponse> => {
        const response = await api.get<BranchComparisonResponse>(
            '/analytics/branches/compare'
        )
        return response.data
    },

    getSalespersonPerformance: async (
        params?: SalespersonPerformanceQueryParams
    ): Promise<SalespersonPerformanceResponse> => {
        const response = await api.get<SalespersonPerformanceResponse>(
            '/analytics/salespersons/performance',
            { params: cleanParams(params) }
        )
        return response.data
    },
}