import { useMemo, useState } from 'react'
import axios from 'axios'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import { toast } from 'sonner'
import { Building2, Edit, MapPin, Plus, Trash2 } from 'lucide-react'
import { useBranches, useDeleteBranch } from '@/hooks/useBranches'
import type { BranchResponse } from '@/types/branch'
import { BranchFormDialog } from './BranchFormDialog'
import { DataTable } from '@/components/DataTable'
import { getApiErrorMessage } from '@/utils/error'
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
import { Button } from '@/components/ui/button'

const columnHelper = createColumnHelper<BranchResponse>()

export const BranchesList = () => {
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [editingBranch, setEditingBranch] = useState<BranchResponse | null>(null)
    const [deletingBranch, setDeletingBranch] = useState<BranchResponse | null>(null)

    const { data: branches = [], isLoading, isError } = useBranches()
    const deleteBranch = useDeleteBranch()

    const handleOpenCreate = () => {
        setEditingBranch(null)
        setIsFormOpen(true)
    }

    const handleFormOpenChange = (open: boolean) => {
        setIsFormOpen(open)
        if (!open) {
            setEditingBranch(null)
        }
    }

    const handleConfirmDelete = async () => {
        if (!deletingBranch) return

        try {
            await deleteBranch.mutateAsync(deletingBranch.id)
            toast.success(`شعبه «${deletingBranch.name}» با موفقیت حذف شد`)
            setDeletingBranch(null)
        } catch (error) {
            if (
                axios.isAxiosError(error) &&
                (error.response?.status === 409 || error.response?.status === 500)
            ) {
                toast.error(
                    'امکان حذف این شعبه وجود ندارد؛ احتمالاً کاربران یا فاکتورهای فروشی به این شعبه متصل هستند.'
                )
                return
            }

            toast.error(
                getApiErrorMessage(error, 'خطا در حذف شعبه. لطفاً دوباره تلاش کنید.')
            )
        }
    }

    const columns = useMemo(
        () => [
            columnHelper.accessor('id', {
                header: 'شناسه',
                cell: (info) => <span className="font-medium">#{info.getValue()}</span>,
            }),
            columnHelper.accessor('name', {
                header: 'نام شعبه',
                cell: (info) => (
                    <span className="font-semibold text-slate-900">{info.getValue()}</span>
                ),
            }),
            columnHelper.accessor('location', {
                header: 'موقعیت مکانی',
                cell: (info) => {
                    const location = info.getValue()
                    if (!location) {
                        return (
                            <span className="text-xs text-muted-foreground">ثبت نشده</span>
                        )
                    }
                    return (
                        <span className="inline-flex items-center gap-1.5 text-slate-700">
                            <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            <span>{location}</span>
                        </span>
                    )
                },
            }),
            columnHelper.display({
                id: 'actions',
                header: 'عملیات',
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                            onClick={() => {
                                setEditingBranch(row.original)
                                setIsFormOpen(true)
                            }}
                        >
                            <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => setDeletingBranch(row.original)}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                ),
            }),
        ],
        []
    )

    const table = useReactTable({
        data: branches,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <Building2 className="h-6 w-6 text-primary" />
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                            مدیریت شعب
                        </h2>
                    </div>
                    {!isLoading && !isError && (
                        <p className="text-sm text-muted-foreground mt-1">
                            مجموع {branches.length} شعبه ثبت‌شده
                        </p>
                    )}
                </div>
                <Button onClick={handleOpenCreate} className="self-start sm:self-auto">
                    <Plus className="h-4 w-4" />
                    افزودن شعبه جدید
                </Button>
            </div>

            <DataTable
                table={table}
                columnsCount={columns.length}
                isLoading={isLoading}
                isError={isError}
                errorMessage="خطا در دریافت لیست شعب."
                emptyMessage="هیچ شعبه‌ای ثبت نشده است."
            />

            <BranchFormDialog
                open={isFormOpen}
                onOpenChange={handleFormOpenChange}
                branch={editingBranch}
            />

            <AlertDialog
                open={Boolean(deletingBranch)}
                onOpenChange={(open) => {
                    if (!open && !deleteBranch.isPending) {
                        setDeletingBranch(null)
                    }
                }}
            >
                <AlertDialogContent dir="rtl">
                    <AlertDialogHeader className="text-right sm:text-right">
                        <AlertDialogTitle>حذف شعبه</AlertDialogTitle>
                        <AlertDialogDescription>
                            آیا از حذف شعبه «{deletingBranch?.name}» مطمئن هستید؟ در صورت وجود کاربر یا فاکتور فروش مرتبط با این شعبه، امکان حذف آن وجود نخواهد داشت.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2 sm:justify-start">
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault()
                                void handleConfirmDelete()
                            }}
                            disabled={deleteBranch.isPending}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {deleteBranch.isPending ? 'در حال حذف...' : 'بله، حذف شود'}
                        </AlertDialogAction>
                        <AlertDialogCancel disabled={deleteBranch.isPending}>
                            انصراف
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}