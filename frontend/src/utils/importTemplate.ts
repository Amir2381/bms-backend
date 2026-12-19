export const ALLOWED_IMPORT_EXTENSIONS = ['.csv', '.xlsx'] as const

export const IMPORT_ACCEPT_ATTRIBUTE =
    '.csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

export const MAX_IMPORT_FILE_SIZE_BYTES = 10 * 1024 * 1024

export const MAX_IMPORT_FILE_SIZE_MB = 10

export const SAMPLE_TEMPLATE_FILENAME = 'sample_sales_template.csv'

const SAMPLE_HEADERS = [
    'date',
    'product',
    'quantity',
    'unit_price',
    'cost_price',
    'seller',
    'customer_phone',
    'category',
]

const SAMPLE_ROWS = [
    ['2026-12-10', 'Laptop', '2', '1200', '950', 'admin@example.com', '09123456789', 'Electronics'],
    ['2026-12-11', 'Wireless Mouse', '5', '45', '25', '', '09129876543', 'Accessories'],
]

export const validateImportFile = (file: File): string | null => {
    const lowerName = file.name.toLowerCase()
    const hasValidExtension = ALLOWED_IMPORT_EXTENSIONS.some((ext) =>
        lowerName.endsWith(ext)
    )

    if (!hasValidExtension) {
        return 'فرمت فایل نامعتبر است. فقط فایل‌های CSV و XLSX پشتیبانی می‌شوند.'
    }

    if (file.size === 0) {
        return 'فایل انتخاب‌شده خالی است.'
    }

    if (file.size > MAX_IMPORT_FILE_SIZE_BYTES) {
        return `حجم فایل بیش از حد مجاز (${MAX_IMPORT_FILE_SIZE_MB} مگابایت) است.`
    }

    return null
}

export const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export const buildSampleSalesCsv = (): string => {
    const lines = [
        SAMPLE_HEADERS.join(','),
        ...SAMPLE_ROWS.map((row) => row.join(',')),
    ]
    return `\uFEFF${lines.join('\n')}\n`
}

export const downloadSampleSalesTemplate = (): void => {
    const csvContent = buildSampleSalesCsv()
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = SAMPLE_TEMPLATE_FILENAME
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
}