import { NavLink } from 'react-router-dom'
import {
    Bell,
    Building2,
    LayoutDashboard,
    LineChart,
    Package,
    ScrollText,
    Settings,
    ShoppingCart,
    Sparkles,
    Tags,
    Upload,
    UserCog,
    Users,
    type LucideIcon,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/utils'

interface NavItem {
    name: string
    href: string
    icon: LucideIcon
}

interface NavGroup {
    title: string
    adminOnly?: boolean
    items: NavItem[]
}

const navGroups: NavGroup[] = [
    {
        title: 'بخش اصلی',
        items: [
            { name: 'داشبورد', href: '/', icon: LayoutDashboard },
            { name: 'فروش‌ها', href: '/sales', icon: ShoppingCart },
            { name: 'محصولات', href: '/products', icon: Package },
            { name: 'مشتریان', href: '/customers', icon: Users },
            { name: 'تحلیل‌های پیشرفته', href: '/analytics', icon: LineChart },
            { name: 'دستیار هوشمند', href: '/ai-assistant', icon: Sparkles },
        ],
    },
    {
        title: 'مدیریت سیستم',
        adminOnly: true,
        items: [
            { name: 'دسته‌بندی‌ها', href: '/categories', icon: Tags },
            { name: 'ورود داده (Excel/CSV)', href: '/import', icon: Upload },
            { name: 'هشدارهای سیستم', href: '/alerts', icon: Bell },
            { name: 'شعب', href: '/branches', icon: Building2 },
            { name: 'کاربران', href: '/users', icon: UserCog },
            { name: 'گزارش ممیزی', href: '/audit-logs', icon: ScrollText },
            { name: 'تنظیمات و سلامت سیستم', href: '/settings', icon: Settings },
        ],
    },
]

export const Sidebar = ({ className }: { className?: string }) => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    const visibleGroups = navGroups.filter((group) => !group.adminOnly || isAdmin)

    return (
        <aside className={cn('flex h-full w-64 flex-col border-l bg-card', className)}>
            <div className="flex h-16 shrink-0 items-center justify-center border-b px-6">
                <h2 className="text-lg font-bold tracking-tight text-primary">BMS System</h2>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-5" dir="rtl">
                {visibleGroups.map((group, groupIndex) => (
                    <div
                        key={group.title}
                        className={cn(
                            'space-y-1',
                            groupIndex > 0 && 'border-t border-border/70 pt-4'
                        )}
                    >
                        <p className="px-3 pb-1 text-[11px] font-semibold text-muted-foreground/80">
                            {group.title}
                        </p>
                        {group.items.map((item) => (
                            <NavLink
                                key={item.href}
                                to={item.href}
                                end={item.href === '/'}
                                className={({ isActive }) =>
                                    cn(
                                        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                        isActive
                                            ? 'bg-primary/10 text-primary'
                                            : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                                    )
                                }
                            >
                                <item.icon className="h-4 w-4 shrink-0" />
                                <span className="truncate">{item.name}</span>
                            </NavLink>
                        ))}
                    </div>
                ))}
            </nav>
        </aside>
    )
}