import {
    AlertTriangle,
    CheckCircle2,
    CopyX,
    FileSpreadsheet,
    Layers,
    Sparkles,
    XCircle,
} from 'lucide-react'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { ImportSalesResponse } from '@/types/import'
import { formatFileSize } from '@/utils/importTemplate'

interface ImportReportCardProps {
    report: ImportSalesResponse
}

export const ImportReportCard = ({ report }: ImportReportCardProps) => {
    const { cleaning_report } = report

    const stats = [
        {
            label: 'کل ردیف‌ها',
            value: cleaning_report.total_rows,
            icon: Layers,
            cardClass: 'border-slate-200 bg-slate-50/70',
            valueClass: 'text-slate-900',
            iconClass: 'text-slate-500',
        },
        {
            label: 'ثبت‌شده',
            value: report.imported_rows,
            icon: CheckCircle2,
            cardClass: 'border-emerald-200 bg-emerald-50/70',
            valueClass: 'text-emerald-700',
            iconClass: 'text-emerald-600',
        },
        {
            label: 'پاکسازی‌شده',
            value: cleaning_report.cleaned_rows,
            icon: Sparkles,
            cardClass: 'border-blue-200 bg-blue-50/70',
            valueClass: 'text-blue-700',
            iconClass: 'text-blue-600',
        },
        {
            label: 'تکراری‌های حذف‌شده',
            value: cleaning_report.duplicate_rows,
            icon: CopyX,
            cardClass: 'border-amber-200 bg-amber-50/70',
            valueClass: 'text-amber-700',
            iconClass: 'text-amber-600',
        },
        {
            label: 'ردیف‌های نامعتبر',
            value: cleaning_report.invalid_rows,
            icon: XCircle,
            cardClass: 'border-red-200 bg-red-50/70',
            valueClass: 'text-red-700',
            iconClass: 'text-red-600',
        },
    ]

    return (
        <Card className="shadow-sm border-emerald-200">
            <CardHeader className="pb-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                        <CardTitle className="text-lg font-bold text-slate-900">
                            گزارش آخرین ورود داده
                        </CardTitle>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <FileSpreadsheet className="h-4 w-4" />
                        <span dir="ltr" className="font-mono">
                            {report.filename}
                        </span>
                        <span>({formatFileSize(report.size)})</span>
                    </div>
                </div>
                <CardDescription>
                    فایل با موفقیت پردازش شد و داده‌های فروش، محصولات، مشتریان و داشبورد به‌روزرسانی شدند.
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className={`rounded-lg border p-3.5 ${stat.cardClass}`}
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-slate-600">
                                    {stat.label}
                                </span>
                                <stat.icon className={`h-4 w-4 ${stat.iconClass}`} />
                            </div>
                            <div className={`mt-2 text-2xl font-bold ${stat.valueClass}`}>
                                {stat.value.toLocaleString()}
                            </div>
                        </div>
                    ))}
                </div>

                {cleaning_report.errors.length > 0 ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 space-y-2">
                        <div className="flex items-center gap-2 text-sm font-semibold text-amber-800">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            <span>
                                خطاهای پاکسازی ({cleaning_report.errors.length} مورد نادیده گرفته شد)
                            </span>
                        </div>
                        <ul className="max-h-60 overflow-y-auto space-y-1.5 rounded-md border border-amber-200/80 bg-white/80 p-3 text-xs text-amber-900">
                            {cleaning_report.errors.map((err, index) => (
                                <li
                                    key={`${index}-${err}`}
                                    dir="ltr"
                                    className="font-mono text-left border-b border-amber-100 pb-1 last:border-b-0 last:pb-0"
                                >
                                    {err}
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm text-emerald-800">
                        هیچ خطای ساختاری در ردیف‌های فایل مشاهده نشد.
                    </div>
                )}
            </CardContent>
        </Card>
    )
}