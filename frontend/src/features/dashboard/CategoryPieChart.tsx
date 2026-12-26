import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { CategoryPerformanceItem } from '@/types/analytics'
import { formatCurrency, toNumber } from '@/utils/format'

interface CategoryPieChartProps {
    data: CategoryPerformanceItem[]
    isLoading?: boolean
    isError?: boolean
}

interface ChartCategoryItem {
    name: string
    revenue: number
    revenueShare: number
    quantitySold: number
    color: string
}

interface CategoryTooltipProps {
    active?: boolean
    payload?: ReadonlyArray<{ payload?: ChartCategoryItem }>
}

const CHART_COLORS = [
    '#8b5cf6',
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#06b6d4',
    '#ec4899',
    '#6366f1',
    '#84cc16',
    '#f97316',
]

const normalizeCategoryName = (name: string): string => {
    if (!name || name.toLowerCase() === 'uncategorized') {
        return 'بدون دسته‌بندی'
    }
    return name
}

const CategoryTooltip = ({ active, payload }: CategoryTooltipProps) => {
    const item = payload?.[0]?.payload
    if (!active || !item) return null

    return (
        <div
            dir="rtl"
            className="rounded-lg border bg-white p-3 text-right text-xs shadow-md space-y-1"
        >
            <div className="flex items-center gap-2 font-bold text-slate-900">
                <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                />
                <span>{item.name}</span>
            </div>
            <p className="text-slate-700">
                درآمد:{' '}
                <span className="font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(item.revenue)}
                </span>
            </p>
            <p className="text-slate-600">
                سهم از کل:{' '}
                <span className="font-semibold">
                    {item.revenueShare.toLocaleString('en-US', { maximumFractionDigits: 2 })}%
                </span>
            </p>
            <p className="text-slate-600">
                تعداد فروش:{' '}
                <span className="font-semibold">
                    {item.quantitySold.toLocaleString('en-US')} عدد
                </span>
            </p>
        </div>
    )
}

export const CategoryPieChart = ({
    data,
    isLoading = false,
    isError = false,
}: CategoryPieChartProps) => {
    const chartData: ChartCategoryItem[] = data
        .map((item, index) => ({
            name: normalizeCategoryName(item.category_name),
            revenue: toNumber(item.revenue),
            revenueShare: toNumber(item.revenue_share),
            quantitySold: item.quantity_sold,
            color: CHART_COLORS[index % CHART_COLORS.length],
        }))
        .filter((item) => item.revenue > 0)

    return (
        <Card className="shadow-sm">
            <CardHeader>
                <CardTitle className="text-lg font-bold">سهم فروش به تفکیک دسته‌بندی</CardTitle>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <Skeleton className="h-[300px] w-full rounded-lg" />
                ) : isError ? (
                    <div className="flex h-[300px] items-center justify-center rounded-lg border border-red-200 bg-red-50 text-sm text-red-600">
                        خطا در دریافت آمار دسته‌بندی‌ها.
                    </div>
                ) : chartData.length === 0 ? (
                    <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                        داده‌ای برای عملکرد دسته‌بندی‌ها در این بازه وجود ندارد.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-2">
                        <div className="h-[260px] w-full" dir="ltr">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        dataKey="revenue"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={95}
                                        paddingAngle={2}
                                    >
                                        {chartData.map((entry) => (
                                            <Cell key={entry.name} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CategoryTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="max-h-[260px] overflow-y-auto space-y-2.5 pr-1">
                            {chartData.map((item) => (
                                <div
                                    key={item.name}
                                    className="flex items-center justify-between gap-2 rounded-md border bg-slate-50/70 px-3 py-2 text-xs"
                                >
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span
                                            className="h-3 w-3 rounded-full shrink-0"
                                            style={{ backgroundColor: item.color }}
                                        />
                                        <span className="truncate font-medium text-slate-800">
                                            {item.name}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="font-semibold text-slate-900 tabular-nums">
                                            {formatCurrency(item.revenue)}
                                        </span>
                                        <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 border">
                                            {item.revenueShare.toLocaleString('en-US', {
                                                maximumFractionDigits: 1,
                                            })}
                                            %
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}