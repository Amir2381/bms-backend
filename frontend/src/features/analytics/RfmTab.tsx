import { useMemo, useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import { FilterX } from 'lucide-react'
import { useRfmSegmentation } from '@/hooks/useAnalytics'
import type { RFMCustomerItem, RFMSegment } from '@/types/analytics'
import { formatCurrency } from '@/utils/format'
import { DataTable } from '@/components/DataTable'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/utils'

interface RfmTabProps {
    isActive: boolean
}

interface SegmentMeta {
    key: RFMSegment
    label: string
    description: string
    badgeClass: string
    activeRingClass: string
}

const SEGMENTS: SegmentMeta[] = [
    {
        key: 'VIP',
        label: 'مشتریان ویژه',
        description: 'خرید اخیر، تکرار بالا و ارزش مالی بالا',
        badgeClass: 'bg-violet-600 text-white hover:bg-violet-600',
        activeRingClass: 'border-violet-500 ring-2 ring-violet-200 bg-violet-50/40',
    },
    {
        key: 'Loyal',
        label: 'مشتریان وفادار',
        description: 'خرید منظم در ۶۰ روز اخیر',
        badgeClass: 'bg-emerald-600 text-white hover:bg-emerald-600',
        activeRingClass: 'border-emerald-500 ring-2 ring-emerald-200 bg-emerald-50/40',
    },
    {
        key: 'Regular',
        label: 'مشتریان عادی',
        description: 'الگوی خرید متعادل و فعال',
        badgeClass: 'bg-blue-600 text-white hover:bg-blue-600',
        activeRingClass: 'border-blue-500 ring-2 ring-blue-200 bg-blue-50/40',
    },
    {
        key: 'Needs Attention',
        label: 'نیازمند توجه',
        description: 'بیش از ۶۰ روز بدون خرید جدید',
        badgeClass: 'bg-amber-500 text-white hover:bg-amber-500',
        activeRingClass: 'border-amber-500 ring-2 ring-amber-200 bg-amber-50/40',
    },
    {
        key: 'At Risk',
        label: 'در معرض ریزش',
        description: 'بیش از ۹۰ روز عدم خرید و تکرار پایین',
        badgeClass: 'bg-red-600 text-white hover:bg-red-600',
        activeRingClass: 'border-red-500 ring-2 ring-red-200 bg-red-50/40',
    },
]

const SEGMENT_MAP = new Map<string, SegmentMeta>(
    SEGMENTS.map((segment) => [segment.key, segment])
)

const columnHelper = createColumnHelper<RFMCustomerItem>()

export const RfmTab = ({ isActive }: RfmTabProps) => {
    const [selectedSegment, setSelectedSegment] = useState<string>('ALL')

    const { data, isLoading, isError } = useRfmSegmentation(
        { limit: 100 },
        { enabled: isActive }
    )

    const customers = useMemo(() => data?.customers ?? [], [data])

    const segmentCounts = useMemo(() => {
        const counts: Record<string, number> = {}
        for (const segment of SEGMENTS) {
            counts[segment.key] = 0
        }
        for (const customer of customers) {
            counts[customer.segment] = (counts[customer.segment] ?? 0) + 1
        }
        return counts
    }, [customers])

    const filteredCustomers = useMemo(() => {
        if (selectedSegment === 'ALL') return customers
        return customers.filter((customer) => customer.segment === selectedSegment)
    }, [customers, selectedSegment])

    const handleToggleSegment = (segmentKey: string) => {
        setSelectedSegment((prev) => (prev === segmentKey ? 'ALL' : segmentKey))
    }

    const columns = useMemo(
        () => [
            columnHelper.accessor('customer_name', {
                header: 'نام مشتری',
                cell: (info) => <span className="font-medium text-slate-900">{info.getValue()}</span>,
            }),
            columnHelper.accessor('customer_phone', {
                header: 'شماره تماس',
                cell: (info) => (
                    <span dir="ltr" className="inline-block font-mono text-slate-700">
                        {info.getValue()}
                    </span>
                ),
            }),
            columnHelper.accessor('recency_days', {
                header: 'آخرین خرید (Recency)',
                cell: (info) => (
                    <span className="text-slate-700">
                        {info.getValue().toLocaleString('en-US')} روز پیش
                    </span>
                ),
            }),
            columnHelper.accessor('frequency', {
                header: 'تعداد خرید (Frequency)',
                cell: (info) => (
                    <span className="font-medium text-slate-800">
                        {info.getValue().toLocaleString('en-US')} بار
                    </span>
                ),
            }),
            columnHelper.accessor('monetary', {
                header: 'ارزش خرید (Monetary)',
                cell: (info) => (
                    <span dir="ltr" className="inline-block font-semibold text-emerald-700">
                        {formatCurrency(info.getValue())}
                    </span>
                ),
            }),
            columnHelper.accessor('segment', {
                header: 'سگمنت',
                cell: (info) => {
                    const value = info.getValue()
                    const meta = SEGMENT_MAP.get(value)
                    return (
                        <Badge className={meta?.badgeClass ?? 'bg-slate-600 text-white'}>
                            {meta ? `${meta.label} (${value})` : value}
                        </Badge>
                    )
                },
            }),
        ],
        []
    )

    const table = useReactTable({
        data: filteredCustomers,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    const activeSegmentMeta =
        selectedSegment !== 'ALL' ? SEGMENT_MAP.get(selectedSegment) : undefined

    return (
        <div className="space-y-6">
            {isLoading ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {[...Array(5)].map((_, i) => (
                        <Card key={i}>
                            <CardContent className="p-4 space-y-2">
                                <Skeleton className="h-5 w-20" />
                                <Skeleton className="h-8 w-12" />
                                <Skeleton className="h-3 w-full" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {SEGMENTS.map((segment) => {
                        const isSelected = selectedSegment === segment.key
                        const count = segmentCounts[segment.key] ?? 0

                        return (
                            <button
                                key={segment.key}
                                type="button"
                                onClick={() => handleToggleSegment(segment.key)}
                                className={cn(
                                    'rounded-lg border bg-white p-4 text-right shadow-sm transition-all hover:border-slate-300 hover:shadow',
                                    isSelected && segment.activeRingClass
                                )}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <Badge className={segment.badgeClass}>{segment.key}</Badge>
                                    <span className="text-2xl font-bold text-slate-900">
                                        {count.toLocaleString('en-US')}
                                    </span>
                                </div>
                                <p className="mt-2 text-sm font-semibold text-slate-800">
                                    {segment.label}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    {segment.description}
                                </p>
                            </button>
                        )
                    })}
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-muted-foreground">
                    {selectedSegment === 'ALL'
                        ? `نمایش تمام مشتریان بخش‌بندی‌شده (${customers.length} مشتری)`
                        : `فیلتر فعال: ${activeSegmentMeta?.label ?? selectedSegment} (${filteredCustomers.length} از ${customers.length} مشتری)`}
                </p>
                {selectedSegment !== 'ALL' && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedSegment('ALL')}
                    >
                        <FilterX className="h-4 w-4" />
                        حذف فیلتر سگمنت
                    </Button>
                )}
            </div>

            <DataTable
                table={table}
                columnsCount={columns.length}
                isLoading={isLoading}
                isError={isError}
                errorMessage="خطا در دریافت داده‌های بخش‌بندی مشتریان (RFM)."
                emptyMessage={
                    selectedSegment !== 'ALL'
                        ? 'هیچ مشتری در این سگمنت قرار ندارد.'
                        : 'داده‌ای برای تحلیل RFM مشتریان یافت نشد.'
                }
            />
        </div>
    )
}