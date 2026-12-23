import { useMemo } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts'
import { TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { useBranchComparison } from '@/hooks/useAnalytics'
import type { BranchComparisonItem, DecimalValue } from '@/types/analytics'
import { formatCurrency, toNumber } from '@/utils/format'
import { DataTable } from '@/components/DataTable'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

interface BranchComparisonTabProps {
    isActive: boolean
}

interface BranchChartPoint {
    branchName: string
    currentRevenue: number
    previousRevenue: number
    revenueGrowth: number
}

interface BranchTooltipProps {
    active?: boolean
    payload?: ReadonlyArray<{ payload?: BranchChartPoint }>
}

const columnHelper = createColumnHelper<BranchComparisonItem>()

const GrowthIndicator = ({ value }: { value: DecimalValue }) => {
    const numeric = toNumber(value)
    const formatted = `${numeric > 0 ? '+' : ''}${numeric.toLocaleString('en-US', {
        maximumFractionDigits: 2,
    })}%`

    if (numeric > 0) {
        return (
            <span
                dir="ltr"
                className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700"
            >
                <TrendingUp className="h-3.5 w-3.5" />
                {formatted}
            </span>
        )
    }

    if (numeric < 0) {
        return (
            <span
                dir="ltr"
                className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600"
            >
                <TrendingDown className="h-3.5 w-3.5" />
                {formatted}
            </span>
        )
    }

    return (
        <span
            dir="ltr"
            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
        >
            <Minus className="h-3.5 w-3.5" />
            {formatted}
        </span>
    )
}

const BranchTooltip = ({ active, payload }: BranchTooltipProps) => {
    const item = payload?.[0]?.payload
    if (!active || !item) return null

    return (
        <div
            dir="rtl"
            className="rounded-lg border bg-white p-3 text-right text-xs shadow-md space-y-1.5"
        >
            <p className="font-bold text-slate-900">{item.branchName}</p>
            <p className="text-slate-700">
                ماه جاری:{' '}
                <span className="font-semibold text-violet-700" dir="ltr">
                    {formatCurrency(item.currentRevenue)}
                </span>
            </p>
            <p className="text-slate-600">
                ماه قبل:{' '}
                <span className="font-semibold text-slate-800" dir="ltr">
                    {formatCurrency(item.previousRevenue)}
                </span>
            </p>
            <div className="pt-0.5">
                <GrowthIndicator value={item.revenueGrowth} />
            </div>
        </div>
    )
}

export const BranchComparisonTab = ({ isActive }: BranchComparisonTabProps) => {
    const { data, isLoading, isError } = useBranchComparison({ enabled: isActive })

    const comparisons = useMemo(() => data?.comparisons ?? [], [data])

    const chartData = useMemo<BranchChartPoint[]>(
        () =>
            comparisons.map((item) => ({
                branchName: item.branch_name,
                currentRevenue: toNumber(item.current_month_revenue),
                previousRevenue: toNumber(item.previous_month_revenue),
                revenueGrowth: toNumber(item.revenue_growth_percent),
            })),
        [comparisons]
    )

    const columns = useMemo(
        () => [
            columnHelper.accessor('branch_name', {
                header: 'شعبه',
                cell: (info) => (
                    <span className="font-semibold text-slate-900">{info.getValue()}</span>
                ),
            }),
            columnHelper.accessor('current_month_revenue', {
                header: 'درآمد ماه جاری',
                cell: (info) => (
                    <span dir="ltr" className="inline-block font-semibold text-slate-900">
                        {formatCurrency(info.getValue())}
                    </span>
                ),
            }),
            columnHelper.accessor('previous_month_revenue', {
                header: 'درآمد ماه قبل',
                cell: (info) => (
                    <span dir="ltr" className="inline-block text-slate-600">
                        {formatCurrency(info.getValue())}
                    </span>
                ),
            }),
            columnHelper.accessor('revenue_growth_percent', {
                header: 'رشد درآمد',
                cell: (info) => <GrowthIndicator value={info.getValue()} />,
            }),
            columnHelper.accessor('current_month_profit', {
                header: 'سود ماه جاری',
                cell: (info) => (
                    <span dir="ltr" className="inline-block font-medium text-emerald-700">
                        {formatCurrency(info.getValue())}
                    </span>
                ),
            }),
            columnHelper.accessor('profit_growth_percent', {
                header: 'رشد سود',
                cell: (info) => <GrowthIndicator value={info.getValue()} />,
            }),
            columnHelper.display({
                id: 'transactions',
                header: 'تراکنش (جاری / قبل)',
                cell: ({ row }) => (
                    <span className="text-slate-700">
                        {row.original.current_month_transactions.toLocaleString('en-US')} /{' '}
                        <span className="text-muted-foreground">
                            {row.original.previous_month_transactions.toLocaleString('en-US')}
                        </span>
                    </span>
                ),
            }),
            columnHelper.accessor('transaction_growth_percent', {
                header: 'رشد تراکنش',
                cell: (info) => <GrowthIndicator value={info.getValue()} />,
            }),
        ],
        []
    )

    const table = useReactTable({
        data: comparisons,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="space-y-6">
            <Card className="shadow-sm">
                <CardHeader>
                    <CardTitle className="text-lg font-bold">
                        مقایسه درآمد شعب (ماه جاری در برابر ماه قبل)
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <Skeleton className="h-[320px] w-full rounded-lg" />
                    ) : isError ? (
                        <div className="flex h-[320px] items-center justify-center rounded-lg border border-red-200 bg-red-50 text-sm text-red-600">
                            خطا در دریافت اطلاعات مقایسه شعب.
                        </div>
                    ) : chartData.length === 0 ? (
                        <div className="flex h-[260px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                            داده‌ای برای مقایسه عملکرد شعب یافت نشد.
                        </div>
                    ) : (
                        <div className="h-[320px] w-full" dir="ltr">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={chartData}
                                    margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="#e2e8f0"
                                    />
                                    <XAxis
                                        dataKey="branchName"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 12, fill: '#334155', fontWeight: 500 }}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 12, fill: '#64748b' }}
                                        tickFormatter={(val) =>
                                            `$${toNumber(val).toLocaleString('en-US')}`
                                        }
                                    />
                                    <Tooltip
                                        cursor={{ fill: '#f8fafc' }}
                                        content={<BranchTooltip />}
                                    />
                                    <Legend />
                                    <Bar
                                        dataKey="currentRevenue"
                                        name="درآمد ماه جاری"
                                        fill="#8b5cf6"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={44}
                                    />
                                    <Bar
                                        dataKey="previousRevenue"
                                        name="درآمد ماه قبل"
                                        fill="#cbd5e1"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={44}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </CardContent>
            </Card>

            <div className="space-y-3">
                <h3 className="text-base font-bold text-slate-800">
                    جدول تفصیلی رشد شعب
                </h3>
                <DataTable
                    table={table}
                    columnsCount={columns.length}
                    isLoading={isLoading}
                    isError={isError}
                    errorMessage="خطا در دریافت جدول مقایسه شعب."
                    emptyMessage="شعبه‌ای برای مقایسه وجود ندارد."
                />
            </div>
        </div>
    )
}