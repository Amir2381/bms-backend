import { useMemo, useState } from 'react'
import {
    Activity,
    ArrowUpDown,
    Banknote,
    Building2,
    Calendar,
    PackageCheck,
    RotateCcw,
    ShoppingCart,
    TrendingUp,
    UserCheck,
    BarChart3,
} from 'lucide-react'
import { useDashboardData } from '@/hooks/useDashboardData'
import {
    useCategoryPerformance,
    useProactiveInsights,
    useSalesTrends,
} from '@/hooks/useAnalytics'
import { useBranches } from '@/hooks/useBranches'
import { reportApi } from '@/services/reportApi'
import { useAuthStore } from '@/store/authStore'
import type { TrendPeriod } from '@/types/analytics'
import { formatCurrency, formatReadableRial, toNumber } from '@/utils/format'
import { ExportReportButton } from '@/components/ExportReportButton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { SalesChart } from './SalesChart'
import { TopProductsChart } from './TopProductsChart'
import { CategoryPieChart } from './CategoryPieChart'
import { ProactiveInsightsCard } from './ProactiveInsightsCard'

type DatePreset = '7d' | '30d' | '90d' | 'all' | 'custom'

const toIsoDate = (date: Date): string => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
}

const buildRangeFromDays = (days: number): { startDate: string; endDate: string } => {
    const end = new Date()
    const start = new Date()
    start.setDate(end.getDate() - days)
    return {
        startDate: toIsoDate(start),
        endDate: toIsoDate(end),
    }
}

const isLargeRialAmount = (value: number | string | null | undefined): boolean =>
    Math.abs(toNumber(value)) >= 10_000_000

const DATE_PRESETS: Array<{ key: Exclude<DatePreset, 'custom'>; label: string }> = [
    { key: '7d', label: '۷ روز گذشته' },
    { key: '30d', label: '۳۰ روز گذشته' },
    { key: '90d', label: '۹۰ روز گذشته' },
    { key: 'all', label: 'کل دوره' },
]

export const Dashboard = () => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    const [datePreset, setDatePreset] = useState<DatePreset>('all')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [selectedBranchId, setSelectedBranchId] = useState<string>('all')
    const [trendPeriod, setTrendPeriod] = useState<TrendPeriod>('daily')

    const isDateRangeValid = !startDate || !endDate || startDate <= endDate
    const branchIdParam =
        isAdmin && selectedBranchId !== 'all' ? Number(selectedBranchId) : undefined

    const baseFilters = useMemo(
        () => ({
            start_date: startDate || undefined,
            end_date: endDate || undefined,
            branch_id: branchIdParam,
        }),
        [startDate, endDate, branchIdParam]
    )

    const trendsFilters = useMemo(
        () => ({
            ...baseFilters,
            period: trendPeriod,
        }),
        [baseFilters, trendPeriod]
    )

    const insightsFilters = useMemo(
        () => ({
            branch_id: branchIdParam,
        }),
        [branchIdParam]
    )

    const { data: branches = [], isLoading: isBranchesLoading } = useBranches()

    const {
        data: dashboardData,
        isLoading: isDashboardLoading,
        isError: isDashboardError,
        isFetching: isDashboardFetching,
    } = useDashboardData(baseFilters, { enabled: isDateRangeValid })

    const {
        data: trendsData,
        isLoading: isTrendsLoading,
        isError: isTrendsError,
    } = useSalesTrends(trendsFilters, { enabled: isDateRangeValid })

    const {
        data: categoriesData,
        isLoading: isCategoriesLoading,
        isError: isCategoriesError,
    } = useCategoryPerformance(baseFilters, { enabled: isDateRangeValid })

    const {
        data: insightsData,
        isLoading: isInsightsLoading,
        isError: isInsightsError,
    } = useProactiveInsights(insightsFilters)

    const handleSelectPreset = (preset: Exclude<DatePreset, 'custom'>) => {
        setDatePreset(preset)
        if (preset === 'all') {
            setStartDate('')
            setEndDate('')
            return
        }

        const days = preset === '7d' ? 7 : preset === '30d' ? 30 : 90
        const range = buildRangeFromDays(days)
        setStartDate(range.startDate)
        setEndDate(range.endDate)
    }

    const handleStartDateChange = (value: string) => {
        setStartDate(value)
        setDatePreset(value || endDate ? 'custom' : 'all')
    }

    const handleEndDateChange = (value: string) => {
        setEndDate(value)
        setDatePreset(startDate || value ? 'custom' : 'all')
    }

    const handleResetFilters = () => {
        setDatePreset('all')
        setStartDate('')
        setEndDate('')
        setSelectedBranchId('all')
        setTrendPeriod('daily')
    }

    const hasActiveFilters =
        datePreset !== 'all' ||
        Boolean(startDate) ||
        Boolean(endDate) ||
        selectedBranchId !== 'all'

    const metrics = dashboardData?.metrics
    const topProducts = dashboardData?.top_products.products ?? []
    const trendsList = trendsData?.trends ?? []
    const categoriesList = categoriesData?.categories ?? []
    const insightsList = insightsData?.insights ?? []

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                        داشبورد تحلیلی فروش
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                        نمای کلی شاخص‌های مالی، روند درآمد، عملکرد دسته‌بندی‌ها و هشدارهای هوشمند
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                    {hasActiveFilters && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleResetFilters}
                        >
                            <RotateCcw className="h-4 w-4" />
                            بازنشانی فیلترها
                        </Button>
                    )}
                    <ExportReportButton
                        label="خروجی اکسل داشبورد"
                        disabled={!isDateRangeValid}
                        singleAction={{
                            trigger: () => reportApi.triggerDashboardExport(baseFilters),
                            fallbackFilename: 'dashboard_report.xlsx',
                            loadingLabel: 'در حال آماده‌سازی اکسل داشبورد...',
                        }}
                    />
                </div>
            </div>

            <Card className="shadow-sm">
                <CardContent className="p-4 space-y-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div className="space-y-2">
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                                <Calendar className="h-3.5 w-3.5" />
                                بازه زمانی سریع
                            </span>
                            <div className="flex flex-wrap gap-2">
                                {DATE_PRESETS.map((preset) => (
                                    <Button
                                        key={preset.key}
                                        type="button"
                                        size="sm"
                                        variant={datePreset === preset.key ? 'default' : 'outline'}
                                        onClick={() => handleSelectPreset(preset.key)}
                                    >
                                        {preset.label}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:items-end">
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="dashboard-start-date"
                                    className="block text-xs font-medium text-slate-600"
                                >
                                    از تاریخ
                                </label>
                                <Input
                                    id="dashboard-start-date"
                                    type="date"
                                    dir="ltr"
                                    value={startDate}
                                    onChange={(e) => handleStartDateChange(e.target.value)}
                                    className="w-full lg:w-[165px]"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="dashboard-end-date"
                                    className="block text-xs font-medium text-slate-600"
                                >
                                    تا تاریخ
                                </label>
                                <Input
                                    id="dashboard-end-date"
                                    type="date"
                                    dir="ltr"
                                    value={endDate}
                                    onChange={(e) => handleEndDateChange(e.target.value)}
                                    className="w-full lg:w-[165px]"
                                />
                            </div>

                            {isAdmin && (
                                <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
                                    <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                                        <Building2 className="h-3.5 w-3.5" />
                                        شعبه
                                    </span>
                                    <Select
                                        dir="rtl"
                                        disabled={isBranchesLoading}
                                        value={selectedBranchId}
                                        onValueChange={setSelectedBranchId}
                                    >
                                        <SelectTrigger className="w-full lg:w-[190px]">
                                            <SelectValue placeholder="انتخاب شعبه" />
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
                                </div>
                            )}
                        </div>
                    </div>

                    {!isDateRangeValid && (
                        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                            تاریخ شروع نمی‌تواند بزرگ‌تر از تاریخ پایان باشد. لطفاً بازه زمانی را اصلاح کنید.
                        </div>
                    )}
                </CardContent>
            </Card>

            {isDashboardError ? (
                <div className="flex h-48 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600">
                    خطا در دریافت اطلاعات داشبورد. لطفاً ارتباط با سرور را بررسی کنید.
                </div>
            ) : isDashboardLoading || !metrics ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[...Array(8)].map((_, i) => (
                        <Card key={i}>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <Skeleton className="h-4 w-1/2" />
                                <Skeleton className="h-4 w-4 rounded-full" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-8 w-3/4 mb-2" />
                                <Skeleton className="h-3 w-1/2" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <div
                    className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-4 transition-opacity ${isDashboardFetching ? 'opacity-75' : 'opacity-100'
                        }`}
                >
                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">فروش کل</CardTitle>
                            <Banknote className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div
                                className="text-xl font-bold tabular-nums"
                                title={formatCurrency(metrics.total_sales)}
                            >
                                {formatReadableRial(metrics.total_sales)}
                            </div>
                            {isLargeRialAmount(metrics.total_sales) && (
                                <p className="text-[11px] text-muted-foreground mt-1 tabular-nums truncate">
                                    {formatCurrency(metrics.total_sales)}
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">سود خالص</CardTitle>
                            <TrendingUp className="h-4 w-4 text-emerald-600" />
                        </CardHeader>
                        <CardContent>
                            <div
                                className="text-xl font-bold text-emerald-600 tabular-nums"
                                title={formatCurrency(metrics.total_profit)}
                            >
                                {formatReadableRial(metrics.total_profit)}
                            </div>
                            {isLargeRialAmount(metrics.total_profit) && (
                                <p className="text-[11px] text-muted-foreground mt-1 tabular-nums truncate">
                                    {formatCurrency(metrics.total_profit)}
                                </p>
                            )}
                            <p className="text-xs text-muted-foreground mt-1">
                                حاشیه سود:{' '}
                                {toNumber(metrics.profit_margin).toLocaleString('en-US', {
                                    maximumFractionDigits: 2,
                                })}
                                %
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">تعداد تراکنش‌ها</CardTitle>
                            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-xl font-bold tabular-nums">
                                {toNumber(metrics.total_transactions).toLocaleString('en-US')}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">میانگین ارزش سفارش</CardTitle>
                            <Activity className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div
                                className="text-xl font-bold tabular-nums"
                                title={formatCurrency(metrics.average_order_value)}
                            >
                                {formatReadableRial(metrics.average_order_value)}
                            </div>
                            {isLargeRialAmount(metrics.average_order_value) && (
                                <p className="text-[11px] text-muted-foreground mt-1 tabular-nums truncate">
                                    {formatCurrency(metrics.average_order_value)}
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">میانگین فروش روزانه</CardTitle>
                            <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div
                                className="text-xl font-bold tabular-nums"
                                title={formatCurrency(metrics.average_daily_sales)}
                            >
                                {formatReadableRial(metrics.average_daily_sales)}
                            </div>
                            {isLargeRialAmount(metrics.average_daily_sales) && (
                                <p className="text-[11px] text-muted-foreground mt-1 tabular-nums truncate">
                                    {formatCurrency(metrics.average_daily_sales)}
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">تعداد کالای فروخته‌شده</CardTitle>
                            <PackageCheck className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-xl font-bold tabular-nums">
                                {toNumber(metrics.sold_products_count).toLocaleString('en-US')}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">بیشترین / کمترین فاکتور</CardTitle>
                            <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-sm">
                                <span className="text-xs text-muted-foreground shrink-0">بیشترین:</span>
                                <span
                                    className="font-bold text-slate-900 tabular-nums text-left truncate"
                                    title={
                                        metrics.highest_sale !== null
                                            ? formatCurrency(metrics.highest_sale)
                                            : undefined
                                    }
                                >
                                    {metrics.highest_sale !== null
                                        ? formatReadableRial(metrics.highest_sale)
                                        : '-'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 text-sm">
                                <span className="text-xs text-muted-foreground shrink-0">کمترین:</span>
                                <span
                                    className="font-semibold text-slate-700 tabular-nums text-left truncate"
                                    title={
                                        metrics.lowest_sale !== null
                                            ? formatCurrency(metrics.lowest_sale)
                                            : undefined
                                    }
                                >
                                    {metrics.lowest_sale !== null
                                        ? formatReadableRial(metrics.lowest_sale)
                                        : '-'}
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">میانگین CLV مشتری</CardTitle>
                            <UserCheck className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div
                                className="text-xl font-bold tabular-nums"
                                title={formatCurrency(metrics.average_clv)}
                            >
                                {formatReadableRial(metrics.average_clv)}
                            </div>
                            {isLargeRialAmount(metrics.average_clv) && (
                                <p className="text-[11px] text-muted-foreground mt-1 tabular-nums truncate">
                                    {formatCurrency(metrics.average_clv)}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
                <SalesChart
                    data={trendsList}
                    period={trendPeriod}
                    onPeriodChange={setTrendPeriod}
                    isLoading={isTrendsLoading}
                    isError={isTrendsError}
                />
                <TopProductsChart data={topProducts} isLoading={isDashboardLoading} />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <CategoryPieChart
                    data={categoriesList}
                    isLoading={isCategoriesLoading}
                    isError={isCategoriesError}
                />
                <ProactiveInsightsCard
                    insights={insightsList}
                    isLoading={isInsightsLoading}
                    isError={isInsightsError}
                />
            </div>
        </div>
    )
}