import {
    Activity,
    AlertCircle,
    CheckCircle2,
    Cpu,
    Database,
    Layers,
    RefreshCw,
    XCircle,
    type LucideIcon,
} from 'lucide-react'
import { useSystemHealth } from '@/hooks/useSystemHealth'
import { formatPersianDate } from '@/utils/format'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/utils'

interface SystemHealthTabProps {
    isActive: boolean
}

interface ServiceCardMeta {
    key: 'database' | 'redis' | 'celery'
    title: string
    subtitle: string
    description: string
    icon: LucideIcon
}

const SERVICE_CARDS: ServiceCardMeta[] = [
    {
        key: 'database',
        title: 'PostgreSQL',
        subtitle: 'پایگاه داده اصلی (Database)',
        description: 'ذخیره‌سازی تراکنش‌ها، محصولات، کاربران و گزارش‌های تحلیلی',
        icon: Database,
    },
    {
        key: 'redis',
        title: 'Redis',
        subtitle: 'حافظه کش و صف پیام (Cache & Broker)',
        description: 'مدیریت نشست‌های JWT، کش داشبورد و انتقال وظایف پس‌زمینه',
        icon: Layers,
    },
    {
        key: 'celery',
        title: 'Celery Worker',
        subtitle: 'پردازشگر پس‌زمینه (Background Worker)',
        description: 'تولید گزارش‌های اکسل/CSV، ارسال وب‌هوک‌ها و وظایف زمان‌بندی‌شده',
        icon: Cpu,
    },
]

const isServiceHealthy = (status: string | undefined): boolean => {
    return status?.toLowerCase() === 'healthy'
}

export const SystemHealthTab = ({ isActive }: SystemHealthTabProps) => {
    const {
        data,
        isLoading,
        isError,
        isFetching,
        dataUpdatedAt,
        refetch,
    } = useSystemHealth({ enabled: isActive })

    const overallHealthy = isServiceHealthy(data?.status)
    const lastCheckedLabel =
        dataUpdatedAt > 0
            ? formatPersianDate(new Date(dataUpdatedAt).toISOString(), true)
            : null

    return (
        <div className="space-y-6">
            <Card
                className={cn(
                    'shadow-sm',
                    !isLoading &&
                    !isError &&
                    (overallHealthy
                        ? 'border-emerald-200 bg-emerald-50/40'
                        : 'border-red-200 bg-red-50/40')
                )}
            >
                <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <div
                            className={cn(
                                'flex h-11 w-11 shrink-0 items-center justify-center rounded-full',
                                isLoading
                                    ? 'bg-slate-100 text-slate-500'
                                    : isError || !overallHealthy
                                        ? 'bg-red-100 text-red-600'
                                        : 'bg-emerald-100 text-emerald-600'
                            )}
                        >
                            {isLoading ? (
                                <Activity className="h-5 w-5 animate-pulse" />
                            ) : isError || !overallHealthy ? (
                                <XCircle className="h-6 w-6" />
                            ) : (
                                <CheckCircle2 className="h-6 w-6" />
                            )}
                        </div>

                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base font-bold text-slate-900">
                                    وضعیت کلی زیرساخت سیستم
                                </h3>
                                {!isLoading && !isError && (
                                    <Badge
                                        className={
                                            overallHealthy
                                                ? 'bg-emerald-600 text-white hover:bg-emerald-600'
                                                : 'bg-red-600 text-white hover:bg-red-600'
                                        }
                                    >
                                        {overallHealthy
                                            ? 'سالم و عملیاتی (Healthy)'
                                            : 'دارای اختلال (Unhealthy)'}
                                    </Badge>
                                )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {isLoading
                                    ? 'در حال بررسی وضعیت اتصال سرویس‌های زیرساخت...'
                                    : isError
                                        ? 'ارتباط با اندپوینت سلامت سرور برقرار نشد.'
                                        : lastCheckedLabel
                                            ? `آخرین بررسی: ${lastCheckedLabel}`
                                            : 'بررسی سلامت سرویس‌های پایگاه داده، کش و پردازشگر پس‌زمینه'}
                            </p>
                        </div>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void refetch()}
                        disabled={isFetching}
                        className="self-start bg-white sm:self-auto"
                    >
                        <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
                        بررسی مجدد
                    </Button>
                </CardContent>
            </Card>

            {isLoading ? (
                <div className="grid gap-4 md:grid-cols-3">
                    {[...Array(3)].map((_, index) => (
                        <Card key={index} className="shadow-sm">
                            <CardHeader className="space-y-2">
                                <Skeleton className="h-5 w-1/2" />
                                <Skeleton className="h-4 w-2/3" />
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Skeleton className="h-6 w-28" />
                                <Skeleton className="h-4 w-full" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : isError || !data ? (
                <div className="flex h-44 flex-col items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 text-sm text-red-600">
                    <AlertCircle className="h-6 w-6" />
                    <span>خطا در دریافت وضعیت سلامت سرویس‌ها از سرور.</span>
                </div>
            ) : (
                <div
                    className={cn(
                        'grid gap-4 md:grid-cols-3 transition-opacity',
                        isFetching ? 'opacity-75' : 'opacity-100'
                    )}
                >
                    {SERVICE_CARDS.map((service) => {
                        const rawStatus = data.services[service.key]
                        const healthy = isServiceHealthy(rawStatus)
                        const IconComponent = service.icon

                        return (
                            <Card
                                key={service.key}
                                className={cn(
                                    'shadow-sm',
                                    healthy ? 'border-emerald-200/80' : 'border-red-200'
                                )}
                            >
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-2.5">
                                            <div
                                                className={cn(
                                                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                                                    healthy
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-red-50 text-red-600'
                                                )}
                                            >
                                                <IconComponent className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <CardTitle className="text-base font-bold text-slate-900">
                                                    {service.title}
                                                </CardTitle>
                                                <CardDescription className="text-xs mt-0.5">
                                                    {service.subtitle}
                                                </CardDescription>
                                            </div>
                                        </div>

                                        <span
                                            className={cn(
                                                'mt-1 h-3 w-3 rounded-full shrink-0 ring-4',
                                                healthy
                                                    ? 'bg-emerald-500 ring-emerald-100'
                                                    : 'bg-red-500 ring-red-100'
                                            )}
                                        />
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge
                                            className={
                                                healthy
                                                    ? 'bg-emerald-600 text-white hover:bg-emerald-600'
                                                    : 'bg-red-600 text-white hover:bg-red-600'
                                            }
                                        >
                                            {healthy ? 'متصل و سالم' : 'قطع / دارای خطا'}
                                        </Badge>
                                        {!healthy && rawStatus && (
                                            <span
                                                dir="ltr"
                                                className="rounded bg-red-50 px-2 py-0.5 font-mono text-[11px] text-red-700 border border-red-200"
                                            >
                                                {rawStatus}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs leading-relaxed text-muted-foreground">
                                        {service.description}
                                    </p>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            )}
        </div>
    )
}