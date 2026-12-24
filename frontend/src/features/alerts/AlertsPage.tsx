import { useCallback, useMemo, useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import {
    AlertOctagon,
    AlertTriangle,
    Bell,
    Check,
    CheckCheck,
    Info,
    RefreshCw,
} from 'lucide-react'
import { toast } from 'sonner'
import { useGetAlerts, useMarkAlertAsRead } from '@/hooks/useAlerts'
import { useBranches } from '@/hooks/useBranches'
import type { SystemAlertResponse, SystemAlertType } from '@/types/alert'
import { formatPersianDate } from '@/utils/format'
import { getApiErrorMessage } from '@/utils/error'
import { DataTable } from '@/components/DataTable'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

type StatusFilter = 'all' | 'unread'
type TypeFilter = 'ALL' | 'CRITICAL' | 'WARNING'

const columnHelper = createColumnHelper<SystemAlertResponse>()

const renderAlertTypeBadge = (type: SystemAlertType) => {
    switch (type.toUpperCase()) {
        case 'CRITICAL':
            return (
                <Badge className="gap-1 bg-red-600 text-white hover:bg-red-600">
                    <AlertOctagon className="h-3 w-3" />
                    بحرانی (CRITICAL)
                </Badge>
            )
        case 'WARNING':
            return (
                <Badge className="gap-1 bg-amber-500 text-white hover:bg-amber-500">
                    <AlertTriangle className="h-3 w-3" />
                    هشدار (WARNING)
                </Badge>
            )
        default:
            return (
                <Badge className="gap-1 bg-blue-600 text-white hover:bg-blue-600">
                    <Info className="h-3 w-3" />
                    {type}
                </Badge>
            )
    }
}

export const AlertsPage = () => {
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
    const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL')
    const [markingId, setMarkingId] = useState<number | null>(null)

    const unreadOnly = statusFilter === 'unread'
    const {
        data: alerts = [],
        isLoading,
        isError,
        isFetching,
        refetch,
    } = useGetAlerts(unreadOnly)

    const { data: branches = [] } = useBranches()
    const markAsRead = useMarkAlertAsRead()

    const branchNameMap = useMemo(
        () => new Map(branches.map((branch) => [branch.id, branch.name])),
        [branches]
    )

    const filteredAlerts = useMemo(() => {
        if (typeFilter === 'ALL') return alerts
        return alerts.filter(
            (alert) => alert.type.toUpperCase() === typeFilter
        )
    }, [alerts, typeFilter])

    const handleMarkAsRead = useCallback(
        async (alertId: number) => {
            setMarkingId(alertId)
            try {
                await markAsRead.mutateAsync(alertId)
                toast.success('هشدار به‌عنوان خوانده‌شده علامت‌گذاری شد')
            } catch (error) {
                toast.error(
                    getApiErrorMessage(error, 'خطا در به‌روزرسانی وضعیت هشدار')
                )
            } finally {
                setMarkingId(null)
            }
        },
        [markAsRead]
    )

    const columns = useMemo(
        () => [
            columnHelper.accessor('type', {
                header: 'نوع هشدار',
                cell: (info) => renderAlertTypeBadge(info.getValue()),
            }),
            columnHelper.accessor('message', {
                header: 'متن پیام',
                cell: ({ row }) => (
                    <span
                        className={
                            row.original.is_read
                                ? 'text-slate-500'
                                : 'font-medium text-slate-900'
                        }
                    >
                        {row.original.message}
                    </span>
                ),
            }),
            columnHelper.accessor('branch_id', {
                header: 'شعبه',
                cell: (info) => {
                    const branchId = info.getValue()
                    if (branchId === null) {
                        return (
                            <span className="text-xs text-muted-foreground">
                                سراسری (همه شعب)
                            </span>
                        )
                    }
                    const branchName = branchNameMap.get(branchId)
                    return (
                        <span className="text-sm text-slate-700">
                            {branchName
                                ? `${branchName} (#${branchId})`
                                : `شعبه #${branchId}`}
                        </span>
                    )
                },
            }),
            columnHelper.accessor('created_at', {
                header: 'تاریخ ثبت',
                cell: (info) => (
                    <span className="text-xs text-slate-600 whitespace-nowrap">
                        {formatPersianDate(info.getValue(), true)}
                    </span>
                ),
            }),
            columnHelper.accessor('is_read', {
                header: 'وضعیت',
                cell: (info) =>
                    info.getValue() ? (
                        <Badge variant="secondary" className="gap-1 text-slate-600">
                            <CheckCheck className="h-3 w-3" />
                            خوانده‌شده
                        </Badge>
                    ) : (
                        <Badge
                            variant="outline"
                            className="border-amber-300 bg-amber-50 text-amber-800"
                        >
                            خوانده‌نشده
                        </Badge>
                    ),
            }),
            columnHelper.display({
                id: 'actions',
                header: 'عملیات',
                cell: ({ row }) => {
                    const alert = row.original
                    if (alert.is_read) {
                        return (
                            <span className="text-xs text-muted-foreground">-</span>
                        )
                    }

                    const isMarkingThis =
                        markingId === alert.id && markAsRead.isPending

                    return (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1.5 text-xs text-emerald-700 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
                            disabled={isMarkingThis}
                            onClick={() => void handleMarkAsRead(alert.id)}
                        >
                            <Check className="h-3.5 w-3.5" />
                            {isMarkingThis
                                ? 'در حال ثبت...'
                                : 'علامت‌گذاری به‌عنوان خوانده‌شده'}
                        </Button>
                    )
                },
            }),
        ],
        [branchNameMap, handleMarkAsRead, markAsRead.isPending, markingId]
    )

    const table = useReactTable({
        data: filteredAlerts,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    const unreadVisibleCount = useMemo(
        () => filteredAlerts.filter((item) => !item.is_read).length,
        [filteredAlerts]
    )

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <Bell className="h-6 w-6 text-primary" />
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                            مرکز هشدارهای سیستم
                        </h2>
                    </div>
                    {!isLoading && !isError && (
                        <p className="text-sm text-muted-foreground mt-1">
                            نمایش {filteredAlerts.length} هشدار ({unreadVisibleCount} مورد خوانده‌نشده)
                        </p>
                    )}
                </div>

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void refetch()}
                    disabled={isFetching}
                    className="self-start sm:self-auto"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
                    />
                    به‌روزرسانی لیست
                </Button>
            </div>

            <Card className="shadow-sm">
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-600 ml-1">
                            وضعیت:
                        </span>
                        <Button
                            type="button"
                            size="sm"
                            variant={statusFilter === 'all' ? 'default' : 'outline'}
                            onClick={() => setStatusFilter('all')}
                        >
                            همه هشدارها
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={statusFilter === 'unread' ? 'default' : 'outline'}
                            onClick={() => setStatusFilter('unread')}
                        >
                            فقط خوانده‌نشده
                        </Button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-600 ml-1">
                            نوع:
                        </span>
                        <Button
                            type="button"
                            size="sm"
                            variant={typeFilter === 'ALL' ? 'default' : 'outline'}
                            onClick={() => setTypeFilter('ALL')}
                        >
                            همه
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={typeFilter === 'CRITICAL' ? 'destructive' : 'outline'}
                            onClick={() => setTypeFilter('CRITICAL')}
                        >
                            بحرانی (CRITICAL)
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={typeFilter === 'WARNING' ? 'secondary' : 'outline'}
                            className={
                                typeFilter === 'WARNING'
                                    ? 'bg-amber-500 text-white hover:bg-amber-600'
                                    : ''
                            }
                            onClick={() => setTypeFilter('WARNING')}
                        >
                            هشدار (WARNING)
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className={isFetching && !isLoading ? 'opacity-75 transition-opacity' : ''}>
                <DataTable
                    table={table}
                    columnsCount={columns.length}
                    isLoading={isLoading}
                    isError={isError}
                    errorMessage="خطا در دریافت لیست هشدارهای سیستم."
                    emptyMessage="هیچ هشداری مطابق با فیلترهای انتخاب‌شده یافت نشد."
                />
            </div>
        </div>
    )
}