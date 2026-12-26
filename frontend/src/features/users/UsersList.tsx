import { useMemo, useState } from 'react'
import axios from 'axios'
import {
    useReactTable,
    getCoreRowModel,
    createColumnHelper,
} from '@tanstack/react-table'
import { toast } from 'sonner'
import {
    Building2,
    Edit,
    Plus,
    Search,
    Shield,
    Trash2,
    User as UserIcon,
    UserCog,
    X,
} from 'lucide-react'
import { useUsers, useDeleteUser } from '@/hooks/useUsers'
import { useBranches } from '@/hooks/useBranches'
import { useAuthStore } from '@/store/authStore'
import type { UserResponse, UserRole } from '@/types/user'
import { UserFormDialog } from './UserFormDialog'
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type RoleFilter = 'ALL' | UserRole

const columnHelper = createColumnHelper<UserResponse>()

export const UsersList = () => {
    const currentUser = useAuthStore((state) => state.user)

    const [search, setSearch] = useState('')
    const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL')
    const [branchFilter, setBranchFilter] = useState<string>('all')

    const [isFormOpen, setIsFormOpen] = useState(false)
    const [editingUser, setEditingUser] = useState<UserResponse | null>(null)
    const [deletingUser, setDeletingUser] = useState<UserResponse | null>(null)

    const { data: users = [], isLoading, isError } = useUsers()
    const { data: branches = [] } = useBranches()
    const deleteUser = useDeleteUser()

    const branchNameMap = useMemo(
        () => new Map(branches.map((branch) => [branch.id, branch.name])),
        [branches]
    )

    const filteredUsers = useMemo(() => {
        const query = search.trim().toLowerCase()

        return users.filter((user) => {
            if (roleFilter !== 'ALL' && user.role !== roleFilter) {
                return false
            }
            if (branchFilter !== 'all' && String(user.branch_id) !== branchFilter) {
                return false
            }
            if (!query) return true

            return (
                user.full_name.toLowerCase().includes(query) ||
                user.email.toLowerCase().includes(query)
            )
        })
    }, [users, search, roleFilter, branchFilter])

    const hasActiveFilters =
        Boolean(search.trim()) || roleFilter !== 'ALL' || branchFilter !== 'all'

    const handleResetFilters = () => {
        setSearch('')
        setRoleFilter('ALL')
        setBranchFilter('all')
    }

    const handleOpenCreate = () => {
        setEditingUser(null)
        setIsFormOpen(true)
    }

    const handleFormOpenChange = (open: boolean) => {
        setIsFormOpen(open)
        if (!open) {
            setEditingUser(null)
        }
    }

    const handleConfirmDelete = async () => {
        if (!deletingUser) return

        try {
            await deleteUser.mutateAsync(deletingUser.id)
            toast.success(`کاربر «${deletingUser.full_name}» با موفقیت حذف شد`)
            setDeletingUser(null)
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 409) {
                toast.error(
                    'امکان حذف این کاربر وجود ندارد؛ احتمالاً فاکتورهای فروش یا گزارش‌های سیستمی به این کاربر متصل هستند.'
                )
                return
            }

            toast.error(
                getApiErrorMessage(error, 'خطا در حذف کاربر. لطفاً دوباره تلاش کنید.')
            )
        }
    }

    const columns = useMemo(
        () => [
            columnHelper.accessor('id', {
                header: 'شناسه',
                cell: (info) => <span className="font-medium">#{info.getValue()}</span>,
            }),
            columnHelper.accessor('full_name', {
                header: 'نام و نام خانوادگی',
                cell: ({ row }) => {
                    const isSelf = currentUser?.id === row.original.id
                    return (
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-900">
                                {row.original.full_name}
                            </span>
                            {isSelf && (
                                <Badge
                                    variant="outline"
                                    className="border-primary/40 bg-primary/5 text-[10px] text-primary"
                                >
                                    شما
                                </Badge>
                            )}
                        </div>
                    )
                },
            }),
            columnHelper.accessor('email', {
                header: 'ایمیل',
                cell: (info) => (
                    <span dir="ltr" className="inline-block font-mono text-xs text-slate-700">
                        {info.getValue()}
                    </span>
                ),
            }),
            columnHelper.accessor('role', {
                header: 'نقش',
                cell: (info) =>
                    info.getValue() === 'ADMIN' ? (
                        <Badge className="gap-1 bg-violet-600 text-white hover:bg-violet-600">
                            <Shield className="h-3 w-3" />
                            مدیر سیستم
                        </Badge>
                    ) : (
                        <Badge variant="secondary" className="gap-1 text-slate-700">
                            <UserIcon className="h-3 w-3" />
                            فروشنده
                        </Badge>
                    ),
            }),
            columnHelper.accessor('branch_id', {
                header: 'شعبه',
                cell: (info) => {
                    const branchId = info.getValue()
                    const branchName = branchNameMap.get(branchId)
                    return (
                        <span className="inline-flex items-center gap-1.5 text-slate-700">
                            <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            <span>{branchName ?? `شعبه #${branchId}`}</span>
                        </span>
                    )
                },
            }),
            columnHelper.display({
                id: 'actions',
                header: 'عملیات',
                cell: ({ row }) => {
                    const isSelf = currentUser?.id === row.original.id

                    return (
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                                onClick={() => {
                                    setEditingUser(row.original)
                                    setIsFormOpen(true)
                                }}
                                title="ویرایش کاربر"
                            >
                                <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 disabled:opacity-40"
                                onClick={() => setDeletingUser(row.original)}
                                disabled={isSelf}
                                title={
                                    isSelf
                                        ? 'امکان حذف حساب کاربری فعلی وجود ندارد'
                                        : 'حذف کاربر'
                                }
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    )
                },
            }),
        ],
        [branchNameMap, currentUser?.id]
    )

    const table = useReactTable({
        data: filteredUsers,
        columns,
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <UserCog className="h-6 w-6 text-primary" />
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                            مدیریت کاربران
                        </h2>
                    </div>
                    {!isLoading && !isError && (
                        <p className="text-sm text-muted-foreground mt-1">
                            {hasActiveFilters
                                ? `نمایش ${filteredUsers.length} از ${users.length} کاربر`
                                : `مجموع ${users.length} کاربر ثبت‌شده`}
                        </p>
                    )}
                </div>
                <Button onClick={handleOpenCreate} className="self-start sm:self-auto">
                    <Plus className="h-4 w-4" />
                    افزودن کاربر جدید
                </Button>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="جستجو بر اساس نام یا ایمیل..."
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
                        value={roleFilter}
                        onValueChange={(value) => setRoleFilter(value as RoleFilter)}
                    >
                        <SelectTrigger className="w-full sm:w-[160px]">
                            <SelectValue placeholder="فیلتر نقش" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">همه نقش‌ها</SelectItem>
                            <SelectItem value="ADMIN">مدیر سیستم</SelectItem>
                            <SelectItem value="SALESPERSON">فروشنده</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select
                        dir="rtl"
                        value={branchFilter}
                        onValueChange={setBranchFilter}
                    >
                        <SelectTrigger className="w-full sm:w-[180px]">
                            <SelectValue placeholder="فیلتر شعبه" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">همه شعب</SelectItem>
                            {branches.map((branch) => (
                                <SelectItem key={branch.id} value={String(branch.id)}>
                                    {branch.name}
                                </SelectItem>
                            ))}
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

            <DataTable
                table={table}
                columnsCount={columns.length}
                isLoading={isLoading}
                isError={isError}
                errorMessage="خطا در دریافت لیست کاربران."
                emptyMessage={
                    hasActiveFilters
                        ? 'هیچ کاربری با این فیلترها یافت نشد.'
                        : 'هیچ کاربری ثبت نشده است.'
                }
            />

            <UserFormDialog
                open={isFormOpen}
                onOpenChange={handleFormOpenChange}
                user={editingUser}
            />

            <AlertDialog
                open={Boolean(deletingUser)}
                onOpenChange={(open) => {
                    if (!open && !deleteUser.isPending) {
                        setDeletingUser(null)
                    }
                }}
            >
                <AlertDialogContent dir="rtl">
                    <AlertDialogHeader className="text-right sm:text-right">
                        <AlertDialogTitle>حذف کاربر</AlertDialogTitle>
                        <AlertDialogDescription>
                            آیا از حذف کاربر «{deletingUser?.full_name}» مطمئن هستید؟ در صورت وجود فاکتور فروش یا گزارش ثبت‌شده توسط این کاربر، امکان حذف آن وجود نخواهد داشت.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2 sm:justify-start">
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault()
                                void handleConfirmDelete()
                            }}
                            disabled={deleteUser.isPending}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {deleteUser.isPending ? 'در حال حذف...' : 'بله، حذف شود'}
                        </AlertDialogAction>
                        <AlertDialogCancel disabled={deleteUser.isPending}>
                            انصراف
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}