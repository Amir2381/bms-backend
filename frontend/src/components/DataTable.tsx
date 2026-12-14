import { flexRender, type Table as ReactTable } from '@tanstack/react-table'
import { AlertCircle } from 'lucide-react'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'

interface DataTableProps<TData> {
    table: ReactTable<TData>
    columnsCount: number
    isLoading?: boolean
    isError?: boolean
    errorMessage?: string
    emptyMessage?: string
    skeletonRows?: number
}

export function DataTable<TData>({
    table,
    columnsCount,
    isLoading = false,
    isError = false,
    errorMessage = 'خطا در دریافت اطلاعات.',
    emptyMessage = 'موردی یافت نشد.',
    skeletonRows = 5,
}: DataTableProps<TData>) {
    return (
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
                        [...Array(skeletonRows)].map((_, i) => (
                            <TableRow key={i}>
                                {[...Array(columnsCount)].map((_, j) => (
                                    <TableCell key={j}>
                                        <Skeleton className="h-6 w-full" />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : isError ? (
                        <TableRow>
                            <TableCell
                                colSpan={columnsCount}
                                className="h-24 text-center text-red-500"
                            >
                                <div className="flex flex-col items-center justify-center gap-2">
                                    <AlertCircle className="h-6 w-6" />
                                    <span>{errorMessage}</span>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : table.getRowModel().rows.length ? (
                        table.getRowModel().rows.map((row) => (
                            <TableRow
                                key={row.id}
                                data-state={row.getIsSelected() && 'selected'}
                            >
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
                                colSpan={columnsCount}
                                className="h-24 text-center text-muted-foreground"
                            >
                                {emptyMessage}
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    )
}