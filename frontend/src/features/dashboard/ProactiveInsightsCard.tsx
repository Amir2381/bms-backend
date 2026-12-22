import { AlertOctagon, AlertTriangle, Info, Sparkles } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import type { InsightItem, InsightType } from '@/types/analytics'

interface ProactiveInsightsCardProps {
    insights: InsightItem[]
    isLoading?: boolean
    isError?: boolean
}

const getInsightStyle = (type: InsightType) => {
    switch (type.toUpperCase()) {
        case 'CRITICAL':
            return {
                icon: AlertOctagon,
                label: 'بحرانی',
                containerClass: 'border-red-200 bg-red-50/80 text-red-900',
                iconClass: 'text-red-600',
                badgeClass: 'bg-red-600 text-white hover:bg-red-600',
            }
        case 'WARNING':
            return {
                icon: AlertTriangle,
                label: 'هشدار',
                containerClass: 'border-amber-200 bg-amber-50/80 text-amber-900',
                iconClass: 'text-amber-600',
                badgeClass: 'bg-amber-500 text-white hover:bg-amber-500',
            }
        default:
            return {
                icon: Info,
                label: 'اطلاع‌رسانی',
                containerClass: 'border-blue-200 bg-blue-50/70 text-blue-900',
                iconClass: 'text-blue-600',
                badgeClass: 'bg-blue-600 text-white hover:bg-blue-600',
            }
    }
}

export const ProactiveInsightsCard = ({
    insights,
    isLoading = false,
    isError = false,
}: ProactiveInsightsCardProps) => {
    return (
        <Card className="shadow-sm">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-violet-600" />
                        <CardTitle className="text-lg font-bold">بینش‌ها و هشدارهای هوشمند</CardTitle>
                    </div>
                    {!isLoading && !isError && (
                        <Badge variant="secondary">{insights.length} مورد</Badge>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="space-y-2.5">
                        <Skeleton className="h-14 w-full rounded-lg" />
                        <Skeleton className="h-14 w-full rounded-lg" />
                        <Skeleton className="h-14 w-full rounded-lg" />
                    </div>
                ) : isError ? (
                    <div className="flex h-[240px] items-center justify-center rounded-lg border border-red-200 bg-red-50 text-sm text-red-600">
                        خطا در دریافت بینش‌های هوشمند.
                    </div>
                ) : insights.length === 0 ? (
                    <div className="flex h-[240px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                        در حال حاضر هشداری برای نمایش وجود ندارد.
                    </div>
                ) : (
                    <div className="max-h-[300px] overflow-y-auto space-y-2.5 pr-1">
                        {insights.map((insight, index) => {
                            const style = getInsightStyle(insight.type)
                            const IconComponent = style.icon

                            return (
                                <div
                                    key={`${insight.type}-${index}-${insight.message}`}
                                    className={`flex items-start gap-3 rounded-lg border p-3 ${style.containerClass}`}
                                >
                                    <IconComponent className={`h-5 w-5 shrink-0 mt-0.5 ${style.iconClass}`} />
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <Badge className={`text-[11px] ${style.badgeClass}`}>
                                                {style.label}
                                            </Badge>
                                        </div>
                                        <p className="text-sm leading-relaxed">{insight.message}</p>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    )
}