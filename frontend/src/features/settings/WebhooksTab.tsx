import { useCallback, useMemo, useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Check, Copy, Plus, Trash2, Webhook } from 'lucide-react'
import {
    useCreateWebhook,
    useDeleteWebhook,
    useWebhooks,
} from '@/hooks/useWebhooks'
import type { WebhookResponse } from '@/types/webhook'
import { formatPersianDate } from '@/utils/format'
import { getApiErrorMessage } from '@/utils/error'
import { DataTable } from '@/components/DataTable'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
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
    FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

interface WebhooksTabProps {
    isActive: boolean
}

const webhookFormSchema = z.object({
    url: z
        .string()
        .trim()
        .url('لطفاً یک آدرس URL معتبر وارد کنید')
        .refine(
            (value) =>
                value.startsWith('http://') || value.startsWith('https://'),
            'آدرس وب‌هوک باید با http:// یا https:// شروع شود'
        ),
})

type WebhookFormValues = z.infer<typeof webhookFormSchema>

const columnHelper = createColumnHelper<WebhookResponse>()

export const WebhooksTab = ({ isActive }: WebhooksTabProps) => {
    const [copiedId, setCopiedId] = useState<number | null>(null)
    const [deletingWebhook, setDeletingWebhook] = useState<WebhookResponse | null>(
        null
    )

    const { data: webhooks = [], isLoading, isError } = useWebhooks({
        enabled: isActive,
    })
    const createWebhook = useCreateWebhook()
    const deleteWebhook = useDeleteWebhook()

    const form = useForm<WebhookFormValues>({
        resolver: zodResolver(webhookFormSchema),
        defaultValues: {
            url: '',
        },
    })

    const handleCopyUrl = useCallback(async (record: WebhookResponse) => {
        try {
            await navigator.clipboard.writeText(record.url)
            setCopiedId(record.id)
            toast.success('آدرس وب‌هوک کپی شد')
            window.setTimeout(() => {
                setCopiedId((current) => (current === record.id ? null : current))
            }, 1800)
        } catch {
            toast.error('امکان کپی آدرس وجود ندارد')
        }
    }, [])

    const onSubmit = async (values: WebhookFormValues) => {
        try {
            await createWebhook.mutateAsync({ url: values.url })
            toast.success('وب‌هوک جدید با موفقیت ثبت شد')
            form.reset({ url: '' })
        } catch (error) {
            toast.error(getApiErrorMessage(error, 'خطا در ثبت وب‌هوک جدید'))
        }
    }

    const handleConfirmDelete = async () => {
        if (!deletingWebhook) return

        try {
            await deleteWebhook.mutateAsync(deletingWebhook.id)
            toast.success('وب‌هوک با موفقیت حذف شد')
            setDeletingWebhook(null)
        } catch (error) {
            toast.error(getApiErrorMessage(error, 'خطا در حذف وب‌هوک'))
        }
    }

    const columns = useMemo(
        () => [
            columnHelper.accessor('id', {
                header: 'شناسه',
                cell: (info) => <span className="font-medium">#{info.getValue()}</span>,
            }),
            columnHelper.accessor('url', {
                header: 'آدرس مقصد (Endpoint URL)',
                cell: ({ row }) => {
                    const record = row.original
                    const isCopied = copiedId === record.id

                    return (
                        <div className="flex items-center gap-1.5">
                            <span
                                dir="ltr"
                                className="inline-block max-w-[360px] truncate font-mono text-xs text-slate-800"
                                title={record.url}
                            >
                                {record.url}
                            </span>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 shrink-0 text-slate-500 hover:text-primary"
                                onClick={() => void handleCopyUrl(record)}
                                title="کپی آدرس"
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
            columnHelper.accessor('is_active', {
                header: 'وضعیت',
                cell: (info) =>
                    info.getValue() ? (
                        <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">
                            فعال
                        </Badge>
                    ) : (
                        <Badge variant="secondary">غیرفعال</Badge>
                    ),
            }),
            columnHelper.accessor('created_at', {
                header: 'تاریخ ثبت',
                cell: (info) => (
                    <span className="text-xs text-slate-600 whitespace-nowrap">
                        {formatPersianDate(info.getValue(), true)}
                    </span>
                ),
            }),
            columnHelper.display({
                id: 'actions',
                header: 'عملیات',
                cell: ({ row }) => (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => setDeletingWebhook(row.original)}
                        title="حذف وب‌هوک"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                ),
            }),
        ],
        [copiedId, handleCopyUrl]
    )

    const table = useReactTable({
        data: webhooks,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="space-y-6">
            <Card className="shadow-sm">
                <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                        <Webhook className="h-5 w-5 text-primary" />
                        <CardTitle className="text-lg font-bold">
                            افزودن وب‌هوک جدید (Webhook Endpoint)
                        </CardTitle>
                    </div>
                    <CardDescription>
                        هنگام ثبت رویدادهایی مانند ایجاد فروش جدید، اعلان به صورت خودکار به آدرس‌های زیر ارسال می‌شود.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...form}>
                        <form
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="flex flex-col gap-3 sm:flex-row sm:items-start"
                        >
                            <FormField
                                control={form.control}
                                name="url"
                                render={({ field }) => (
                                    <FormItem className="flex-1">
                                        <FormControl>
                                            <Input
                                                type="url"
                                                dir="ltr"
                                                className="text-left font-mono text-sm"
                                                placeholder="https://example.com/webhooks/bms"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <Button
                                type="submit"
                                disabled={createWebhook.isPending}
                                className="shrink-0"
                            >
                                <Plus className="h-4 w-4" />
                                {createWebhook.isPending ? 'در حال ثبت...' : 'ثبت وب‌هوک'}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-800">
                        لیست وب‌هوک‌های ثبت‌شده
                    </h3>
                    {!isLoading && !isError && (
                        <span className="text-xs text-muted-foreground">
                            مجموع {webhooks.length} آدرس
                        </span>
                    )}
                </div>

                <DataTable
                    table={table}
                    columnsCount={columns.length}
                    isLoading={isLoading}
                    isError={isError}
                    errorMessage="خطا در دریافت لیست وب‌هوک‌ها."
                    emptyMessage="هنوز هیچ وب‌هوکی ثبت نشده است."
                />
            </div>

            <AlertDialog
                open={Boolean(deletingWebhook)}
                onOpenChange={(open) => {
                    if (!open && !deleteWebhook.isPending) {
                        setDeletingWebhook(null)
                    }
                }}
            >
                <AlertDialogContent dir="rtl">
                    <AlertDialogHeader className="text-right sm:text-right">
                        <AlertDialogTitle>حذف وب‌هوک</AlertDialogTitle>
                        <AlertDialogDescription>
                            آیا از حذف آدرس وب‌هوک{' '}
                            <span dir="ltr" className="inline-block font-mono font-semibold text-slate-800">
                                {deletingWebhook?.url}
                            </span>{' '}
                            مطمئن هستید؟ پس از حذف، دیگر رویدادی به این آدرس ارسال نخواهد شد.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2 sm:justify-start">
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault()
                                void handleConfirmDelete()
                            }}
                            disabled={deleteWebhook.isPending}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {deleteWebhook.isPending ? 'در حال حذف...' : 'بله، حذف شود'}
                        </AlertDialogAction>
                        <AlertDialogCancel disabled={deleteWebhook.isPending}>
                            انصراف
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}