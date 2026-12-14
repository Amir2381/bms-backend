import { useMemo, useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
    createColumnHelper,
} from '@tanstack/react-table'
import { AlertCircle, Eye, Plus } from 'lucide-react'
import { useGetSales } from '@/hooks/useSales'
import { SaleResponse } from '@/types/sale'
import { CreateSaleDialog } from './CreateSaleDialog'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

const columnHelper = createColumnHelper<SaleResponse>()

const calculateSaleTotal = (sale: SaleResponse): number => {
    return sale.items.reduce(
        (sum, item) => sum + Number(item.unit_price) * item.quantity,
        0
    )
}

const calculateTotalQuantity = (sale: SaleResponse): number => {
    return sale.items.reduce((sum, item) => sum + item.quantity, 0)
}

export const SalesList = () => {
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [selectedSale, setSelectedSale] = useState<SaleResponse | null>(null)

    const { data: sales = [], isLoading, isError } = useGetSales()

    const columns = useMemo(
        () => [
            columnHelper.accessor('id', {
                header: 'شناسه فاکتور',
                cell: (info) => <span className="font-medium">#{info.getValue()}</span>,
            }),
            columnHelper.accessor((row) => row.user.full_name, {
                id: 'seller',
                header: 'فروشنده',
                cell: (info) => info.getValue(),
            }),
            columnHelper.accessor((row) => row.customer?.full_name ?? 'مشتری حضوری', {
                id: 'customer',
                header: 'مشتری',
                cell: (info) => info.getValue(),
            }),
            columnHelper.display({
                id: 'items_count',
                header: 'تعداد اقلام',
                cell: ({ row }) => {
                    const totalQty = calculateTotalQuantity(row.original)
                    return `${totalQty} عدد (${row.original.items.length} قلم)`
                },
            }),
            columnHelper.display({
                id: 'total_amount',
                header: 'مبلغ کل ($)',
                cell: ({ row }) => (
                    <span className="font-semibold text-emerald-700">
                        {calculateSaleTotal(row.original).toLocaleString()} $
                    </span>
                ),
            }),
            columnHelper.accessor('sale_date', {
                header: 'تاریخ ثبت',
                cell: (info) =>
                    new Date(info.getValue()).toLocaleString('fa-IR', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                    }),
            }),
            columnHelper.display({
                id: 'actions',
                header: 'جزئیات',
                cell: ({ row }) => (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-600 hover:text-primary hover:bg-primary/10"
                        onClick={() => setSelectedSale(row.original)}
                    >
                        <Eye className="h-4 w-4" />
                    </Button>
                ),
            }),
        ],
        []
    )

    const table = useReactTable({
        data: sales,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                    لیست فروش‌ها
                </h2>
                <Button onClick={() => setIsCreateOpen(true)}>
                    <Plus className="h-4 w-4" />
                    ثبت فروش جدید
                </Button>
            </div>

            <div className="rounded-md border bg-white shadow-sm">
                <Table>
                    <TableHeader className="bg-slate-50">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead
                                        key={header.id}
                                        className="text-right font-semibold text-slate-700"
                                    >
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
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center text-red-500"
                                >
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <AlertCircle className="h-6 w-6" />
                                        <span>خطا در دریافت لیست فروش‌ها.</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : table.getRowModel().rows.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id}>
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext()
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center text-muted-foreground"
                                >
                                    هیچ فاکتور فروشی ثبت نشده است.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <CreateSaleDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />

            <Dialog
                open={Boolean(selectedSale)}
                onOpenChange={(open) => {
                    if (!open) setSelectedSale(null)
                }}
            >
                <DialogContent className="sm:max-w-[560px]" dir="rtl">
                    <DialogHeader className="text-right sm:text-right">
                        <DialogTitle>جزئیات فاکتور #{selectedSale?.id}</DialogTitle>
                        <DialogDescription>
                            فروشنده: {selectedSale?.user.full_name} | مشتری:{' '}
                            {selectedSale?.customer?.full_name ?? 'مشتری حضوری'}
                        </DialogDescription>
                    </DialogHeader>

                    {selectedSale && (
                        <div className="space-y-4">
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader className="bg-slate-50">
                                        <TableRow>
                                            <TableHead className="text-right">محصول</TableHead>
                                            <TableHead className="text-right">تعداد</TableHead>
                                            <TableHead className="text-right">قیمت واحد ($)</TableHead>
                                            <TableHead className="text-right">جمع ($)</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {selectedSale.items.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="font-medium">
                                                    {item.product.name}
                                                </TableCell>
                                                <TableCell>{item.quantity}</TableCell>
                                                <TableCell>
                                                    {Number(item.unit_price).toLocaleString()}
                                                </TableCell>
                                                <TableCell className="font-semibold">
                                                    {(
                                                        Number(item.unit_price) * item.quantity
                                                    ).toLocaleString()}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3 border">
                                <span className="text-sm font-medium text-slate-600">
                                    جمع کل فاکتور:
                                </span>
                                <span className="text-lg font-bold text-emerald-700">
                                    {calculateSaleTotal(selectedSale).toLocaleString()} $
                                </span>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}