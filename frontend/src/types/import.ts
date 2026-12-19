export interface CleaningReport {
    total_rows: number
    cleaned_rows: number
    duplicate_rows: number
    invalid_rows: number
    errors: string[]
}

export interface ImportSalesResponse {
    message: string
    filename: string
    size: number
    imported_rows: number
    cleaning_report: CleaningReport
}