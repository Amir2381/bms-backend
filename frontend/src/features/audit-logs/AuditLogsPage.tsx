import { useMemo, useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import {
    ArrowLeft,
    Check,
    Copy,
    FileJson,
    RefreshCw,
    ScrollText,
    Search,
    Tag,
    Upload,
    User as UserIcon,
    X,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuditLogs } from '@/hooks/useAuditLogs'
import { useUsers } from '@/hooks/useUsers'
import type { AuditLogResponse } from '@/types/auditLog'
import { formatCurrency, formatPersianDate } from '@/utils/format'
import { DataTable } from '@/components/DataTable'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

type ActionFilter = 'ALL' | 'UPDATE_PRODUCT_PRICE' | 'IMPORT_SALES' | 'OTHER'

const PAGE_SIZE = 25

const KNOWN_ACTIONS = new Set(['UPDATE_PRODUCT_PRICE', 'IMPORT_SALES'])

const ENTITY_TYPE_LABELS: Record<string, string> = {
    Product: 'محصول',
    SaleBatch: 'ورود دسته‌ای فروش',
    Sale: 'فاکتور فروش',
    User: 'کاربر',
    Branch: 'شعبه',
    Category: 'دسته‌بندی',
    Customer: 'مشتری',
}

const columnHelper = createColumnHelper<AuditLogResponse>()

const isNumericLike = (value: unknown): value is number | string => {
    if (typeof value === 'number') return Number.isFinite(value)
    if (typeof value === 'string' && value.trim() !== '') {
        return Number.isFinite(Number(value))
    }
    return false
}

const renderActionBadge = (action: string) => {
    if (action === 'UPDATE_PRODUCT_PRICE') {
        return (
            <Badge className="gap-1 bg-amber-500 text-white hover:bg-amber-500">
                <Tag className="h-3 w-3" />
                تغییر قیمت محصول
            </Badge>
        )
    }

    if (action === 'IMPORT_SALES') {
        return (
            <Badge className="gap-1 bg-emerald-600 text-white hover:bg-emerald-600">
                <Upload className="h-3 w-3" />
                ورود دسته‌ای فروش
            </Badge>
        )
    }

    return (
        <Badge variant="secondary" className="font-mono text-[11px] text-slate-700">
            {action}
        </Badge>
    )
}

const renderDetailsSummary = (log: AuditLogResponse) => {
    const details = log.details
    if (!details || Object.keys(details).length === 0) {
        return <span className="text-xs text-muted-foreground">-</span>
    }

    if (
        log.action === 'UPDATE_PRODUCT_PRICE' &&
        isNumericLike(details.old_price) &&
        isNumericLike(details.new_price)
    ) {
        return (
            <div className="inline-flex flex-wrap items-center gap-1.5 text-xs">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600 line-through tabular-nums">
                    {formatCurrency(details.old_price)}
                </span>
                <ArrowLeft className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 tabular-nums">
                    {formatCurrency(details.new_price)}
                </span>
            </div>
        )
    }

    if (log.action === 'IMPORT_SALES' && isNumericLike(details.imported_rows)) {
        const rowsCount = Number(details.imported_rows).toLocaleString('en-US')
        return (
            <span className="text-xs font-medium text-slate-700">
                ثبت <strong className="text-emerald-700">{rowsCount}</strong> ردیف فروش
            </span>
        )
    }

    const preview = Object.entries(details)
        .slice(0, 2)
        .map(([key, value]) => `${key}: ${String(value)}`)
        .join(' | ')

    return (
        <span
            dir="ltr"
            className="inline-block max-w-[260px] truncate font-mono text-xs text-slate-600"
            title={preview}
        >
            {preview}
        </span>
    )
}

export const AuditLogsPage = () => {
    const [page, setPage] = useState(1)
    const [actionFilter, setActionFilter] = useState<ActionFilter>('ALL')
    const [search, setSearch] = useState('')
    const [selectedLog, setSelectedLog] = useState<AuditLogResponse | null>(null)
    const [copiedJson, setCopiedJson] = useState(false)

    const skip = (page - 1) * PAGE_SIZE
    const {
        data: rawLogs = [],
        isLoading,
        isError,
        isFetching,
        isPlaceholderData,
        refetch,
    } = useAuditLogs({ skip, limit: PAGE_SIZE + 1 })

    const { data: users = [] } = useUsers()

    const hasNextPage = rawLogs.length > PAGE_SIZE
    const pageLogs = useMemo(() => rawLogs.slice(0, PAGE_SIZE), [rawLogs])

    const userMap = useMemo(
        () => new Map(users.map((user) => [user.id, user])),
        [users]
    )

    const filteredLogs = useMemo(() => {
        const query = search.trim().toLowerCase()

        return pageLogs.filter((log) => {
            if (actionFilter === 'UPDATE_PRODUCT_PRICE' && log.action !== 'UPDATE_PRODUCT_PRICE') {
                return false
            }
            if (actionFilter === 'IMPORT_SALES' && log.action !== 'IMPORT_SALES') {
                return false
            }
            if (actionFilter === 'OTHER' && KNOWN_ACTIONS.has(log.action)) {
                return false
            }

            if (!query) return true

            const actor = log.user_id !== null ? userMap.get(log.user_id) : undefined
            const actorName = actor?.full_name.toLowerCase() ?? ''
            const actorEmail = actor?.email.toLowerCase() ?? ''
            const entityId = (log.entity_id ?? '').toLowerCase()
            const entityType = log.entity_type.toLowerCase()
            const entityLabel = (ENTITY_TYPE_LABELS[log.entity_type] ?? '').toLowerCase()
            const actionText = log.action.toLowerCase()
            const userIdText = log.user_id !== null ? String(log.user_id) : ''

            return (
                actorName.includes(query) ||
                actorEmail.includes(query) ||
                entityId.includes(query) ||
                entityType.includes(query) ||
                entityLabel.includes(query) ||
                actionText.includes(query) ||
                userIdText.includes(query)
            )
        })
    }, [pageLogs, actionFilter, search, userMap])

    const hasActiveFilters = actionFilter !== 'ALL' || Boolean(search.trim())

    const handleResetFilters = () => {
        setActionFilter('ALL')
        setSearch('')
    }

    const handleCopyDetails = async (log: AuditLogResponse) => {
        try {
            const formatted = JSON.stringify(log.details ?? {}, null, 2)
            await navigator.clipboard.writeText(formatted)
            setCopiedJson(true)
            toast.success('جزئیات JSON کپی شد')
            window.setTimeout(() => setCopiedJson(false), 1800)
        } catch {
            toast.error('امکان کپی در کلیپ‌بورد وجود ندارد')
        }
    }

    const columns = useMemo(
        () => [
            columnHelper.accessor('timestamp', {
                header: 'زمان ثبت',
                cell: (info) => (
                    <span className="text-xs text-slate-600 whitespace-nowrap">
                        {formatPersianDate(info.getValue(), true)}
                    </span>
                ),
            }),
            columnHelper.accessor('user_id', {
                header: 'کاربر انجام‌دهنده',
                cell: (info) => {
                    const userId = info.getValue()
                    if (userId === null) {
                        return (
                            <span className="text-xs text-muted-foreground">سیستم</span>
                        )
                    }
                    const actor = userMap.get(userId)
                    return (
                        <div className="flex items-center gap-1.5">
                            <UserIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            <span className="font-medium text-slate-900">
                                {actor ? actor.full_name : `کاربر #${userId}`}
                            </span>
                        </div>
                    )
                },
            }),
            columnHelper.accessor('action', {
                header: 'عملیات',
                cell: (info) => renderActionBadge(info.getValue()),
            }),
            columnHelper.display({
                id: 'entity',
                header: 'موجودیت',
                cell: ({ row }) => {
                    const entityLabel =
                        ENTITY_TYPE_LABELS[row.original.entity_type] ??
                        row.original.entity_type
                    return (
                        <div className="flex items-center gap-1.5 text-sm text-slate-700">
                            <span>{entityLabel}</span>
                            {row.original.entity_id && (
                                <span
                                    dir="ltr"
                                    className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600"
                                >
                                    #{row.original.entity_id}
                                </span>
                            )}
                        </div>
                    )
                },
            }),
            columnHelper.display({
                id: 'summary',
                header: 'خلاصه تغییرات',
                cell: ({ row }) => renderDetailsSummary(row.original),
            }),
            columnHelper.display({
                id: 'details_action',
                header: 'جزئیات',
                cell: ({ row }) => (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 text-xs"
                        onClick={() => {
                            setCopiedJson(false)
                            setSelectedLog(row.original)
                        }}
                    >
                        <FileJson className="h-3.5 w-3.5 text-primary" />
                        مشاهده JSON
                    </Button>
                ),
            }),
        ],
        [userMap]
    )

    const table = useReactTable({
        data: filteredLogs,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    const selectedActorName = useMemo(() => {
        if (!selectedLog) return ''
        if (selectedLog.user_id === null) return 'سیستم'
        const actor = userMap.get(selectedLog.user_id)
        return actor ? `${actor.full_name} (${actor.email})` : `کاربر #${selectedLog.user_id}`
    }, [selectedLog, userMap])

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <ScrollText className="h-6 w-6 text-primary" />
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                            گزارش ممیزی سیستم (Audit Logs)
                        </h2>
                    </div>
                    {!isLoading && !isError && (
                        <p className="text-sm text-muted-foreground mt-1">
                            {hasActiveFilters
                                ? `نمایش ${filteredLogs.length} از ${pageLogs.length} رکورد در صفحه ${page}`
                                : `صفحه ${page} — نمایش ${pageLogs.length} رکورد اخیر`}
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
                    <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
                    به‌روزرسانی لیست
                </Button>
            </div>

            <Card className="shadow-sm">
                <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-600 ml-1">
                            نوع عملیات:
                        </span>
                        <Button
                            type="button"
                            size="sm"
                            variant={actionFilter === 'ALL' ? 'default' : 'outline'}
                            onClick={() => setActionFilter('ALL')}
                        >
                            همه
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={
                                actionFilter === 'UPDATE_PRODUCT_PRICE'
                                    ? 'default'
                                    : 'outline'
                            }
                            onClick={() => setActionFilter('UPDATE_PRODUCT_PRICE')}
                        >
                            تغییر قیمت محصول
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={actionFilter === 'IMPORT_SALES' ? 'default' : 'outline'}
                            onClick={() => setActionFilter('IMPORT_SALES')}
                        >
                            ورود دسته‌ای فروش
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant={actionFilter === 'OTHER' ? 'default' : 'outline'}
                            onClick={() => setActionFilter('OTHER')}
                        >
                            سایر
                        </Button>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:w-[360px]">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="جستجو بر اساس کاربر یا شناسه موجودیت..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pr-9 pl-9"
                            />
                            {search && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute left-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    onClick={() => setSearch('')}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            )}
                        </div>

                        {hasActiveFilters && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleResetFilters}
                                className="h-10 shrink-0"
                            >
                                پاک کردن
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            <div className={isFetching && !isLoading ? 'opacity-75 transition-opacity' : ''}>
                <DataTable
                    table={table}
                    columnsCount={columns.length}
                    isLoading={isLoading}
                    isError={isError}
                    errorMessage="خطا در دریافت گزارش‌های ممیزی سیستم."
                    emptyMessage={
                        hasActiveFilters
                            ? 'هیچ رکوردی مطابق با فیلترهای انتخاب‌شده در این صفحه یافت نشد.'
                            : 'هنوز هیچ رویداد ممیزی در سیستم ثبت نشده است.'
                    }
                />
            </div>

            {!isLoading && !isError && (page > 1 || hasNextPage) && (
                <div className="flex items-center justify-between px-2 py-2">
                    <div className="text-sm text-muted-foreground">
                        صفحه {page} (نمایش حداکثر {PAGE_SIZE} رکورد در هر صفحه)
                    </div>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                            disabled={page === 1 || isFetching}
                        >
                            قبلی
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setPage((prev) => prev + 1)}
                            disabled={!hasNextPage || isFetching || isPlaceholderData}
                        >
                            بعدی
                        </Button>
                    </div>
                </div>
            )}

            <Dialog
                open={Boolean(selectedLog)}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedLog(null)
                        setCopiedJson(false)
                    }
                }}
            >
                <DialogContent className="sm:max-w-[560px]" dir="rtl">
                    <DialogHeader className="text-right sm:text-right">
                        <DialogTitle>جزئیات رکورد ممیزی #{selectedLog?.id}</DialogTitle>
                        <DialogDescription>
                            اطلاعات کامل رویداد ثبت‌شده در تاریخچه سیستم
                        </DialogDescription>
                    </DialogHeader>

                    {selectedLog && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-3 rounded-lg border bg-slate-50/80 p-3.5 text-xs sm:grid-cols-2">
                                <div>
                                    <span className="text-muted-foreground">کاربر انجام‌دهنده:</span>
                                    <p className="mt-1 font-semibold text-slate-900">
                                        {selectedActorName}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">زمان ثبت:</span>
                                    <p className="mt-1 font-semibold text-slate-900">
                                        {formatPersianDate(selectedLog.timestamp, true)}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">عملیات:</span>
                                    <div className="mt-1">{renderActionBadge(selectedLog.action)}</div>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">موجودیت:</span>
                                    <p className="mt-1 font-semibold text-slate-900">
                                        {ENTITY_TYPE_LABELS[selectedLog.entity_type] ??
                                            selectedLog.entity_type}
                                        {selectedLog.entity_id ? ` (#${selectedLog.entity_id})` : ''}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-slate-700">
                                        محتوای کامل details (JSON):
                                    </span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-7 gap-1.5 text-xs"
                                        onClick={() => void handleCopyDetails(selectedLog)}
                                    >
                                        {copiedJson ? (
                                            <>
                                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                                کپی شد
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-3.5 w-3.5" />
                                                کپی JSON
                                            </>
                                        )}
                                    </Button>
                                </div>
                                <pre
                                    dir="ltr"
                                    className="max-h-72 overflow-auto rounded-lg bg-slate-900 p-3.5 text-left font-mono text-xs text-slate-100"
                                >
                                    {JSON.stringify(selectedLog.details ?? {}, null, 2)}
                                </pre>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}