import { useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
    createColumnHelper,
} from '@tanstack/react-table'
import { useGetProducts } from '@/hooks/useProducts'
import { ProductResponse } from '@/types/product'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertCircle, Edit, Trash2 } from 'lucide-react'

export const ProductsList = () => {
    const [page, setPage] = useState(1)
    const size = 10

    const { data, isLoading, isError } = useGetProducts({ page, size })

    const columnHelper = createColumnHelper<ProductResponse>()

    const columns = [
        columnHelper.accessor('id', {
            header: 'شناسه',
            cell: info => info.getValue(),
        }),
        columnHelper.accessor('name', {
            header: 'نام محصول',
            cell: info => <span className="font-medium">{info.getValue()}</span>,
        }),
        columnHelper.accessor('category', {
            header: 'دسته‌بندی',
            cell: info => info.getValue()?.name || 'بدون دسته‌بندی',
        }),
        columnHelper.accessor('price', {
            header: 'قیمت فروش ($)',
            cell: info => info.getValue().toLocaleString(),
        }),
        columnHelper.accessor('cost_price', {
            header: 'قیمت خرید ($)',
            cell: info => info.getValue().toLocaleString(),
        }),
        columnHelper.accessor('stock', {
            header: 'موجودی',
            cell: info => info.getValue(),
        }),
        columnHelper.display({
            id: 'actions',
            header: 'عملیات',
            cell: () => (
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-500 hover:text-blue-700 hover:bg-blue-50">
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50">
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ),
        }),
    ]

    const table = useReactTable({
        data: data?.items || [],
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">لیست محصولات</h2>
                <Button>محصول جدید</Button>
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
                                    data-state={row.getIsSelected() && "selected"}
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
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={data.page === 1 || isLoading}
                        >
                            قبلی
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => Math.min(data.pages, p + 1))}
                            disabled={data.page >= data.pages || isLoading}
                        >
                            بعدی
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}