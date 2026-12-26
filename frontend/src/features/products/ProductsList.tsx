import { useMemo, useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import { toast } from 'sonner'
import { Edit, Search, Trash2, X } from 'lucide-react'
import { useDeleteProduct, useGetProducts } from '@/hooks/useProducts'
import { useDebounce } from '@/hooks/useDebounce'
import { ProductResponse, ProductSortOption } from '@/types/product'
import { ProductFormDialog } from './ProductFormDialog'
import { DataTable } from '@/components/DataTable'
import { getApiErrorMessage } from '@/utils/error'
import { formatCurrency } from '@/utils/format'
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type StockFilter = 'all' | 'in_stock' | 'out_of_stock'
type SortFilter = 'default' | ProductSortOption

const columnHelper = createColumnHelper<ProductResponse>()

export const ProductsList = () => {
    const size = 10

    const [search, setSearch] = useState('')
    const [stockFilter, setStockFilter] = useState<StockFilter>('all')
    const [sort, setSort] = useState<SortFilter>('default')

    const debouncedSearch = useDebounce(search, 400)
    const normalizedSearch = debouncedSearch.trim()
    const filterKey = `${normalizedSearch}|${stockFilter}|${sort}`

    const [pagination, setPagination] = useState({ page: 1, key: filterKey })
    const currentPage = pagination.key === filterKey ? pagination.page : 1

    const [isFormOpen, setIsFormOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState<ProductResponse | null>(null)
    const [deletingProduct, setDeletingProduct] = useState<ProductResponse | null>(null)

    const inStockParam =
        stockFilter === 'all' ? undefined : stockFilter === 'in_stock'
    const sortParam = sort === 'default' ? undefined : sort

    const { data, isLoading, isError, isFetching, isPlaceholderData } = useGetProducts({
        page: currentPage,
        size,
        name: normalizedSearch || undefined,
        in_stock: inStockParam,
        sort: sortParam,
    })

    const deleteProduct = useDeleteProduct()

    const hasActiveFilters =
        Boolean(search.trim()) || stockFilter !== 'all' || sort !== 'default'

    const handlePageChange = (nextPage: number) => {
        setPagination({ page: nextPage, key: filterKey })
    }

    const handleResetFilters = () => {
        setSearch('')
        setStockFilter('all')
        setSort('default')
        setPagination({ page: 1, key: '|all|default' })
    }

    const handleOpenCreate = () => {
        setEditingProduct(null)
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
            if (data?.items.length === 1 && currentPage > 1) {
                handlePageChange(currentPage - 1)
            }
            setDeletingProduct(null)
        } catch (error) {
            toast.error(
                getApiErrorMessage(
                    error,
                    'خطا در حذف محصول. ممکن است این محصول در فاکتورهای فروش ثبت شده باشد.'
                )
            )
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
                header: 'قیمت فروش',
                cell: (info) => (
                    <span className="inline-block font-medium text-slate-900 tabular-nums">
                        {formatCurrency(info.getValue())}
                    </span>
                ),
            }),
            columnHelper.accessor('cost_price', {
                header: 'قیمت خرید',
                cell: (info) => (
                    <span className="inline-block text-slate-700 tabular-nums">
                        {formatCurrency(info.getValue())}
                    </span>
                ),
            }),
            columnHelper.accessor('stock', {
                header: 'موجودی',
                cell: (info) => {
                    const value = info.getValue()
                    return (
                        <span
                            className={
                                value === 0
                                    ? 'font-medium text-red-600'
                                    : 'text-slate-700'
                            }
                        >
                            {value === 0 ? 'ناموجود (0)' : value}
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
                                setEditingProduct(row.original)
                                setIsFormOpen(true)
                            }}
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
        data: data?.items ?? [],
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">لیست محصولات</h2>
                <Button onClick={handleOpenCreate}>محصول جدید</Button>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="جستجو بر اساس نام محصول..."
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

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Select
                        dir="rtl"
                        value={stockFilter}
                        onValueChange={(value) => setStockFilter(value as StockFilter)}
                    >
                        <SelectTrigger className="w-full sm:w-[160px]">
                            <SelectValue placeholder="وضعیت موجودی" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">همه موجودی‌ها</SelectItem>
                            <SelectItem value="in_stock">فقط موجود</SelectItem>
                            <SelectItem value="out_of_stock">ناموجود</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select
                        dir="rtl"
                        value={sort}
                        onValueChange={(value) => setSort(value as SortFilter)}
                    >
                        <SelectTrigger className="w-full sm:w-[180px]">
                            <SelectValue placeholder="مرتب‌سازی" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="default">مرتب‌سازی پیش‌فرض</SelectItem>
                            <SelectItem value="price">ارزان‌ترین</SelectItem>
                            <SelectItem value="-price">گران‌ترین</SelectItem>
                            <SelectItem value="name">نام (الف-ی)</SelectItem>
                            <SelectItem value="-name">نام (ی-الف)</SelectItem>
                        </SelectContent>
                    </Select>

                    {hasActiveFilters && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleResetFilters}
                            className="h-10"
                        >
                            پاک کردن فیلترها
                        </Button>
                    )}
                </div>
            </div>

            <div className={isFetching && !isLoading ? 'opacity-70 transition-opacity' : ''}>
                <DataTable
                    table={table}
                    columnsCount={columns.length}
                    isLoading={isLoading}
                    isError={isError}
                    errorMessage="خطا در دریافت اطلاعات محصولات."
                    emptyMessage={
                        hasActiveFilters
                            ? 'هیچ محصولی با این فیلترها یافت نشد.'
                            : 'هیچ محصولی یافت نشد.'
                    }
                />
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
                            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1 || isLoading || isPlaceholderData}
                        >
                            قبلی
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                                handlePageChange(Math.min(data.pages, currentPage + 1))
                            }
                            disabled={
                                currentPage >= data.pages || isLoading || isPlaceholderData
                            }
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