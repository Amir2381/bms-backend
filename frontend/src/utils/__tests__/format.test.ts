import { describe, expect, it } from 'vitest'
import {
    formatCompactCurrency,
    formatCurrency,
    formatPersianDate,
    formatReadableRial,
    formatReadableToman,
    toNumber,
} from '@/utils/format'

describe('toNumber', () => {
    it('returns 0 for null, undefined, empty string, and invalid values', () => {
        expect(toNumber(null)).toBe(0)
        expect(toNumber(undefined)).toBe(0)
        expect(toNumber('')).toBe(0)
        expect(toNumber('not-a-number')).toBe(0)
        expect(toNumber(Number.NaN)).toBe(0)
        expect(toNumber(Number.POSITIVE_INFINITY)).toBe(0)
    })

    it('parses numbers, negative values, and Decimal strings accurately', () => {
        expect(toNumber(0)).toBe(0)
        expect(toNumber(-42.5)).toBe(-42.5)
        expect(toNumber('1250.75')).toBe(1250.75)
        expect(toNumber('0.00')).toBe(0)
        expect(toNumber('1500000000.50')).toBe(1500000000.5)
    })
})

describe('formatCurrency', () => {
    it('formats zero, null, and undefined safely', () => {
        expect(formatCurrency(0)).toBe('0 ریال')
        expect(formatCurrency(null)).toBe('0 ریال')
        expect(formatCurrency(undefined)).toBe('0 ریال')
    })

    it('formats whole numbers, decimals, and Decimal strings with comma separators', () => {
        expect(formatCurrency(1500000)).toBe('1,500,000 ریال')
        expect(formatCurrency('1234.50')).toBe('1,234.5 ریال')
        expect(formatCurrency('1234.567')).toBe('1,234.57 ریال')
    })

    it('wraps negative amounts with LTR marks for RTL layout safety', () => {
        expect(formatCurrency(-5000)).toBe('\u200E-5,000\u200E ریال')
    })
})

describe('formatCompactCurrency', () => {
    it('formats values across plain, thousand, million, billion, and trillion ranges', () => {
        expect(formatCompactCurrency(0)).toBe('0')
        expect(formatCompactCurrency(null)).toBe('0')
        expect(formatCompactCurrency(undefined)).toBe('0')
        expect(formatCompactCurrency(500)).toBe('500')
        expect(formatCompactCurrency(1500)).toBe('\u200F1.5 هزار')
        expect(formatCompactCurrency(2_500_000)).toBe('\u200F2.5 میلیون')
        expect(formatCompactCurrency('3400000000')).toBe('\u200F3.4 میلیارد')
        expect(formatCompactCurrency(1_200_000_000_000)).toBe('\u200F1.2 تریلیون')
    })

    it('preserves negative sign in compact format', () => {
        expect(formatCompactCurrency(-2_500_000)).toBe('\u200F-2.5 میلیون')
        expect(formatCompactCurrency(-750)).toBe('-750')
    })
})

describe('formatReadableRial', () => {
    it('returns full comma-formatted Rial for amounts under 10 million', () => {
        expect(formatReadableRial(0)).toBe('0 ریال')
        expect(formatReadableRial(null)).toBe('0 ریال')
        expect(formatReadableRial(undefined)).toBe('0 ریال')
        expect(formatReadableRial(950_000)).toBe('950,000 ریال')
        expect(formatReadableRial(9_999_999)).toBe('9,999,999 ریال')
        expect(formatReadableRial(-500_000)).toBe('\u200E-500,000\u200E ریال')
    })

    it('formats millions, billions, trillions, and Decimal strings readably', () => {
        expect(formatReadableRial(10_000_000)).toBe('10 میلیون ریال')
        expect(formatReadableRial(200_000_000)).toBe('200 میلیون ریال')
        expect(formatReadableRial('1500000000.00')).toBe('1.5 میلیارد ریال')
        expect(formatReadableRial(2_500_000_000_000)).toBe('2.5 تریلیون ریال')
        expect(formatReadableRial(-25_000_000)).toBe('\u200E-25\u200E میلیون ریال')
    })
})

describe('formatReadableToman', () => {
    it('converts Rial input to readable Toman equivalents', () => {
        expect(formatReadableToman(0)).toBe('0 تومان')
        expect(formatReadableToman(5_000)).toBe('500 تومان')
        expect(formatReadableToman(50_000)).toBe('5 هزار تومان')
        expect(formatReadableToman(250_000_000)).toBe('25 میلیون تومان')
        expect(formatReadableToman('15000000000')).toBe('1.5 میلیارد تومان')
    })
})

describe('formatPersianDate', () => {
    it('handles empty and invalid date strings gracefully', () => {
        expect(formatPersianDate('')).toBe('-')
        expect(formatPersianDate('invalid-date')).toBe('invalid-date')
    })

    it('formats ISO date-only strings into Persian locale date', () => {
        const expected = new Date('2026-12-10T00:00:00').toLocaleDateString('fa-IR', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        })
        expect(formatPersianDate('2026-12-10')).toBe(expected)
    })

    it('formats ISO timestamps with time when withTime is enabled', () => {
        const iso = '2026-12-10T14:35:00Z'
        const expected = new Date(iso).toLocaleString('fa-IR', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
        expect(formatPersianDate(iso, true)).toBe(expected)
    })
})