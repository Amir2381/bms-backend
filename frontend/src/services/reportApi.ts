import api from './api'
import { cleanParams } from '@/utils/params'
import type {
    CategoriesPerformanceExportParams,
    DashboardExportParams,
    DownloadedReportFile,
    ExportJobResponse,
    ProductsPerformanceExportParams,
    ReportStatusResponse,
    TrendsExportParams,
} from '@/types/report'

const extractFilenameFromDisposition = (
    contentDisposition?: string
): string | null => {
    if (!contentDisposition) return null

    const utf8Match = /filename\*=UTF-8''([^;\n]+)/i.exec(contentDisposition)
    if (utf8Match?.[1]) {
        return decodeURIComponent(utf8Match[1].trim())
    }

    const asciiMatch = /filename="?([^";\n]+)"?/i.exec(contentDisposition)
    if (asciiMatch?.[1]) {
        return asciiMatch[1].trim()
    }

    return null
}

export const reportApi = {
    triggerDashboardExport: async (
        params?: DashboardExportParams
    ): Promise<ExportJobResponse> => {
        const response = await api.get<ExportJobResponse>('/analytics/dashboard/export', {
            params: cleanParams(params),
        })
        return response.data
    },

    triggerTrendsExport: async (
        params?: TrendsExportParams
    ): Promise<ExportJobResponse> => {
        const response = await api.get<ExportJobResponse>('/analytics/trends/export', {
            params: cleanParams(params),
        })
        return response.data
    },

    triggerProductsPerformanceExport: async (
        params?: ProductsPerformanceExportParams
    ): Promise<ExportJobResponse> => {
        const response = await api.get<ExportJobResponse>(
            '/analytics/products/performance/export',
            { params: cleanParams(params) }
        )
        return response.data
    },

    triggerCategoriesPerformanceExport: async (
        params?: CategoriesPerformanceExportParams
    ): Promise<ExportJobResponse> => {
        const response = await api.get<ExportJobResponse>(
            '/analytics/categories/performance/export',
            { params: cleanParams(params) }
        )
        return response.data
    },

    getReportStatus: async (jobId: string): Promise<ReportStatusResponse> => {
        const response = await api.get<ReportStatusResponse>(`/reports/status/${jobId}`)
        return response.data
    },

    downloadReportBlob: async (
        jobId: string,
        fallbackFilename: string
    ): Promise<DownloadedReportFile> => {
        const response = await api.get<Blob>(`/reports/download/${jobId}`, {
            responseType: 'blob',
        })
        const contentDisposition = response.headers['content-disposition'] as
            | string
            | undefined
        const filename =
            extractFilenameFromDisposition(contentDisposition) ?? fallbackFilename

        return {
            blob: response.data,
            filename,
        }
    },
}