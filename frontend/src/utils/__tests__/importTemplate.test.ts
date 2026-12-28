import { describe, expect, it } from 'vitest'
import {
    buildSampleSalesCsv,
    formatFileSize,
    MAX_IMPORT_FILE_SIZE_BYTES,
    validateImportFile,
} from '@/utils/importTemplate'

const createMockFile = (name: string, size: number): File => {
    const file = new File(['sample'], name, { type: 'application/octet-stream' })
    Object.defineProperty(file, 'size', { value: size })
    return file
}

describe('validateImportFile', () => {
    it('accepts valid .csv and .xlsx files including uppercase extensions', () => {
        expect(validateImportFile(createMockFile('sales.csv', 1024))).toBeNull()
        expect(validateImportFile(createMockFile('report.xlsx', 4096))).toBeNull()
        expect(validateImportFile(createMockFile('SALES.CSV', 2048))).toBeNull()
        expect(validateImportFile(createMockFile('DATA.XLSX', MAX_IMPORT_FILE_SIZE_BYTES))).toBeNull()
    })

    it('rejects unsupported file extensions', () => {
        const result = validateImportFile(createMockFile('sales.pdf', 1024))
        expect(result).toContain('فرمت فایل نامعتبر است')
    })

    it('rejects empty files', () => {
        const result = validateImportFile(createMockFile('empty.csv', 0))
        expect(result).toContain('خالی است')
    })

    it('rejects files larger than 10MB', () => {
        const result = validateImportFile(
            createMockFile('large.xlsx', MAX_IMPORT_FILE_SIZE_BYTES + 1)
        )
        expect(result).toContain('10 مگابایت')
    })
})

describe('formatFileSize', () => {
    it('formats bytes, kilobytes, and megabytes cleanly', () => {
        expect(formatFileSize(512)).toBe('512 B')
        expect(formatFileSize(1536)).toBe('1.5 KB')
        expect(formatFileSize(2 * 1024 * 1024)).toBe('2.00 MB')
    })
})

describe('buildSampleSalesCsv', () => {
    it('generates UTF-8 BOM CSV with expected headers and sample rows', () => {
        const csv = buildSampleSalesCsv()

        expect(csv.startsWith('\uFEFF')).toBe(true)
        const lines = csv.slice(1).trim().split('\n')
        expect(lines[0]).toBe(
            'date,product,quantity,unit_price,cost_price,seller,customer_phone,category'
        )
        expect(lines.length).toBeGreaterThanOrEqual(3)
        expect(lines[1]).toContain('Laptop')
    })
})