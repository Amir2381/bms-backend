import { NavLink } from 'react-router-dom'
import {
    Bell,
    Building2,
    LayoutDashboard,
    LineChart,
    ScrollText,
    Settings,
    ShoppingCart,
    Sparkles,
    UserCog,
    Users,
    Package,
    Tags,
    Upload,
    type LucideIcon,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/utils'

interface NavItem {
    name: string
    href: string
    icon: LucideIcon
    adminOnly?: boolean
}

const navItems: NavItem[] = [
    { name: 'داشبورد', href: '/', icon: LayoutDashboard },
    { name: 'تحلیل‌های پیشرفته', href: '/analytics', icon: LineChart },
    { name: 'دستیار هوشمند', href: '/ai-assistant', icon: Sparkles },
    { name: 'فروش‌ها', href: '/sales', icon: ShoppingCart },
    { name: 'محصولات', href: '/products', icon: Package },
    { name: 'دسته‌بندی‌ها', href: '/categories', icon: Tags, adminOnly: true },
    { name: 'شعب', href: '/branches', icon: Building2, adminOnly: true },
    { name: 'مدیریت کاربران', href: '/users', icon: UserCog, adminOnly: true },
    { name: 'مشتریان', href: '/customers', icon: Users },
    { name: 'ورود داده (Excel/CSV)', href: '/import', icon: Upload, adminOnly: true },
    { name: 'هشدارهای سیستم', href: '/alerts', icon: Bell, adminOnly: true },
    { name: 'گزارش ممیزی', href: '/audit-logs', icon: ScrollText, adminOnly: true },
    { name: 'تنظیمات و سلامت سیستم', href: '/settings', icon: Settings, adminOnly: true },
]

export const Sidebar = ({ className }: { className?: string }) => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    const visibleNavItems = navItems.filter((item) => !item.adminOnly || isAdmin)

    return (
        <aside className={cn('flex h-full w-64 flex-col border-l bg-card', className)}>
            <div className="flex h-16 items-center justify-center border-b px-6">
                <h2 className="text-lg font-bold tracking-tight text-primary">BMS System</h2>
            </div>
            <nav className="flex-1 overflow-y-auto space-y-1 p-4" dir="rtl">
                {visibleNavItems.map((item) => (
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
                        <item.icon className="h-4 w-4" />
                        {item.name}
                    </NavLink>
                ))}
            </nav>
        </aside>
    )
}