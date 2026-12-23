import { useMemo, useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts'
import { CalendarDays, TrendingUp, DollarSign, Info } from 'lucide-react'
import { useSalesForecast } from '@/hooks/useAnalytics'
import type { SalesForecastItem } from '@/types/analytics'
import { formatCurrency, formatPersianDate, toNumber } from '@/utils/format'
import { DataTable } from '@/components/DataTable'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

interface ForecastTabProps {
    isActive: boolean
}

type ForecastHorizon = 7 | 14 | 30

interface FormattedForecastPoint {
    date: string
    displayDate: string
    expectedRevenue: number
}

interface ForecastTooltipProps {
    active?: boolean
    payload?: ReadonlyArray<{ payload?: FormattedForecastPoint }>
}

const HORIZON_OPTIONS: Array<{ value: ForecastHorizon; label: string }> = [
    { value: 7, label: '۷ روز آینده' },
    { value: 14, label: '۱۴ روز آینده' },
    { value: 30, label: '۳۰ روز آینده' },
]

const columnHelper = createColumnHelper<SalesForecastItem>()

const ForecastTooltip = ({ active, payload }: ForecastTooltipProps) => {
    const point = payload?.[0]?.payload
    if (!active || !point) return null

    return (
        <div
            dir="rtl"
            className="rounded-lg border bg-white p-3 text-right text-xs shadow-md space-y-1"
        >
            <p className="font-bold text-slate-900">{point.displayDate}</p>
            <p className="text-slate-700">
                درآمد پیش‌بینی‌شده:{' '}
                <span className="font-semibold text-emerald-700" dir="ltr">
                    {formatCurrency(point.expectedRevenue)}
                </span>
            </p>
        </div>
    )
}

export const ForecastTab = ({ isActive }: ForecastTabProps) => {
    const [days, setDays] = useState<ForecastHorizon>(7)

    const { data, isLoading, isError, isFetching } = useSalesForecast(
        { days },
        { enabled: isActive }
    )

    const forecasts = useMemo(() => data?.forecasts ?? [], [data])

    const chartData = useMemo<FormattedForecastPoint[]>(
        () =>
            forecasts.map((item) => ({
                date: item.date,
                displayDate: formatPersianDate(item.date),
                expectedRevenue: toNumber(item.expected_revenue),
            })),
        [forecasts]
    )

    const summary = useMemo(() => {
        if (chartData.length === 0) {
            return { total: 0, average: 0, peak: 0 }
        }
        const total = chartData.reduce((acc, item) => acc + item.expectedRevenue, 0)
        const peak = Math.max(...chartData.map((item) => item.expectedRevenue))
        return {
            total,
            average: total / chartData.length,
            peak,
        }
    }, [chartData])

    const columns = useMemo(
        () => [
            columnHelper.display({
                id: 'row_number',
                header: 'روز',
                cell: ({ row }) => (
                    <span className="font-medium text-slate-600">روز {row.index + 1}</span>
                ),
            }),
            columnHelper.accessor('date', {
                header: 'تاریخ شمسی',
                cell: (info) => (
                    <span className="font-medium text-slate-900">
                        {formatPersianDate(info.getValue())}
                    </span>
                ),
            }),
            columnHelper.accessor('date', {
                id: 'iso_date',
                header: 'تاریخ میلادی',
                cell: (info) => (
                    <span dir="ltr" className="inline-block font-mono text-xs text-slate-600">
                        {info.getValue()}
                    </span>
                ),
            }),
            columnHelper.accessor('expected_revenue', {
                header: 'درآمد مورد انتظار ($)',
                cell: (info) => (
                    <span dir="ltr" className="inline-block font-semibold text-emerald-700">
                        {formatCurrency(info.getValue())}
                    </span>
                ),
            }),
        ],
        []
    )

    const table = useReactTable({
        data: forecasts,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="space-y-6">
            <Card className="shadow-sm">
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                        <CalendarDays className="h-4 w-4 text-primary" />
                        <span>افق پیش‌بینی فروش:</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {HORIZON_OPTIONS.map((option) => (
                            <Button
                                key={option.value}
                                type="button"
                                size="sm"
                                variant={days === option.value ? 'default' : 'outline'}
                                onClick={() => setDays(option.value)}
                            >
                                {option.label}
                            </Button>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {isLoading ? (
                <div className="grid gap-4 sm:grid-cols-3">
                    {[...Array(3)].map((_, i) => (
                        <Card key={i}>
                            <CardHeader className="pb-2">
                                <Skeleton className="h-4 w-1/2" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-8 w-2/3" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : !isError && forecasts.length > 0 ? (
                <div
                    className={`grid gap-4 sm:grid-cols-3 transition-opacity ${isFetching ? 'opacity-75' : 'opacity-100'
                        }`}
                >
                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                مجموع درآمد پیش‌بینی‌شده ({days} روز)
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-emerald-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-emerald-700" dir="ltr">
                                {formatCurrency(summary.total)}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                میانگین درآمد روزانه مورد انتظار
                            </CardTitle>
                            <TrendingUp className="h-4 w-4 text-violet-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold" dir="ltr">
                                {formatCurrency(summary.average)}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                بیشترین فروش روزانه پیش‌بینی‌شده
                            </CardTitle>
                            <CalendarDays className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold" dir="ltr">
                                {formatCurrency(summary.peak)}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            ) : null}

            <Card className="shadow-sm">
                <CardHeader>
                    <CardTitle className="text-lg font-bold">
                        نمودار پیش‌بینی درآمد ({days} روز آینده)
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <Skeleton className="h-[320px] w-full rounded-lg" />
                    ) : isError ? (
                        <div className="flex h-[320px] items-center justify-center rounded-lg border border-red-200 bg-red-50 text-sm text-red-600">
                            خطا در دریافت اطلاعات پیش‌بینی فروش.
                        </div>
                    ) : chartData.length === 0 ? (
                        <div className="flex h-[260px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-slate-50/70 px-6 text-center">
                            <Info className="h-8 w-8 text-slate-400" />
                            <p className="text-sm font-semibold text-slate-700">
                                داده تاریخی کافی برای پیش‌بینی فروش وجود ندارد
                            </p>
                            <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                                مدل پیش‌بینی بر اساس فروش‌های ثبت‌شده در ۹۰ روز گذشته عمل می‌کند. پس از ثبت یا ورود داده‌های فروش بیشتر، پیش‌بینی به‌صورت خودکار نمایش داده می‌شود.
                            </p>
                        </div>
                    ) : (
                        <div className="h-[320px] w-full" dir="ltr">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                    data={chartData}
                                    margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="#e2e8f0"
                                    />
                                    <XAxis
                                        dataKey="displayDate"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 12, fill: '#64748b' }}
                                        dy={10}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 12, fill: '#64748b' }}
                                        tickFormatter={(val) =>
                                            `$${toNumber(val).toLocaleString('en-US')}`
                                        }
                                    />
                                    <Tooltip content={<ForecastTooltip />} />
                                    <Line
                                        type="monotone"
                                        dataKey="expectedRevenue"
                                        name="درآمد پیش‌بینی‌شده"
                                        stroke="#10b981"
                                        strokeWidth={3}
                                        strokeDasharray="6 4"
                                        dot={{ r: 3, fill: '#10b981' }}
                                        activeDot={{ r: 6, strokeWidth: 0 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </CardContent>
            </Card>

            {(isLoading || isError || forecasts.length > 0) && (
                <div className="space-y-3">
                    <h3 className="text-base font-bold text-slate-800">
                        جدول روزبه‌روز درآمد مورد انتظار
                    </h3>
                    <DataTable
                        table={table}
                        columnsCount={columns.length}
                        isLoading={isLoading}
                        isError={isError}
                        errorMessage="خطا در دریافت جدول پیش‌بینی فروش."
                        emptyMessage="داده‌ای برای نمایش وجود ندارد."
                    />
                </div>
            )}
        </div>
    )
}