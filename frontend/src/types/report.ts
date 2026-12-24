import type { DateRangeBranchParams, TrendPeriod } from './analytics'

export type ReportExportFormat = 'excel' | 'csv'

export type ReportJobStatus = 'pending' | 'completed' | 'failed' | (string & {})

export interface ExportJobResponse {
    job_id: string
    message: string
}

export interface ReportStatusResponse {
    status: ReportJobStatus
    download_url?: string
    error?: string
}

export type DashboardExportParams = DateRangeBranchParams

export interface TrendsExportParams extends DateRangeBranchParams {
    period?: TrendPeriod
    export_format?: ReportExportFormat
}

export interface ProductsPerformanceExportParams extends DateRangeBranchParams {
    limit?: number
    export_format?: ReportExportFormat
}

export interface CategoriesPerformanceExportParams extends DateRangeBranchParams {
    limit?: number
    export_format?: ReportExportFormat
}

export interface DownloadedReportFile {
    blob: Blob
    filename: string
}