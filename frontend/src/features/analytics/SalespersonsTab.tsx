import { useMemo } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import { Trophy } from 'lucide-react'
import { useSalespersonPerformance } from '@/hooks/useAnalytics'
import type { SalespersonPerformanceItem } from '@/types/analytics'
import { formatCurrency, toNumber } from '@/utils/format'
import { DataTable } from '@/components/DataTable'
import { Badge } from '@/components/ui/badge'

interface SalespersonsTabProps {
    isActive: boolean
}

const columnHelper = createColumnHelper<SalespersonPerformanceItem>()

const getRankBadgeClass = (rank: number): string => {
    if (rank === 1) return 'bg-amber-500 text-white hover:bg-amber-500'
    if (rank === 2) return 'bg-slate-400 text-white hover:bg-slate-400'
    if (rank === 3) return 'bg-orange-600 text-white hover:bg-orange-600'
    return 'bg-slate-100 text-slate-700 hover:bg-slate-100'
}

export const SalespersonsTab = ({ isActive }: SalespersonsTabProps) => {
    const { data, isLoading, isError } = useSalespersonPerformance(
        { limit: 50 },
        { enabled: isActive }
    )

    const salespersons = useMemo(() => data?.salespersons ?? [], [data])

    const columns = useMemo(
        () => [
            columnHelper.display({
                id: 'rank',
                header: 'رتبه',
                cell: ({ row }) => {
                    const rank = row.index + 1
                    return (
                        <Badge className={`gap-1 ${getRankBadgeClass(rank)}`}>
                            {rank <= 3 && <Trophy className="h-3 w-3" />}
                            <span>#{rank}</span>
                        </Badge>
                    )
                },
            }),
            columnHelper.accessor('user_name', {
                header: 'نام فروشنده',
                cell: (info) => (
                    <span className="font-semibold text-slate-900">{info.getValue()}</span>
                ),
            }),
            columnHelper.accessor('transaction_count', {
                header: 'تعداد فاکتور',
                cell: (info) => info.getValue().toLocaleString('en-US'),
            }),
            columnHelper.accessor('quantity_sold', {
                header: 'تعداد کالای فروخته‌شده',
                cell: (info) => `${info.getValue().toLocaleString('en-US')} عدد`,
            }),
            columnHelper.accessor('revenue', {
                header: 'مجموع فروش (ریال)',
                cell: (info) => (
                    <span className="inline-block font-semibold text-emerald-700 tabular-nums">
                        {formatCurrency(info.getValue())}
                    </span>
                ),
            }),
            columnHelper.display({
                id: 'avg_order_value',
                header: 'میانگین هر فاکتور',
                cell: ({ row }) => {
                    const count = row.original.transaction_count
                    const average =
                        count > 0 ? toNumber(row.original.revenue) / count : 0
                    return (
                        <span className="inline-block text-slate-700 tabular-nums">
                            {formatCurrency(average)}
                        </span>
                    )
                },
            }),
        ],
        []
    )

    const table = useReactTable({
        data: salespersons,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-800">
                    جدول رتبه‌بندی عملکرد فروشندگان
                </h3>
                {!isLoading && !isError && (
                    <span className="text-sm text-muted-foreground">
                        {salespersons.length} فروشنده
                    </span>
                )}
            </div>

            <DataTable
                table={table}
                columnsCount={columns.length}
                isLoading={isLoading}
                isError={isError}
                errorMessage="خطا در دریافت آمار عملکرد فروشندگان."
                emptyMessage="اطلاعات فروشی برای فروشندگان ثبت نشده است."
            />
        </div>
    )
}