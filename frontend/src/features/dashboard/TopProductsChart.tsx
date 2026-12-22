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
import type { ProductPerformanceItem } from '@/types/analytics'
import { formatCurrency, toNumber } from '@/utils/format'

interface TopProductsChartProps {
    data: ProductPerformanceItem[]
}

export const TopProductsChart = ({ data }: TopProductsChartProps) => {
    const chartData = data.map((item) => ({
        ...item,
        revenue: toNumber(item.revenue),
    }))

    return (
        <Card className="col-span-1 lg:col-span-2 shadow-sm">
            <CardHeader>
                <CardTitle className="text-lg font-bold">محصولات پرفروش</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[300px] w-full" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 10, left: 40, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                            <XAxis
                                type="number"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 12, fill: '#64748b' }}
                                tickFormatter={(val) => `$${toNumber(val).toLocaleString('en-US')}`}
                            />
                            <YAxis
                                type="category"
                                dataKey="product_name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 12, fill: '#334155', fontWeight: 500 }}
                            />
                            <Tooltip
                                cursor={{ fill: '#f1f5f9' }}
                                contentStyle={{
                                    borderRadius: '8px',
                                    border: 'none',
                                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                }}
                                formatter={(value) => [
                                    formatCurrency(Array.isArray(value) ? value[0] : value),
                                    'درآمد',
                                ]}
                            />
                            <Bar dataKey="revenue" name="درآمد" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={24} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}