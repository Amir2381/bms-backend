import { useMemo, useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import { Plus, Search, X } from 'lucide-react'
import { useGetCustomers } from '@/hooks/useCustomers'
import { CustomerResponse } from '@/types/customer'
import { CustomerFormDialog } from './CustomerFormDialog'
import { DataTable } from '@/components/DataTable'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const columnHelper = createColumnHelper<CustomerResponse>()

export const CustomersList = () => {
    const [search, setSearch] = useState('')
    const [isCreateOpen, setIsCreateOpen] = useState(false)

    const { data: customers = [], isLoading, isError } = useGetCustomers()

    const filteredCustomers = useMemo(() => {
        const query = search.trim().toLowerCase()
        if (!query) return customers

        return customers.filter(
            (customer) =>
                customer.full_name.toLowerCase().includes(query) ||
                customer.phone.toLowerCase().includes(query)
        )
    }, [customers, search])

    const columns = useMemo(
        () => [
            columnHelper.accessor('id', {
                header: 'شناسه',
                cell: (info) => <span className="font-medium">#{info.getValue()}</span>,
            }),
            columnHelper.accessor('full_name', {
                header: 'نام و نام خانوادگی',
                cell: (info) => <span className="font-medium">{info.getValue()}</span>,
            }),
            columnHelper.accessor('phone', {
                header: 'شماره تماس',
                cell: (info) => (
                    <span dir="ltr" className="inline-block font-mono text-slate-700">
                        {info.getValue()}
                    </span>
                ),
            }),
            columnHelper.accessor('created_at', {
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
        ],
        []
    )

    const table = useReactTable({
        data: filteredCustomers,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    const hasSearch = Boolean(search.trim())

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                        مدیریت مشتریان (CRM)
                    </h2>
                    {!isLoading && !isError && (
                        <p className="text-sm text-muted-foreground mt-1">
                            {hasSearch
                                ? `نمایش ${filteredCustomers.length} از ${customers.length} مشتری`
                                : `مجموع ${customers.length} مشتری ثبت‌شده`}
                        </p>
                    )}
                </div>
                <Button onClick={() => setIsCreateOpen(true)}>
                    <Plus className="h-4 w-4" />
                    افزودن مشتری جدید
                </Button>
            </div>

            <div className="rounded-lg border bg-white p-4 shadow-sm">
                <div className="relative max-w-md">
                    <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="جستجو بر اساس نام یا شماره تماس..."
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
            </div>

            <DataTable
                table={table}
                columnsCount={columns.length}
                isLoading={isLoading}
                isError={isError}
                errorMessage="خطا در دریافت لیست مشتریان."
                emptyMessage={
                    hasSearch
                        ? 'هیچ مشتری با این مشخصات یافت نشد.'
                        : 'هیچ مشتری ثبت نشده است.'
                }
            />

            <CustomerFormDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
        </div>
    )
}