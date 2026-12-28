import { ChevronDown, Download, FileSpreadsheet, FileText, Loader2 } from 'lucide-react'
import {
    useAsyncReportExport,
    type StartReportExportOptions,
} from '@/hooks/useAsyncReportExport'
import type { ReportExportFormat } from '@/types/report'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export interface ExportMenuOption extends StartReportExportOptions {
    id: string
    label: string
    format: ReportExportFormat
    group?: string
}

interface ExportReportButtonProps {
    label: string
    disabled?: boolean
    variant?: 'default' | 'outline' | 'secondary'
    singleAction?: StartReportExportOptions
    options?: ExportMenuOption[]
}

export const ExportReportButton = ({
    label,
    disabled = false,
    variant = 'outline',
    singleAction,
    options,
}: ExportReportButtonProps) => {
    const { startExport, isExporting, statusMessage } = useAsyncReportExport()

    if (singleAction) {
        return (
            <Button
                type="button"
                variant={variant}
                disabled={disabled || isExporting}
                onClick={() => void startExport(singleAction)}
            >
                {isExporting ? (
                    <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{statusMessage ?? 'در حال آماده‌سازی گزارش...'}</span>
                    </>
                ) : (
                    <>
                        <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                        <span>{label}</span>
                    </>
                )}
            </Button>
        )
    }

    const menuOptions = options ?? []
    const groupedOptions = menuOptions.reduce<Record<string, ExportMenuOption[]>>(
        (acc, option) => {
            const groupName = option.group ?? 'گزارش‌ها'
            if (!acc[groupName]) {
                acc[groupName] = []
            }
            acc[groupName].push(option)
            return acc
        },
        {}
    )

    const groupEntries = Object.entries(groupedOptions)

    return (
        <DropdownMenu dir="rtl" modal={false}>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant={variant}
                    disabled={disabled || isExporting || menuOptions.length === 0}
                >
                    {isExporting ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>{statusMessage ?? 'در حال آماده‌سازی گزارش...'}</span>
                        </>
                    ) : (
                        <>
                            <Download className="h-4 w-4" />
                            <span>{label}</span>
                            <ChevronDown className="h-4 w-4 opacity-70" />
                        </>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
                {groupEntries.map(([groupName, items], groupIndex) => (
                    <div key={groupName}>
                        {groupIndex > 0 && <DropdownMenuSeparator />}
                        <DropdownMenuLabel className="text-xs text-muted-foreground">
                            {groupName}
                        </DropdownMenuLabel>
                        {items.map((option) => (
                            <DropdownMenuItem
                                key={option.id}
                                className="cursor-pointer justify-between"
                                disabled={isExporting}
                                onClick={() =>
                                    void startExport({
                                        trigger: option.trigger,
                                        fallbackFilename: option.fallbackFilename,
                                        loadingLabel: option.loadingLabel,
                                    })
                                }
                            >
                                <span>{option.label}</span>
                                {option.format === 'excel' ? (
                                    <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                                ) : (
                                    <FileText className="h-4 w-4 text-blue-600" />
                                )}
                            </DropdownMenuItem>
                        ))}
                    </div>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}