import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { ProductPerformanceItem } from '@/types/analytics'
import { formatCompactCurrency, formatCurrency, toNumber } from '@/utils/format'

interface TopProductsChartProps {
    data: ProductPerformanceItem[]
    isLoading?: boolean
}

interface FormattedProductItem {
    product_id: number
    product_name: string
    quantity_sold: number
    revenue: number
    revenue_share: number
}

interface ProductTooltipProps {
    active?: boolean
    payload?: ReadonlyArray<{ payload?: FormattedProductItem }>
}

const ProductTooltip = ({ active, payload }: ProductTooltipProps) => {
    const item = payload?.[0]?.payload
    if (!active || !item) return null

    return (
        <div
            dir="rtl"
            className="rounded-lg border bg-white p-3 text-right text-xs shadow-md space-y-1"
        >
            <p className="font-bold text-slate-900">{item.product_name}</p>
            <p className="text-slate-700">
                درآمد:{' '}
                <span className="font-semibold text-violet-700 tabular-nums">
                    {formatCurrency(item.revenue)}
                </span>
            </p>
            <p className="text-slate-600">
                تعداد فروش:{' '}
                <span className="font-semibold">
                    {item.quantity_sold.toLocaleString('en-US')} عدد
                </span>
            </p>
            <p className="text-slate-600">
                سهم از فروش:{' '}
                <span className="font-semibold">
                    {item.revenue_share.toLocaleString('en-US', { maximumFractionDigits: 2 })}%
                </span>
            </p>
        </div>
    )
}

export const TopProductsChart = ({ data, isLoading = false }: TopProductsChartProps) => {
    const chartData: FormattedProductItem[] = data.map((item) => ({
        product_id: item.product_id,
        product_name: item.product_name,
        quantity_sold: item.quantity_sold,
        revenue: toNumber(item.revenue),
        revenue_share: toNumber(item.revenue_share),
    }))

    return (
        <Card className="shadow-sm">
            <CardHeader>
                <CardTitle className="text-lg font-bold">محصولات پرفروش</CardTitle>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <Skeleton className="h-[300px] w-full rounded-lg" />
                ) : chartData.length === 0 ? (
                    <div className="flex h-[300px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                        داده‌ای برای محصولات پرفروش در این بازه ثبت نشده است.
                    </div>
                ) : (
                    <div className="h-[300px] w-full" dir="ltr">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={chartData}
                                layout="vertical"
                                margin={{ top: 10, right: 20, left: 20, bottom: 0 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                                <XAxis
                                    type="number"
                                    axisLine={false}
                                    tickLine={false}
                                    minTickGap={24}
                                    tick={{ fontSize: 11, fill: '#64748b' }}
                                    tickFormatter={(val) => formatCompactCurrency(val)}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="product_name"
                                    axisLine={false}
                                    tickLine={false}
                                    width={95}
                                    tick={{ fontSize: 12, fill: '#334155', fontWeight: 500 }}
                                />
                                <Tooltip cursor={{ fill: '#f1f5f9' }} content={<ProductTooltip />} />
                                <Bar
                                    dataKey="revenue"
                                    name="درآمد"
                                    fill="#8b5cf6"
                                    radius={[0, 4, 4, 0]}
                                    barSize={24}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}