import { useCallback, useEffect, useMemo, useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import {
    Ban,
    Check,
    Clock,
    Copy,
    Eye,
    EyeOff,
    KeyRound,
    Plus,
    X,
} from 'lucide-react'
import {
    useApiKeys,
    useCreateApiKey,
    useRevokeApiKey,
} from '@/hooks/useApiKeys'
import type { ApiKeyResponse } from '@/types/apiKey'
import { formatPersianDate } from '@/utils/format'
import { getApiErrorMessage } from '@/utils/error'
import { DataTable } from '@/components/DataTable'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { cn } from '@/utils'

interface ApiKeysTabProps {
    isActive: boolean
}

const PRESET_SCOPES = [
    'sales:read',
    'sales:write',
    'products:read',
    'products:write',
    'analytics:read',
]

const createApiKeySchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, 'نام کلید باید حداقل ۳ کاراکتر باشد')
        .max(100, 'نام کلید نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد'),
    expires_at: z.string(),
})

type CreateApiKeyFormValues = z.infer<typeof createApiKeySchema>

const columnHelper = createColumnHelper<ApiKeyResponse>()

const maskApiKey = (key: string): string => {
    if (key.length <= 12) {
        return `${key.slice(0, 4)}••••••••`
    }
    return `${key.slice(0, 6)}••••••••••••${key.slice(-4)}`
}

const isExpired = (expiresAt: string | null): boolean => {
    if (!expiresAt) return false
    const parsed = new Date(expiresAt)
    if (Number.isNaN(parsed.getTime())) return false
    return parsed.getTime() < Date.now()
}

export const ApiKeysTab = ({ isActive }: ApiKeysTabProps) => {
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [selectedScopes, setSelectedScopes] = useState<string[]>([])
    const [customScope, setCustomScope] = useState('')
    const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({})
    const [copiedId, setCopiedId] = useState<number | null>(null)
    const [revokingKey, setRevokingKey] = useState<ApiKeyResponse | null>(null)

    const { data: apiKeys = [], isLoading, isError } = useApiKeys({
        enabled: isActive,
    })
    const createApiKey = useCreateApiKey()
    const revokeApiKey = useRevokeApiKey()

    const form = useForm<CreateApiKeyFormValues>({
        resolver: zodResolver(createApiKeySchema),
        defaultValues: {
            name: '',
            expires_at: '',
        },
    })

    useEffect(() => {
        if (!isCreateOpen) return
        form.reset({ name: '', expires_at: '' })
        setSelectedScopes([])
        setCustomScope('')
    }, [isCreateOpen, form])

    const handleToggleReveal = useCallback((id: number) => {
        setRevealedIds((prev) => ({
            ...prev,
            [id]: !prev[id],
        }))
    }, [])

    const handleCopyKey = useCallback(async (record: ApiKeyResponse) => {
        try {
            await navigator.clipboard.writeText(record.key)
            setCopiedId(record.id)
            toast.success('کلید API در کلیپ‌بورد کپی شد')
            window.setTimeout(() => {
                setCopiedId((current) => (current === record.id ? null : current))
            }, 1800)
        } catch {
            toast.error('امکان کپی کلید در کلیپ‌بورد وجود ندارد')
        }
    }, [])

    const handleToggleScope = (scope: string) => {
        setSelectedScopes((prev) =>
            prev.includes(scope)
                ? prev.filter((item) => item !== scope)
                : [...prev, scope]
        )
    }

    const handleAddCustomScope = () => {
        const normalized = customScope.trim()
        if (!normalized) return
        if (!selectedScopes.includes(normalized)) {
            setSelectedScopes((prev) => [...prev, normalized])
        }
        setCustomScope('')
    }

    const onSubmitCreate = async (values: CreateApiKeyFormValues) => {
        try {
            const created = await createApiKey.mutateAsync({
                name: values.name,
                scopes: selectedScopes,
                expires_at: values.expires_at ? `${values.expires_at}T23:59:59` : null,
            })
            setRevealedIds((prev) => ({ ...prev, [created.id]: true }))
            toast.success('کلید API جدید با موفقیت ایجاد شد')
            setIsCreateOpen(false)
        } catch (error) {
            toast.error(getApiErrorMessage(error, 'خطا در ایجاد کلید API جدید'))
        }
    }

    const handleConfirmRevoke = async () => {
        if (!revokingKey) return

        try {
            await revokeApiKey.mutateAsync(revokingKey.id)
            toast.success(`کلید «${revokingKey.name}» با موفقیت باطل شد`)
            setRevokingKey(null)
        } catch (error) {
            toast.error(getApiErrorMessage(error, 'خطا در ابطال کلید API'))
        }
    }

    const columns = useMemo(
        () => [
            columnHelper.accessor('name', {
                header: 'نام کلید',
                cell: (info) => (
                    <span className="font-semibold text-slate-900">{info.getValue()}</span>
                ),
            }),
            columnHelper.accessor('key', {
                header: 'کلید دسترسی',
                cell: ({ row }) => {
                    const record = row.original
                    const isRevealed = Boolean(revealedIds[record.id])
                    const isCopied = copiedId === record.id

                    return (
                        <div className="flex items-center gap-1.5">
                            <code
                                dir="ltr"
                                className="rounded border bg-slate-50 px-2 py-1 font-mono text-xs text-slate-700"
                            >
                                {isRevealed ? record.key : maskApiKey(record.key)}
                            </code>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-slate-500 hover:text-slate-900"
                                onClick={() => handleToggleReveal(record.id)}
                                title={isRevealed ? 'مخفی کردن کلید' : 'نمایش کلید'}
                            >
                                {isRevealed ? (
                                    <EyeOff className="h-3.5 w-3.5" />
                                ) : (
                                    <Eye className="h-3.5 w-3.5" />
                                )}
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-slate-500 hover:text-primary"
                                onClick={() => void handleCopyKey(record)}
                                title="کپی کلید"
                            >
                                {isCopied ? (
                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                ) : (
                                    <Copy className="h-3.5 w-3.5" />
                                )}
                            </Button>
                        </div>
                    )
                },
            }),
            columnHelper.accessor('scopes', {
                header: 'اسکوپ‌ها',
                cell: (info) => {
                    const scopes = info.getValue()
                    if (!scopes || scopes.length === 0) {
                        return (
                            <span className="text-xs text-muted-foreground">
                                دسترسی کامل (بدون محدودیت)
                            </span>
                        )
                    }
                    return (
                        <div className="flex flex-wrap gap-1">
                            {scopes.map((scope) => (
                                <Badge
                                    key={scope}
                                    variant="secondary"
                                    className="font-mono text-[11px]"
                                >
                                    {scope}
                                </Badge>
                            ))}
                        </div>
                    )
                },
            }),
            columnHelper.accessor('is_active', {
                header: 'وضعیت',
                cell: ({ row }) => {
                    const record = row.original
                    if (!record.is_active) {
                        return (
                            <Badge variant="destructive" className="gap-1">
                                <Ban className="h-3 w-3" />
                                باطل‌شده
                            </Badge>
                        )
                    }
                    if (isExpired(record.expires_at)) {
                        return (
                            <Badge className="gap-1 bg-amber-500 text-white hover:bg-amber-500">
                                <Clock className="h-3 w-3" />
                                منقضی‌شده
                            </Badge>
                        )
                    }
                    return (
                        <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">
                            فعال
                        </Badge>
                    )
                },
            }),
            columnHelper.accessor('expires_at', {
                header: 'تاریخ انقضا',
                cell: (info) => {
                    const val = info.getValue()
                    if (!val) {
                        return (
                            <span className="text-xs text-muted-foreground">نامحدود</span>
                        )
                    }
                    return (
                        <span className="text-xs text-slate-600 whitespace-nowrap">
                            {formatPersianDate(val)}
                        </span>
                    )
                },
            }),
            columnHelper.accessor('created_at', {
                header: 'تاریخ ایجاد',
                cell: (info) => (
                    <span className="text-xs text-slate-600 whitespace-nowrap">
                        {formatPersianDate(info.getValue(), true)}
                    </span>
                ),
            }),
            columnHelper.display({
                id: 'actions',
                header: 'عملیات',
                cell: ({ row }) => {
                    const record = row.original
                    if (!record.is_active) {
                        return <span className="text-xs text-muted-foreground">-</span>
                    }
                    return (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1.5 text-xs text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                            onClick={() => setRevokingKey(record)}
                        >
                            <Ban className="h-3.5 w-3.5" />
                            ابطال کلید
                        </Button>
                    )
                },
            }),
        ],
        [copiedId, handleCopyKey, handleToggleReveal, revealedIds]
    )

    const table = useReactTable({
        data: apiKeys,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    const activeCount = useMemo(
        () => apiKeys.filter((item) => item.is_active).length,
        [apiKeys]
    )

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <KeyRound className="h-5 w-5 text-primary" />
                        <h3 className="text-lg font-bold text-slate-900">
                            کلیدهای دسترسی API
                        </h3>
                    </div>
                    {!isLoading && !isError && (
                        <p className="text-xs text-muted-foreground mt-1">
                            مجموع {apiKeys.length} کلید ثبت‌شده ({activeCount} مورد فعال) — ارسال از طریق هدر{' '}
                            <code dir="ltr" className="font-mono text-slate-700">
                                X-API-Key
                            </code>
                        </p>
                    )}
                </div>

                <Button
                    type="button"
                    onClick={() => setIsCreateOpen(true)}
                    className="self-start sm:self-auto"
                >
                    <Plus className="h-4 w-4" />
                    ایجاد کلید API جدید
                </Button>
            </div>

            <DataTable
                table={table}
                columnsCount={columns.length}
                isLoading={isLoading}
                isError={isError}
                errorMessage="خطا در دریافت لیست کلیدهای API."
                emptyMessage="هیچ کلید API در سیستم ثبت نشده است."
            />

            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="sm:max-w-[500px]" dir="rtl">
                    <DialogHeader className="text-right sm:text-right">
                        <DialogTitle>ایجاد کلید API جدید</DialogTitle>
                        <DialogDescription>
                            برای اتصال سرویس‌های بیرونی به BMS یک کلید اختصاصی بسازید.
                        </DialogDescription>
                    </DialogHeader>

                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmitCreate)}
                            className="space-y-4"
                        >
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>نام سرویس یا کلید</FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="مثلاً: اتصال به فروشگاه آنلاین"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="space-y-2">
                                <span className="text-sm font-medium leading-none">
                                    اسکوپ‌های دسترسی (اختیاری)
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                    {PRESET_SCOPES.map((scope) => {
                                        const isSelected = selectedScopes.includes(scope)
                                        return (
                                            <button
                                                key={scope}
                                                type="button"
                                                onClick={() => handleToggleScope(scope)}
                                                className={cn(
                                                    'rounded-md border px-2.5 py-1 font-mono text-xs transition-colors',
                                                    isSelected
                                                        ? 'border-primary bg-primary text-primary-foreground'
                                                        : 'border-input bg-slate-50 text-slate-700 hover:bg-accent'
                                                )}
                                            >
                                                {scope}
                                            </button>
                                        )
                                    })}
                                </div>

                                <div className="flex items-center gap-2 pt-1">
                                    <Input
                                        dir="ltr"
                                        className="text-left font-mono text-xs"
                                        placeholder="اسکوپ دلخواه (مثلاً: reports:read)"
                                        value={customScope}
                                        onChange={(e) => setCustomScope(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault()
                                                handleAddCustomScope()
                                            }
                                        }}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleAddCustomScope}
                                        disabled={!customScope.trim()}
                                    >
                                        افزودن
                                    </Button>
                                </div>

                                {selectedScopes.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                        {selectedScopes.map((scope) => (
                                            <Badge
                                                key={scope}
                                                variant="secondary"
                                                className="gap-1 font-mono text-[11px]"
                                            >
                                                <span>{scope}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleToggleScope(scope)}
                                                    className="hover:text-destructive"
                                                    aria-label={`حذف ${scope}`}
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <FormField
                                control={form.control}
                                name="expires_at"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>تاریخ انقضا (اختیاری)</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="date"
                                                dir="ltr"
                                                className="text-left"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <DialogFooter className="gap-2 sm:justify-start pt-2">
                                <Button type="submit" disabled={createApiKey.isPending}>
                                    {createApiKey.isPending
                                        ? 'در حال ایجاد...'
                                        : 'ایجاد کلید'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsCreateOpen(false)}
                                    disabled={createApiKey.isPending}
                                >
                                    انصراف
                                </Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>

            <AlertDialog
                open={Boolean(revokingKey)}
                onOpenChange={(open) => {
                    if (!open && !revokeApiKey.isPending) {
                        setRevokingKey(null)
                    }
                }}
            >
                <AlertDialogContent dir="rtl">
                    <AlertDialogHeader className="text-right sm:text-right">
                        <AlertDialogTitle>ابطال کلید API</AlertDialogTitle>
                        <AlertDialogDescription>
                            آیا از ابطال کلید «{revokingKey?.name}» مطمئن هستید؟ پس از ابطال، تمام درخواست‌هایی که با این کلید ارسال شوند مسدود خواهند شد و این عملیات قابل بازگشت نیست.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2 sm:justify-start">
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault()
                                void handleConfirmRevoke()
                            }}
                            disabled={revokeApiKey.isPending}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {revokeApiKey.isPending ? 'در حال ابطال...' : 'بله، باطل شود'}
                        </AlertDialogAction>
                        <AlertDialogCancel disabled={revokeApiKey.isPending}>
                            انصراف
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}