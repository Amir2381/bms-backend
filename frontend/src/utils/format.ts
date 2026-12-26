export const CURRENCY_LABEL = 'ریال'

export const toNumber = (value: number | string | null | undefined): number => {
    if (value === null || value === undefined || value === '') {
        return 0
    }
    const parsed = typeof value === 'number' ? value : Number(value)
    return Number.isFinite(parsed) ? parsed : 0
}

export const formatCurrency = (value: number | string | null | undefined): string => {
    const numericValue = toNumber(value)
    const isWhole = Number.isInteger(numericValue)
    const formatted = numericValue.toLocaleString('en-US', {
        maximumFractionDigits: isWhole ? 0 : 2,
    })
    return `${numericValue < 0 ? `\u200E${formatted}\u200E` : formatted} ${CURRENCY_LABEL}`
}

export const formatCompactCurrency = (
    value: number | string | null | undefined
): string => {
    const numericValue = toNumber(value)
    const abs = Math.abs(numericValue)
    const sign = numericValue < 0 ? '-' : ''

    const formatShort = (n: number) =>
        n.toLocaleString('en-US', { maximumFractionDigits: 1 })

    if (abs >= 1_000_000_000_000) {
        return `\u200F${sign}${formatShort(abs / 1_000_000_000_000)} تریلیون`
    }
    if (abs >= 1_000_000_000) {
        return `\u200F${sign}${formatShort(abs / 1_000_000_000)} میلیارد`
    }
    if (abs >= 1_000_000) {
        return `\u200F${sign}${formatShort(abs / 1_000_000)} میلیون`
    }
    if (abs >= 1_000) {
        return `\u200F${sign}${formatShort(abs / 1_000)} هزار`
    }

    return `${sign}${abs.toLocaleString('en-US', {
        maximumFractionDigits: Number.isInteger(abs) ? 0 : 2,
    })}`
}

export const formatPersianDate = (dateStr: string, withTime: boolean = false): string => {
    if (!dateStr) return '-'

    const dateOnlyMatch = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    const parsedDate = dateOnlyMatch
        ? new Date(`${dateStr}T00:00:00`)
        : new Date(dateStr)

    if (Number.isNaN(parsedDate.getTime())) {
        return dateStr
    }

    if (withTime) {
        return parsedDate.toLocaleString('fa-IR', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    return parsedDate.toLocaleDateString('fa-IR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    })
}