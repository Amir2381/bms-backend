import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import {
    AlertOctagon,
    AlertTriangle,
    Bell,
    Check,
    Info,
    LogOut,
    Menu,
    RefreshCw,
    ShieldAlert,
    User as UserIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/authStore'
import { useGetAlerts, useMarkAlertAsRead } from '@/hooks/useAlerts'
import { useBranches } from '@/hooks/useBranches'
import api from '@/services/api'
import type { SystemAlertType } from '@/types/alert'
import { formatPersianDate } from '@/utils/format'
import { getApiErrorMessage } from '@/utils/error'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Sidebar } from './Sidebar'

const getAlertBadgeMeta = (type: SystemAlertType) => {
    switch (type.toUpperCase()) {
        case 'CRITICAL':
            return {
                label: 'بحرانی',
                badgeClass: 'bg-red-600 text-white hover:bg-red-600',
                icon: AlertOctagon,
                iconClass: 'text-red-600',
            }
        case 'WARNING':
            return {
                label: 'هشدار',
                badgeClass: 'bg-amber-500 text-white hover:bg-amber-500',
                icon: AlertTriangle,
                iconClass: 'text-amber-600',
            }
        default:
            return {
                label: type,
                badgeClass: 'bg-blue-600 text-white hover:bg-blue-600',
                icon: Info,
                iconClass: 'text-blue-600',
            }
    }
}

export const Topbar = () => {
    const user = useAuthStore((state) => state.user)
    const logout = useAuthStore((state) => state.logout)
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const isAdmin = user?.role === 'ADMIN'
    const [alertsOpen, setAlertsOpen] = useState(false)
    const [userMenuOpen, setUserMenuOpen] = useState(false)
    const [markingId, setMarkingId] = useState<number | null>(null)
    const [logoutAllOpen, setLogoutAllOpen] = useState(false)
    const [isLoggingOutAll, setIsLoggingOutAll] = useState(false)

    const { data: branches = [] } = useBranches()
    const {
        data: unreadAlerts = [],
        isFetching: isAlertsFetching,
        refetch: refetchAlerts,
    } = useGetAlerts(true, {
        refetchInterval: 60_000,
    })

    const markAsRead = useMarkAlertAsRead()

    const branchDisplayName = useMemo(() => {
        if (!user) return ''
        const found = branches.find((branch) => branch.id === user.branch_id)
        return found ? found.name : `شعبه ${user.branch_id}`
    }, [branches, user])

    const unreadCount = unreadAlerts.length
    const recentUnreadAlerts = unreadAlerts.slice(0, 5)

    const handleMarkAsRead = async (alertId: number) => {
        setMarkingId(alertId)
        try {
            await markAsRead.mutateAsync(alertId)
            toast.success('هشدار به‌عنوان خوانده‌شده ثبت شد')
        } catch (error) {
            toast.error(getApiErrorMessage(error, 'خطا در به‌روزرسانی وضعیت هشدار'))
        } finally {
            setMarkingId(null)
        }
    }

    const handleViewAllAlerts = () => {
        setAlertsOpen(false)
        navigate('/alerts')
    }

    const handleOpenLogoutAll = () => {
        setUserMenuOpen(false)
        window.requestAnimationFrame(() => {
            setLogoutAllOpen(true)
        })
    }

    const handleLogout = async () => {
        setUserMenuOpen(false)
        try {
            const refreshToken = localStorage.getItem('refresh_token')
            await api.post('/auth/logout', { refresh_token: refreshToken || null })
        } catch (error) {
            console.error('Logout failed on server', error)
        } finally {
            toast.info('از سیستم خارج شدید')
            window.requestAnimationFrame(() => {
                queryClient.clear()
                logout()
                navigate('/login')
            })
        }
    }

    const handleConfirmLogoutAll = async () => {
        setIsLoggingOutAll(true)
        try {
            await api.post('/auth/logout-all')
            setLogoutAllOpen(false)
            setUserMenuOpen(false)
            setIsLoggingOutAll(false)
            toast.success('از تمامی دستگاه‌ها با موفقیت خارج شدید')
            window.requestAnimationFrame(() => {
                queryClient.clear()
                logout()
                navigate('/login')
            })
        } catch (error) {
            setIsLoggingOutAll(false)
            toast.error(
                getApiErrorMessage(error, 'خطا در خروج از همه دستگاه‌ها. لطفاً دوباره تلاش کنید.')
            )
        }
    }

    return (
        <header className="flex h-16 items-center justify-between border-b bg-card px-6">
            <div className="flex items-center md:hidden">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="md:hidden">
                            <Menu className="h-5 w-5" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-64 p-0">
                        <Sidebar className="w-full border-none" />
                    </SheetContent>
                </Sheet>
            </div>

            <div className="hidden md:block"></div>

            <div className="flex items-center gap-3" dir="rtl">
                {isAdmin && (
                    <Popover open={alertsOpen} onOpenChange={setAlertsOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="relative h-10 w-10 rounded-full"
                                aria-label="هشدارهای سیستم"
                            >
                                <Bell className="h-5 w-5 text-slate-700" />
                                {unreadCount > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white shadow-sm">
                                        {unreadCount > 99 ? '99+' : unreadCount}
                                    </span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent
                            align="end"
                            className="w-80 sm:w-96 p-0"
                            dir="rtl"
                        >
                            <div className="flex items-center justify-between border-b px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-bold text-slate-900">
                                        هشدارهای خوانده‌نشده
                                    </h4>
                                    {unreadCount > 0 && (
                                        <Badge variant="destructive" className="text-[11px]">
                                            {unreadCount}
                                        </Badge>
                                    )}
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-7 w-7 text-slate-500 hover:text-slate-800"
                                    onClick={() => void refetchAlerts()}
                                    disabled={isAlertsFetching}
                                    title="به‌روزرسانی"
                                >
                                    <RefreshCw
                                        className={`h-3.5 w-3.5 ${isAlertsFetching ? 'animate-spin' : ''
                                            }`}
                                    />
                                </Button>
                            </div>

                            {recentUnreadAlerts.length === 0 ? (
                                <div className="px-4 py-8 text-center text-xs text-muted-foreground">
                                    هیچ هشدار خوانده‌نشده‌ای وجود ندارد.
                                </div>
                            ) : (
                                <div className="max-h-80 divide-y overflow-y-auto">
                                    {recentUnreadAlerts.map((alert) => {
                                        const meta = getAlertBadgeMeta(alert.type)
                                        const IconComponent = meta.icon
                                        const isMarkingThis =
                                            markingId === alert.id && markAsRead.isPending

                                        return (
                                            <div
                                                key={alert.id}
                                                className="flex items-start gap-2.5 px-4 py-3 hover:bg-slate-50/80 transition-colors"
                                            >
                                                <IconComponent
                                                    className={`h-4 w-4 shrink-0 mt-1 ${meta.iconClass}`}
                                                />
                                                <div className="min-w-0 flex-1 space-y-1">
                                                    <div className="flex items-center gap-2">
                                                        <Badge
                                                            className={`text-[10px] px-2 py-0 ${meta.badgeClass}`}
                                                        >
                                                            {meta.label}
                                                        </Badge>
                                                        <span className="text-[11px] text-muted-foreground">
                                                            {formatPersianDate(
                                                                alert.created_at,
                                                                true
                                                            )}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs leading-relaxed text-slate-800 break-words">
                                                        {alert.message}
                                                    </p>
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-7 w-7 shrink-0 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                                                    disabled={isMarkingThis}
                                                    onClick={() =>
                                                        void handleMarkAsRead(alert.id)
                                                    }
                                                    title="علامت‌گذاری به‌عنوان خوانده‌شده"
                                                >
                                                    <Check className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}

                            <div className="border-t p-2">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="w-full text-xs font-medium text-primary hover:text-primary"
                                    onClick={handleViewAllAlerts}
                                >
                                    مشاهده همه هشدارها
                                </Button>
                            </div>
                        </PopoverContent>
                    </Popover>
                )}

                <div className="hidden text-left md:block">
                    <p className="text-sm font-medium leading-none">{user?.full_name}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                        {user?.role === 'ADMIN' ? 'مدیر سیستم' : 'فروشنده'} | {branchDisplayName}
                    </p>
                </div>

                <DropdownMenu
                    dir="rtl"
                    modal={false}
                    open={userMenuOpen}
                    onOpenChange={setUserMenuOpen}
                >
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                            <Avatar className="h-10 w-10">
                                <AvatarFallback className="bg-primary/10 text-primary">
                                    <UserIcon className="h-5 w-5" />
                                </AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-60" align="end">
                        <DropdownMenuLabel className="font-normal">
                            <div className="flex flex-col space-y-1">
                                <p className="text-sm font-medium leading-none">{user?.full_name}</p>
                                <p className="text-xs leading-none text-muted-foreground">
                                    {user?.email}
                                </p>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onSelect={(e) => {
                                e.preventDefault()
                                handleOpenLogoutAll()
                            }}
                            className="text-amber-700 focus:text-amber-700 focus:bg-amber-50 cursor-pointer"
                        >
                            <ShieldAlert className="h-4 w-4" />
                            <span>خروج از همه دستگاه‌ها</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onSelect={(e) => {
                                e.preventDefault()
                                void handleLogout()
                            }}
                            className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer"
                        >
                            <LogOut className="h-4 w-4" />
                            <span>خروج از سیستم</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <AlertDialog
                open={logoutAllOpen}
                onOpenChange={(open) => {
                    if (!isLoggingOutAll) {
                        setLogoutAllOpen(open)
                    }
                }}
            >
                <AlertDialogContent dir="rtl">
                    <AlertDialogHeader className="text-right sm:text-right">
                        <AlertDialogTitle>خروج از همه دستگاه‌ها</AlertDialogTitle>
                        <AlertDialogDescription>
                            آیا مطمئن هستید؟ با تایید این گزینه، نشست فعال شما در این مرورگر و تمام دستگاه‌های دیگر بلافاصله مسدود شده و نیاز به ورود مجدد خواهد بود.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2 sm:justify-start">
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault()
                                void handleConfirmLogoutAll()
                            }}
                            disabled={isLoggingOutAll}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {isLoggingOutAll ? 'در حال خروج...' : 'بله، خروج از همه دستگاه‌ها'}
                        </AlertDialogAction>
                        <AlertDialogCancel disabled={isLoggingOutAll}>
                            انصراف
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </header>
    )
}