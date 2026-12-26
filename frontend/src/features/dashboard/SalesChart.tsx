import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { SalesTrendItem, TrendPeriod } from '@/types/analytics'
import {
    formatCompactCurrency,
    formatCurrency,
    formatPersianDate,
    toNumber,
} from '@/utils/format'

interface SalesChartProps {
    data: SalesTrendItem[]
    period: TrendPeriod
    onPeriodChange: (period: TrendPeriod) => void
    isLoading?: boolean
    isError?: boolean
}

interface FormattedTrendPoint {
    date: string
    displayDate: string
    revenue: number
    transaction_count: number
}

interface TrendTooltipProps {
    active?: boolean
    payload?: ReadonlyArray<{ payload?: FormattedTrendPoint }>
}

const PERIOD_OPTIONS: Array<{ value: TrendPeriod; label: string }> = [
    { value: 'daily', label: 'روزانه' },
    { value: 'weekly', label: 'هفتگی' },
    { value: 'monthly', label: 'ماهانه' },
    { value: 'yearly', label: 'سالانه' },
]

const formatTrendAxisDate = (dateStr: string, period: TrendPeriod): string => {
    const parsed = new Date(/^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? `${dateStr}T00:00:00` : dateStr)
    if (Number.isNaN(parsed.getTime())) {
        return dateStr
    }

    if (period === 'yearly') {
        return parsed.toLocaleDateString('fa-IR', { year: 'numeric' })
    }

    if (period === 'monthly') {
        return parsed.toLocaleDateString('fa-IR', { year: 'numeric', month: 'short' })
    }

    return formatPersianDate(dateStr)
}

const TrendTooltip = ({ active, payload }: TrendTooltipProps) => {
    const point = payload?.[0]?.payload
    if (!active || !point) return null

    return (
        <div
            dir="rtl"
            className="rounded-lg border bg-white p-3 text-right text-xs shadow-md space-y-1"
        >
            <p className="font-bold text-slate-900">{point.displayDate}</p>
            <p className="text-slate-700">
                درآمد:{' '}
                <span className="font-semibold text-violet-700 tabular-nums">
                    {formatCurrency(point.revenue)}
                </span>
            </p>
            <p className="text-slate-600">
                تعداد تراکنش:{' '}
                <span className="font-semibold">
                    {point.transaction_count.toLocaleString('en-US')}
                </span>
            </p>
        </div>
    )
}

export const SalesChart = ({
    data,
    period,
    onPeriodChange,
    isLoading = false,
    isError = false,
}: SalesChartProps) => {
    const formattedData: FormattedTrendPoint[] = data.map((item) => ({
        date: item.date,
        revenue: toNumber(item.revenue),
        transaction_count: item.transaction_count,
        displayDate: formatTrendAxisDate(item.date, period),
    }))

    return (
        <Card className="shadow-sm">
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-lg font-bold">روند فروش</CardTitle>
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                    {PERIOD_OPTIONS.map((option) => (
                        <Button
                            key={option.value}
                            type="button"
                            size="sm"
                            variant={period === option.value ? 'default' : 'ghost'}
                            className="h-7 px-2.5 text-xs"
                            onClick={() => onPeriodChange(option.value)}
                        >
                            {option.label}
                        </Button>
                    ))}
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <Skeleton className="h-[300px] w-full rounded-lg" />
                ) : isError ? (
                    <div className="flex h-[300px] items-center justify-center rounded-lg border border-red-200 bg-red-50 text-sm text-red-600">
                        خطا در دریافت روند فروش.
                    </div>
                ) : formattedData.length === 0 ? (
                    <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                        داده‌ای برای نمایش روند فروش در این بازه وجود ندارد.
                    </div>
                ) : (
                    <div className="h-[300px] w-full" dir="ltr">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={formattedData}
                                margin={{ top: 10, right: 16, left: 8, bottom: 0 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis
                                    dataKey="displayDate"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 11, fill: '#64748b' }}
                                    dy={10}
                                />
                                <YAxis
                                    width={82}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 11, fill: '#64748b' }}
                                    tickFormatter={(val) => formatCompactCurrency(val)}
                                />
                                <Tooltip content={<TrendTooltip />} />
                                <Line
                                    type="monotone"
                                    dataKey="revenue"
                                    name="درآمد"
                                    stroke="#8b5cf6"
                                    strokeWidth={3}
                                    dot={formattedData.length <= 15}
                                    activeDot={{ r: 6, strokeWidth: 0 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}