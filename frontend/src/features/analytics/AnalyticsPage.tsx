import { useMemo, useState } from 'react'
import {
    Building2,
    PackageX,
    ShoppingBag,
    TrendingUp,
    UserCheck,
    Users,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { reportApi } from '@/services/reportApi'
import {
    ExportReportButton,
    type ExportMenuOption,
} from '@/components/ExportReportButton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ForecastTab } from './ForecastTab'
import { RfmTab } from './RfmTab'
import { CrossSellingTab } from './CrossSellingTab'
import { InventoryRunRateTab } from './InventoryRunRateTab'
import { BranchComparisonTab } from './BranchComparisonTab'
import { SalespersonsTab } from './SalespersonsTab'

type AnalyticsTab =
    | 'forecast'
    | 'rfm'
    | 'cross-selling'
    | 'inventory'
    | 'branches'
    | 'salespersons'

export const AnalyticsPage = () => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    const [activeTab, setActiveTab] = useState<AnalyticsTab>('forecast')

    const safeActiveTab: AnalyticsTab =
        !isAdmin && (activeTab === 'branches' || activeTab === 'salespersons')
            ? 'forecast'
            : activeTab

    const exportOptions = useMemo<ExportMenuOption[]>(
        () => [
            {
                id: 'trends-excel',
                group: 'گزارش روند فروش',
                label: 'روند فروش (Excel)',
                format: 'excel',
                fallbackFilename: 'sales_trends_report.xlsx',
                loadingLabel: 'در حال آماده‌سازی گزارش اکسل روند فروش...',
                trigger: () =>
                    reportApi.triggerTrendsExport({
                        period: 'daily',
                        export_format: 'excel',
                    }),
            },
            {
                id: 'trends-csv',
                group: 'گزارش روند فروش',
                label: 'روند فروش (CSV)',
                format: 'csv',
                fallbackFilename: 'sales_trends_report.csv',
                loadingLabel: 'در حال آماده‌سازی فایل CSV روند فروش...',
                trigger: () =>
                    reportApi.triggerTrendsExport({
                        period: 'daily',
                        export_format: 'csv',
                    }),
            },
            {
                id: 'products-excel',
                group: 'عملکرد محصولات',
                label: 'عملکرد محصولات (Excel)',
                format: 'excel',
                fallbackFilename: 'products_performance_report.xlsx',
                loadingLabel: 'در حال آماده‌سازی گزارش اکسل محصولات...',
                trigger: () =>
                    reportApi.triggerProductsPerformanceExport({
                        limit: 100,
                        export_format: 'excel',
                    }),
            },
            {
                id: 'products-csv',
                group: 'عملکرد محصولات',
                label: 'عملکرد محصولات (CSV)',
                format: 'csv',
                fallbackFilename: 'products_performance_report.csv',
                loadingLabel: 'در حال آماده‌سازی فایل CSV محصولات...',
                trigger: () =>
                    reportApi.triggerProductsPerformanceExport({
                        limit: 100,
                        export_format: 'csv',
                    }),
            },
            {
                id: 'categories-excel',
                group: 'عملکرد دسته‌بندی‌ها',
                label: 'عملکرد دسته‌بندی‌ها (Excel)',
                format: 'excel',
                fallbackFilename: 'categories_performance_report.xlsx',
                loadingLabel: 'در حال آماده‌سازی گزارش اکسل دسته‌بندی‌ها...',
                trigger: () =>
                    reportApi.triggerCategoriesPerformanceExport({
                        limit: 100,
                        export_format: 'excel',
                    }),
            },
            {
                id: 'categories-csv',
                group: 'عملکرد دسته‌بندی‌ها',
                label: 'عملکرد دسته‌بندی‌ها (CSV)',
                format: 'csv',
                fallbackFilename: 'categories_performance_report.csv',
                loadingLabel: 'در حال آماده‌سازی فایل CSV دسته‌بندی‌ها...',
                trigger: () =>
                    reportApi.triggerCategoriesPerformanceExport({
                        limit: 100,
                        export_format: 'csv',
                    }),
            },
        ],
        []
    )

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                        تحلیل‌های پیشرفته (BI)
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                        پیش‌بینی فروش، بخش‌بندی مشتریان (RFM)، تحلیل سبد خرید و پیش‌بینی اتمام موجودی
                        {isAdmin ? '، مقایسه شعب و ارزیابی عملکرد فروشندگان' : ''}
                    </p>
                </div>
                <div className="self-start sm:self-auto">
                    <ExportReportButton label="خروجی گزارش‌ها" options={exportOptions} />
                </div>
            </div>

            <Tabs
                dir="rtl"
                value={safeActiveTab}
                onValueChange={(value) => setActiveTab(value as AnalyticsTab)}
                className="space-y-6"
            >
                <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-slate-200/70 p-1 sm:w-fit">
                    <TabsTrigger value="forecast" className="gap-2">
                        <TrendingUp className="h-4 w-4" />
                        پیش‌بینی فروش
                    </TabsTrigger>

                    <TabsTrigger value="rfm" className="gap-2">
                        <Users className="h-4 w-4" />
                        بخش‌بندی مشتریان (RFM)
                    </TabsTrigger>

                    <TabsTrigger value="cross-selling" className="gap-2">
                        <ShoppingBag className="h-4 w-4" />
                        تحلیل سبد خرید
                    </TabsTrigger>

                    <TabsTrigger value="inventory" className="gap-2">
                        <PackageX className="h-4 w-4" />
                        پیش‌بینی اتمام موجودی
                    </TabsTrigger>

                    {isAdmin && (
                        <>
                            <TabsTrigger value="branches" className="gap-2">
                                <Building2 className="h-4 w-4" />
                                مقایسه شعب
                            </TabsTrigger>

                            <TabsTrigger value="salespersons" className="gap-2">
                                <UserCheck className="h-4 w-4" />
                                عملکرد فروشندگان
                            </TabsTrigger>
                        </>
                    )}
                </TabsList>

                <TabsContent value="forecast" className="mt-0">
                    <ForecastTab isActive={safeActiveTab === 'forecast'} />
                </TabsContent>

                <TabsContent value="rfm" className="mt-0">
                    <RfmTab isActive={safeActiveTab === 'rfm'} />
                </TabsContent>

                <TabsContent value="cross-selling" className="mt-0">
                    <CrossSellingTab isActive={safeActiveTab === 'cross-selling'} />
                </TabsContent>

                <TabsContent value="inventory" className="mt-0">
                    <InventoryRunRateTab isActive={safeActiveTab === 'inventory'} />
                </TabsContent>

                {isAdmin && (
                    <>
                        <TabsContent value="branches" className="mt-0">
                            <BranchComparisonTab isActive={safeActiveTab === 'branches'} />
                        </TabsContent>

                        <TabsContent value="salespersons" className="mt-0">
                            <SalespersonsTab isActive={safeActiveTab === 'salespersons'} />
                        </TabsContent>
                    </>
                )}
            </Tabs>
        </div>
    )
}