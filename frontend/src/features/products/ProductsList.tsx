import { useMemo, useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
    createColumnHelper,
} from '@tanstack/react-table'
import axios from 'axios'
import { toast } from 'sonner'
import { useDeleteProduct, useGetProducts } from '@/hooks/useProducts'
import { ProductResponse } from '@/types/product'
import { ProductFormDialog } from './ProductFormDialog'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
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
import { Skeleton } from '@/components/ui/skeleton'
import { AlertCircle, Edit, Trash2 } from 'lucide-react'

const columnHelper = createColumnHelper<ProductResponse>()

const getDeleteErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data as { error?: string; detail?: string } | undefined
        if (typeof data?.error === 'string') return data.error
        if (typeof data?.detail === 'string') return data.detail
    }
    return 'خطا در حذف محصول. ممکن است این محصول در فاکتورهای فروش ثبت شده باشد.'
}

export const ProductsList = () => {
    const [page, setPage] = useState(1)
    const size = 10

    const [isFormOpen, setIsFormOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState<ProductResponse | null>(null)
    const [deletingProduct, setDeletingProduct] = useState<ProductResponse | null>(null)

    const { data, isLoading, isError } = useGetProducts({ page, size })
    const deleteProduct = useDeleteProduct()

    const handleOpenCreate = () => {
        setEditingProduct(null)
        setIsFormOpen(true)
    }

    const handleOpenEdit = (product: ProductResponse) => {
        setEditingProduct(product)
        setIsFormOpen(true)
    }

    const handleFormOpenChange = (open: boolean) => {
        setIsFormOpen(open)
        if (!open) {
            setEditingProduct(null)
        }
    }

    const handleConfirmDelete = async () => {
        if (!deletingProduct) return

        try {
            await deleteProduct.mutateAsync(deletingProduct.id)
            toast.success(`محصول «${deletingProduct.name}» با موفقیت حذف شد`)
            if (data?.items.length === 1 && page > 1) {
                setPage((p) => p - 1)
            }
            setDeletingProduct(null)
        } catch (error) {
            toast.error(getDeleteErrorMessage(error))
        }
    }

    const columns = useMemo(
        () => [
            columnHelper.accessor('id', {
                header: 'شناسه',
                cell: (info) => info.getValue(),
            }),
            columnHelper.accessor('name', {
                header: 'نام محصول',
                cell: (info) => <span className="font-medium">{info.getValue()}</span>,
            }),
            columnHelper.accessor('category', {
                header: 'دسته‌بندی',
                cell: (info) => info.getValue()?.name || 'بدون دسته‌بندی',
            }),
            columnHelper.accessor('price', {
                header: 'قیمت فروش ($)',
                cell: (info) => Number(info.getValue()).toLocaleString(),
            }),
            columnHelper.accessor('cost_price', {
                header: 'قیمت خرید ($)',
                cell: (info) => Number(info.getValue()).toLocaleString(),
            }),
            columnHelper.accessor('stock', {
                header: 'موجودی',
                cell: (info) => info.getValue(),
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
                            onClick={() => handleOpenEdit(row.original)}
                        >
                            <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => setDeletingProduct(row.original)}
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
        data: data?.items || [],
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">لیست محصولات</h2>
                <Button onClick={handleOpenCreate}>محصول جدید</Button>
            </div>

            <div className="rounded-md border bg-white shadow-sm">
                <Table>
                    <TableHeader className="bg-slate-50">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id} className="text-right font-semibold text-slate-700">
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                header.column.columnDef.header,
                                                header.getContext()
                                            )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            [...Array(5)].map((_, i) => (
                                <TableRow key={i}>
                                    {columns.map((_, j) => (
                                        <TableCell key={j}>
                                            <Skeleton className="h-6 w-full" />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : isError ? (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center text-red-500">
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <AlertCircle className="h-6 w-6" />
                                        <span>خطا در دریافت اطلاعات محصولات.</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && 'selected'}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                                    هیچ محصولی یافت نشد.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {data && data.pages > 1 && (
                <div className="flex items-center justify-between px-2 py-4">
                    <div className="text-sm text-muted-foreground">
                        نمایش صفحه {data.page} از {data.pages} (مجموع {data.total} محصول)
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={data.page === 1 || isLoading}
                        >
                            قبلی
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
                            disabled={data.page >= data.pages || isLoading}
                        >
                            بعدی
                        </Button>
                    </div>
                </div>
            )}

            <ProductFormDialog
                open={isFormOpen}
                onOpenChange={handleFormOpenChange}
                product={editingProduct}
            />

            <AlertDialog
                open={Boolean(deletingProduct)}
                onOpenChange={(open) => {
                    if (!open && !deleteProduct.isPending) {
                        setDeletingProduct(null)
                    }
                }}
            >
                <AlertDialogContent dir="rtl">
                    <AlertDialogHeader className="text-right sm:text-right">
                        <AlertDialogTitle>حذف محصول</AlertDialogTitle>
                        <AlertDialogDescription>
                            آیا از حذف محصول «{deletingProduct?.name}» مطمئن هستید؟ این عملیات قابل بازگشت نیست.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2 sm:justify-start">
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault()
                                handleConfirmDelete()
                            }}
                            disabled={deleteProduct.isPending}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {deleteProduct.isPending ? 'در حال حذف...' : 'بله، حذف شود'}
                        </AlertDialogAction>
                        <AlertDialogCancel disabled={deleteProduct.isPending}>
                            انصراف
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
