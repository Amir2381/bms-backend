export const toNumber = (value: number | string | null | undefined): number => {
    if (value === null || value === undefined || value === '') {
        return 0
    }
    const parsed = typeof value === 'number' ? value : Number(value)
    return Number.isFinite(parsed) ? parsed : 0
}

export const formatCurrency = (value: number | string | null | undefined): string => {
    const numericValue = toNumber(value)
    return `${numericValue.toLocaleString('en-US', {
        maximumFractionDigits: 2,
    })} $`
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