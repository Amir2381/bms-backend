import { useMemo, useState } from 'react'
import {
    AlertCircle,
    Building2,
    Package,
    Search,
    ShoppingBag,
    Sparkles,
    X,
} from 'lucide-react'
import { useCrossSelling } from '@/hooks/useAnalytics'
import { useBranches } from '@/hooks/useBranches'
import { useAuthStore } from '@/store/authStore'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'

interface CrossSellingTabProps {
    isActive: boolean
}

const LIMIT_OPTIONS = [3, 5, 10] as const

export const CrossSellingTab = ({ isActive }: CrossSellingTabProps) => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    const [limitPerProduct, setLimitPerProduct] = useState<number>(3)
    const [selectedBranchId, setSelectedBranchId] = useState<string>('all')
    const [search, setSearch] = useState('')

    const { data: branches = [], isLoading: isBranchesLoading } = useBranches()

    const queryParams = useMemo(
        () => ({
            limit_per_product: limitPerProduct,
            branch_id:
                isAdmin && selectedBranchId !== 'all'
                    ? Number(selectedBranchId)
                    : undefined,
        }),
        [limitPerProduct, isAdmin, selectedBranchId]
    )

    const { data, isLoading, isError, isFetching } = useCrossSelling(queryParams, {
        enabled: isActive,
    })

    const items = useMemo(() => data?.items ?? [], [data])

    const filteredItems = useMemo(() => {
        const query = search.trim().toLowerCase()
        if (!query) return items

        return items.filter((item) => {
            if (item.product_name.toLowerCase().includes(query)) {
                return true
            }
            return item.recommendations.some((rec) =>
                rec.product_name.toLowerCase().includes(query)
            )
        })
    }, [items, search])

    const totalRecommendations = useMemo(
        () =>
            filteredItems.reduce((sum, item) => sum + item.recommendations.length, 0),
        [filteredItems]
    )

    return (
        <div className="space-y-6">
            <Card className="shadow-sm">
                <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative flex-1 max-w-md">
                        <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="جستجوی محصول اصلی یا محصول مکمل..."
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

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-slate-600">
                                حداکثر پیشنهاد هر کالا:
                            </span>
                            <div className="flex items-center gap-1.5">
                                {LIMIT_OPTIONS.map((limit) => (
                                    <Button
                                        key={limit}
                                        type="button"
                                        size="sm"
                                        variant={
                                            limitPerProduct === limit ? 'default' : 'outline'
                                        }
                                        onClick={() => setLimitPerProduct(limit)}
                                    >
                                        {limit} مورد
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {isAdmin && (
                            <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                                <Select
                                    dir="rtl"
                                    disabled={isBranchesLoading}
                                    value={selectedBranchId}
                                    onValueChange={setSelectedBranchId}
                                >
                                    <SelectTrigger className="w-[180px] bg-white">
                                        <SelectValue placeholder="انتخاب شعبه" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">همه شعب</SelectItem>
                                        {branches.map((branch) => (
                                            <SelectItem
                                                key={branch.id}
                                                value={String(branch.id)}
                                            >
                                                {branch.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {!isLoading && !isError && items.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                    <span>
                        {search.trim()
                            ? `نمایش ${filteredItems.length} از ${items.length} محصول دارای الگوی خرید مشترک`
                            : `شناسایی ${items.length} محصول با مجموع ${totalRecommendations} پیشنهاد فروش مکمل`}
                    </span>
                    <span className="text-xs">
                        مناسب برای چیدمان قفسه و طراحی بسته‌های ترکیبی (Bundle)
                    </span>
                </div>
            )}

            {isLoading ? (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {[...Array(6)].map((_, index) => (
                        <Card key={index} className="shadow-sm">
                            <CardHeader className="pb-3">
                                <Skeleton className="h-5 w-2/3" />
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Skeleton className="h-7 w-full" />
                                <Skeleton className="h-7 w-4/5" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : isError ? (
                <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 text-sm text-red-600">
                    <AlertCircle className="h-6 w-6" />
                    <span>خطا در دریافت داده‌های تحلیل سبد خرید (Cross-Selling).</span>
                </div>
            ) : filteredItems.length === 0 ? (
                <div className="flex h-56 flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-slate-50/70 px-6 text-center">
                    <ShoppingBag className="h-8 w-8 text-slate-400" />
                    <p className="text-sm font-semibold text-slate-700">
                        {search.trim()
                            ? 'محصولی مطابق با جستجوی شما یافت نشد'
                            : 'هنوز الگوی خرید مشترکی شناسایی نشده است'}
                    </p>
                    <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                        {search.trim()
                            ? 'عبارت جستجو را تغییر دهید یا فیلتر را پاک کنید.'
                            : 'برای استخراج پیشنهادهای فروش مکمل، لازم است فاکتورهایی شامل حداقل دو کالای متفاوت در سیستم ثبت شده باشد.'}
                    </p>
                </div>
            ) : (
                <div
                    className={`grid gap-4 md:grid-cols-2 xl:grid-cols-3 transition-opacity ${isFetching ? 'opacity-75' : 'opacity-100'
                        }`}
                >
                    {filteredItems.map((item) => (
                        <Card
                            key={item.product_id}
                            className="shadow-sm hover:shadow-md transition-shadow"
                        >
                            <CardHeader className="pb-3 border-b bg-slate-50/50">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                            <Package className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-base font-bold text-slate-900 truncate">
                                            {item.product_name}
                                        </CardTitle>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        dir="ltr"
                                        className="font-mono text-[11px] shrink-0"
                                    >
                                        #{item.product_id}
                                    </Badge>
                                </div>
                            </CardHeader>

                            <CardContent className="pt-4 space-y-3">
                                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                    <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                                    <span>معمولاً همراه با این کالاها خریداری می‌شود:</span>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    {item.recommendations.map((rec) => (
                                        <Badge
                                            key={`${item.product_id}-${rec.product_id}`}
                                            variant="secondary"
                                            className="gap-1.5 border border-violet-200/80 bg-violet-50/70 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-violet-100/70"
                                        >
                                            <span>{rec.product_name}</span>
                                            <span className="rounded-full bg-violet-600 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                                                {rec.frequency.toLocaleString('en-US')} بار
                                            </span>
                                        </Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}