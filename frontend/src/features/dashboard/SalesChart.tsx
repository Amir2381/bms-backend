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
import type { SalesTrendItem } from '@/types/analytics'
import { formatCurrency, formatPersianDate, toNumber } from '@/utils/format'

interface SalesChartProps {
    data: SalesTrendItem[]
}

export const SalesChart = ({ data }: SalesChartProps) => {
    const formattedData = data.map((item) => ({
        ...item,
        revenue: toNumber(item.revenue),
        displayDate: formatPersianDate(item.date),
    }))

    return (
        <Card className="col-span-1 lg:col-span-2 shadow-sm">
            <CardHeader>
                <CardTitle className="text-lg font-bold">روند فروش (۳۰ روز گذشته)</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[300px] w-full" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={formattedData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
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
                                tickFormatter={(val) => `$${toNumber(val).toLocaleString('en-US')}`}
                            />
                            <Tooltip
                                contentStyle={{
                                    borderRadius: '8px',
                                    border: 'none',
                                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                                }}
                                labelStyle={{ fontWeight: 'bold', color: '#0f172a', marginBottom: '4px' }}
                                formatter={(value) => [
                                    formatCurrency(Array.isArray(value) ? value[0] : value),
                                    'درآمد',
                                ]}
                            />
                            <Line
                                type="monotone"
                                dataKey="revenue"
                                name="درآمد"
                                stroke="#8b5cf6"
                                strokeWidth={3}
                                dot={false}
                                activeDot={{ r: 6, strokeWidth: 0 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}