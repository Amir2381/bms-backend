import { useMemo, useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import {
    AlertOctagon,
    AlertTriangle,
    Building2,
    CheckCircle2,
    Clock,
    PackageX,
} from 'lucide-react'
import { useInventoryAlerts } from '@/hooks/useAnalytics'
import { useBranches } from '@/hooks/useBranches'
import { useAuthStore } from '@/store/authStore'
import type { InventoryAlertItem } from '@/types/analytics'
import { toNumber } from '@/utils/format'
import { DataTable } from '@/components/DataTable'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'

interface InventoryRunRateTabProps {
    isActive: boolean
}

type AlertSeverity = 'critical' | 'warning' | 'notice'

const THRESHOLD_OPTIONS = [3, 7, 14, 30] as const
const LOOKBACK_OPTIONS = [7, 14, 30, 60] as const

const columnHelper = createColumnHelper<InventoryAlertItem>()

const getInventorySeverity = (item: InventoryAlertItem): AlertSeverity => {
    if (item.current_stock <= 0) {
        return 'critical'
    }
    if (item.days_remaining === null) {
        return 'notice'
    }
    const remaining = toNumber(item.days_remaining)
    if (remaining < 3) {
        return 'critical'
    }
    if (remaining < 7) {
        return 'warning'
    }
    return 'notice'
}

export const InventoryRunRateTab = ({ isActive }: InventoryRunRateTabProps) => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    const [daysThreshold, setDaysThreshold] = useState<number>(7)
    const [lookbackDays, setLookbackDays] = useState<number>(30)
    const [selectedBranchId, setSelectedBranchId] = useState<string>('all')

    const { data: branches = [], isLoading: isBranchesLoading } = useBranches()

    const queryParams = useMemo(
        () => ({
            days_threshold: daysThreshold,
            lookback_days: lookbackDays,
            branch_id:
                isAdmin && selectedBranchId !== 'all'
                    ? Number(selectedBranchId)
                    : undefined,
        }),
        [daysThreshold, lookbackDays, isAdmin, selectedBranchId]
    )

    const { data, isLoading, isError, isFetching } = useInventoryAlerts(
        queryParams,
        { enabled: isActive }
    )

    const alerts = useMemo(() => data?.alerts ?? [], [data])

    const summary = useMemo(() => {
        let critical = 0
        let warning = 0
        let outOfStock = 0

        for (const item of alerts) {
            if (item.current_stock <= 0) {
                outOfStock += 1
            }
            const severity = getInventorySeverity(item)
            if (severity === 'critical') {
                critical += 1
            } else if (severity === 'warning') {
                warning += 1
            }
        }

        return {
            total: alerts.length,
            critical,
            warning,
            outOfStock,
        }
    }, [alerts])

    const columns = useMemo(
        () => [
            columnHelper.accessor('product_name', {
                header: 'نام محصول',
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900">
                            {row.original.product_name}
                        </span>
                        <span
                            dir="ltr"
                            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-500"
                        >
                            #{row.original.product_id}
                        </span>
                    </div>
                ),
            }),
            columnHelper.accessor('current_stock', {
                header: 'موجودی فعلی',
                cell: (info) => {
                    const stock = info.getValue()
                    return (
                        <span
                            className={
                                stock <= 0
                                    ? 'font-bold text-red-600 tabular-nums'
                                    : 'font-semibold text-slate-800 tabular-nums'
                            }
                        >
                            {stock.toLocaleString('en-US')} عدد
                        </span>
                    )
                },
            }),
            columnHelper.accessor('daily_run_rate', {
                header: 'نرخ فروش روزانه (Run-Rate)',
                cell: (info) => {
                    const rate = toNumber(info.getValue())
                    return (
                        <span className="text-slate-700 tabular-nums">
                            {rate.toLocaleString('en-US', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}{' '}
                            عدد / روز
                        </span>
                    )
                },
            }),
            columnHelper.accessor('days_remaining', {
                header: 'روزهای باقی‌مانده تا اتمام',
                cell: ({ row }) => {
                    const item = row.original
                    const severity = getInventorySeverity(item)

                    if (item.current_stock <= 0) {
                        return (
                            <span className="font-bold text-red-600">
                                ۰ روز (ناموجود)
                            </span>
                        )
                    }

                    if (item.days_remaining === null) {
                        return (
                            <span className="text-xs text-muted-foreground">
                                بدون فروش اخیر
                            </span>
                        )
                    }

                    const days = toNumber(item.days_remaining)
                    const colorClass =
                        severity === 'critical'
                            ? 'font-bold text-red-600'
                            : severity === 'warning'
                                ? 'font-bold text-amber-600'
                                : 'font-semibold text-slate-800'

                    return (
                        <span className={`${colorClass} tabular-nums`}>
                            {days.toLocaleString('en-US', {
                                maximumFractionDigits: 1,
                            })}{' '}
                            روز
                        </span>
                    )
                },
            }),
            columnHelper.display({
                id: 'status',
                header: 'وضعیت',
                cell: ({ row }) => {
                    const item = row.original
                    const severity = getInventorySeverity(item)

                    if (item.current_stock <= 0) {
                        return (
                            <Badge className="gap-1 bg-red-600 text-white hover:bg-red-600">
                                <PackageX className="h-3 w-3" />
                                اتمام موجودی
                            </Badge>
                        )
                    }

                    if (severity === 'critical') {
                        return (
                            <Badge className="gap-1 bg-red-600 text-white hover:bg-red-600">
                                <AlertOctagon className="h-3 w-3" />
                                بحرانی (زیر ۳ روز)
                            </Badge>
                        )
                    }

                    if (severity === 'warning') {
                        return (
                            <Badge className="gap-1 bg-amber-500 text-white hover:bg-amber-500">
                                <AlertTriangle className="h-3 w-3" />
                                هشدار (زیر ۷ روز)
                            </Badge>
                        )
                    }

                    return (
                        <Badge
                            variant="outline"
                            className="gap-1 border-blue-200 bg-blue-50 text-blue-700"
                        >
                            <Clock className="h-3 w-3" />
                            نیازمند برنامه‌ریزی سفارش
                        </Badge>
                    )
                },
            }),
        ],
        []
    )

    const table = useReactTable({
        data: alerts,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="space-y-6">
            <Card className="shadow-sm">
                <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 ml-1">
                            <Clock className="h-3.5 w-3.5 text-primary" />
                            آستانه هشدار اتمام موجودی:
                        </span>
                        {THRESHOLD_OPTIONS.map((threshold) => (
                            <Button
                                key={threshold}
                                type="button"
                                size="sm"
                                variant={
                                    daysThreshold === threshold ? 'default' : 'outline'
                                }
                                onClick={() => setDaysThreshold(threshold)}
                            >
                                زیر {threshold} روز
                            </Button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-slate-600">
                                بازه محاسبه نرخ فروش:
                            </span>
                            <Select
                                dir="rtl"
                                value={String(lookbackDays)}
                                onValueChange={(value) => setLookbackDays(Number(value))}
                            >
                                <SelectTrigger className="w-[140px] bg-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {LOOKBACK_OPTIONS.map((days) => (
                                        <SelectItem key={days} value={String(days)}>
                                            {days} روز اخیر
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {isAdmin && (
                            <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                                <Select
                                    dir="rtl"
                                    disabled={isBranchesLoading}
                                    value={selectedBranchId}
                                    onValueChange={setSelectedBranchId}
                                >
                                    <SelectTrigger className="w-[180px] bg-white">
                                        <SelectValue placeholder="انتخاب شعبه" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">همه شعب</SelectItem>
                                        {branches.map((branch) => (
                                            <SelectItem
                                                key={branch.id}
                                                value={String(branch.id)}
                                            >
                                                {branch.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {isLoading ? (
                <div className="grid gap-4 sm:grid-cols-3">
                    {[...Array(3)].map((_, index) => (
                        <Card key={index}>
                            <CardHeader className="pb-2">
                                <Skeleton className="h-4 w-1/2" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-8 w-16" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : !isError ? (
                <div
                    className={`grid gap-4 sm:grid-cols-3 transition-opacity ${isFetching ? 'opacity-75' : 'opacity-100'
                        }`}
                >
                    <Card className="shadow-sm border-red-200/80 bg-red-50/40">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-red-900">
                                وضعیت بحرانی (۰ یا زیر ۳ روز)
                            </CardTitle>
                            <AlertOctagon className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600 tabular-nums">
                                {summary.critical.toLocaleString('en-US')}
                            </div>
                            <p className="text-xs text-red-700/80 mt-1">
                                شامل {summary.outOfStock.toLocaleString('en-US')} کالای کاملاً ناموجود
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm border-amber-200/80 bg-amber-50/40">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium text-amber-900">
                                وضعیت هشدار (۳ تا ۷ روز)
                            </CardTitle>
                            <AlertTriangle className="h-4 w-4 text-amber-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-amber-600 tabular-nums">
                                {summary.warning.toLocaleString('en-US')}
                            </div>
                            <p className="text-xs text-amber-700/80 mt-1">
                                نیازمند ثبت سفارش شارژ مجدد
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                کل کالاهای مشمول آستانه
                            </CardTitle>
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-slate-900 tabular-nums">
                                {summary.total.toLocaleString('en-US')}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                بر اساس میانگین فروش {lookbackDays} روز اخیر
                            </p>
                        </CardContent>
                    </Card>
                </div>
            ) : null}

            <div className={isFetching && !isLoading ? 'opacity-75 transition-opacity' : ''}>
                <DataTable
                    table={table}
                    columnsCount={columns.length}
                    isLoading={isLoading}
                    isError={isError}
                    errorMessage="خطا در دریافت پیش‌بینی اتمام موجودی انبار."
                    emptyMessage={`در آستانه ${daysThreshold} روزه، هیچ محصولی در معرض اتمام موجودی نیست.`}
                />
            </div>
        </div>
    )
}