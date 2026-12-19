import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import axios from 'axios'
import { toast } from 'sonner'
import {
    AlertCircle,
    Download,
    FileSpreadsheet,
    Info,
    Loader2,
    Trash2,
    UploadCloud,
} from 'lucide-react'
import { useImportSales } from '@/hooks/useImportSales'
import { ImportSalesResponse } from '@/types/import'
import { getApiErrorMessage } from '@/utils/error'
import {
    downloadSampleSalesTemplate,
    formatFileSize,
    IMPORT_ACCEPT_ATTRIBUTE,
    MAX_IMPORT_FILE_SIZE_MB,
    validateImportFile,
} from '@/utils/importTemplate'
import { ImportReportCard } from './ImportReportCard'
import { Button } from '@/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { cn } from '@/utils'

interface ImportErrorState {
    title: string
    description: string
    detail?: string
}

const REQUIRED_COLUMNS = [
    { name: 'date', description: 'تاریخ فروش (YYYY-MM-DD)' },
    { name: 'product', description: 'نام دقیق محصول ثبت‌شده در سیستم' },
    { name: 'quantity', description: 'تعداد فروش (عدد صحیح بزرگ‌تر از ۰)' },
    { name: 'unit_price', description: 'قیمت فروش واحد' },
]

const OPTIONAL_COLUMNS = [
    { name: 'cost_price', description: 'قیمت خرید واحد' },
    { name: 'seller', description: 'ایمیل فروشنده ثبت‌شده در سیستم' },
    { name: 'customer_phone', description: 'شماره تماس مشتری (ساخت خودکار در CRM)' },
    { name: 'category', description: 'نام دسته‌بندی محصول (ساخت خودکار)' },
]

const parseImportError = (error: unknown): ImportErrorState => {
    const serverMessage = getApiErrorMessage(error, '')

    if (axios.isAxiosError(error)) {
        const status = error.response?.status

        if (status === 400) {
            return {
                title: 'خطا در ساختار یا ستون‌های فایل (400)',
                description:
                    'فایل نامعتبر است یا یکی از ستون‌های اجباری (date، product، quantity، unit_price) در فایل وجود ندارد.',
                detail: serverMessage || undefined,
            }
        }

        if (status === 404) {
            return {
                title: 'محصول یا فروشنده یافت نشد (404)',
                description:
                    'به دلیل یکپارچه (Atomic) بودن عملیات ورود داده، هیچ ردیفی در سیستم ثبت نشد. لطفاً ابتدا محصول یا فروشنده ناموجود را در سیستم ثبت کرده و دوباره فایل را ارسال کنید.',
                detail: serverMessage || undefined,
            }
        }

        if (status === 413) {
            return {
                title: 'حجم فایل بیش از حد مجاز است (413)',
                description: `حداکثر حجم مجاز برای آپلود فایل ${MAX_IMPORT_FILE_SIZE_MB} مگابایت است.`,
                detail: serverMessage || undefined,
            }
        }

        if (status === 429) {
            return {
                title: 'محدودیت نرخ درخواست (429)',
                description:
                    'حداکثر ۵ درخواست ورود داده در دقیقه مجاز است. لطفاً یک دقیقه صبر کرده و دوباره تلاش کنید.',
            }
        }
    }

    return {
        title: 'خطا در ورود اطلاعات',
        description:
            serverMessage || 'عملیات ورود داده با خطا مواجه شد. لطفاً دوباره تلاش کنید.',
    }
}

export const DataImportPage = () => {
    const fileInputRef = useRef<HTMLInputElement | null>(null)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)
    const [lastReport, setLastReport] = useState<ImportSalesResponse | null>(null)
    const [errorState, setErrorState] = useState<ImportErrorState | null>(null)

    const importSales = useImportSales()

    const resetFileInput = () => {
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    const handleSelectFile = (file: File | undefined) => {
        if (!file) return

        const validationError = validateImportFile(file)
        if (validationError) {
            resetFileInput()
            setErrorState({
                title: 'فایل انتخاب‌شده معتبر نیست',
                description: validationError,
            })
            toast.error(validationError)
            return
        }

        setSelectedFile(file)
        setErrorState(null)
    }

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        handleSelectFile(e.target.files?.[0])
    }

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        if (!importSales.isPending) {
            setIsDragging(true)
        }
    }

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        setIsDragging(false)
    }

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault()
        setIsDragging(false)
        if (importSales.isPending) return
        handleSelectFile(e.dataTransfer.files?.[0])
    }

    const handleClearFile = () => {
        if (importSales.isPending) return
        setSelectedFile(null)
        setErrorState(null)
        resetFileInput()
    }

    const handleUpload = async () => {
        if (!selectedFile || importSales.isPending) return

        setErrorState(null)
        setLastReport(null)
        setUploadProgress(0)

        try {
            const response = await importSales.mutateAsync({
                file: selectedFile,
                onProgress: (percent) => setUploadProgress(percent),
            })

            setLastReport(response)
            setSelectedFile(null)
            resetFileInput()
            toast.success(
                `عملیات با موفقیت انجام شد (${response.imported_rows} ردیف ثبت شد)`
            )
        } catch (error) {
            const parsedError = parseImportError(error)
            setErrorState(parsedError)
            toast.error(parsedError.title)
        } finally {
            setUploadProgress(0)
        }
    }

    const handleDownloadTemplate = () => {
        downloadSampleSalesTemplate()
        toast.info('فایل نمونه CSV دانلود شد')
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                        ورود هوشمند داده‌های فروش
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                        فایل‌های CSV یا Excel فروش خود را بارگذاری کنید تا به‌صورت خودکار پاکسازی و ثبت شوند.
                    </p>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    onClick={handleDownloadTemplate}
                >
                    <Download className="h-4 w-4" />
                    دانلود فایل نمونه CSV
                </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2 shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg font-bold">بارگذاری فایل فروش</CardTitle>
                        <CardDescription>
                            فرمت‌های مجاز: CSV و XLSX — حداکثر حجم مجاز: {MAX_IMPORT_FILE_SIZE_MB} مگابایت
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept={IMPORT_ACCEPT_ATTRIBUTE}
                            onChange={handleInputChange}
                            className="hidden"
                        />

                        <div
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                                if (!importSales.isPending) {
                                    fileInputRef.current?.click()
                                }
                            }}
                            onKeyDown={(e) => {
                                if (
                                    (e.key === 'Enter' || e.key === ' ') &&
                                    !importSales.isPending
                                ) {
                                    e.preventDefault()
                                    fileInputRef.current?.click()
                                }
                            }}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            className={cn(
                                'flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors cursor-pointer',
                                isDragging
                                    ? 'border-primary bg-primary/5'
                                    : 'border-slate-300 bg-slate-50/60 hover:border-primary/60 hover:bg-slate-50',
                                importSales.isPending && 'pointer-events-none opacity-60'
                            )}
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-3">
                                <UploadCloud className="h-6 w-6" />
                            </div>
                            <p className="text-sm font-semibold text-slate-800">
                                فایل CSV یا Excel را اینجا بکشید و رها کنید
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                                یا برای انتخاب فایل از سیستم خود کلیک کنید
                            </p>
                        </div>

                        {selectedFile && (
                            <div className="flex items-center justify-between rounded-lg border bg-slate-50 px-4 py-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <FileSpreadsheet className="h-5 w-5 text-emerald-600 shrink-0" />
                                    <div className="min-w-0">
                                        <p
                                            dir="ltr"
                                            className="truncate text-sm font-medium text-slate-800 text-right"
                                        >
                                            {selectedFile.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            حجم فایل: {formatFileSize(selectedFile.size)}
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 shrink-0"
                                    onClick={handleClearFile}
                                    disabled={importSales.isPending}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        )}

                        {importSales.isPending && (
                            <div className="space-y-2 rounded-lg border bg-primary/5 p-4">
                                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                                    <span className="flex items-center gap-2">
                                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                        {uploadProgress < 100
                                            ? 'در حال ارسال فایل به سرور...'
                                            : 'در حال پردازش و پاکسازی داده‌ها در سرور...'}
                                    </span>
                                    <span>{uploadProgress}%</span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                                    <div
                                        className="h-full bg-primary transition-all duration-200"
                                        style={{ width: `${uploadProgress}%` }}
                                    />
                                </div>
                            </div>
                        )}

                        {errorState && (
                            <div className="rounded-lg border border-red-200 bg-red-50 p-4 space-y-1.5">
                                <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
                                    <AlertCircle className="h-4 w-4 shrink-0" />
                                    <span>{errorState.title}</span>
                                </div>
                                <p className="text-xs leading-relaxed text-red-600">
                                    {errorState.description}
                                </p>
                                {errorState.detail && (
                                    <p
                                        dir="ltr"
                                        className="mt-2 rounded bg-white/80 px-2.5 py-1.5 font-mono text-xs text-left text-red-800 border border-red-200/80"
                                    >
                                        {errorState.detail}
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="flex items-center justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                onClick={handleUpload}
                                disabled={!selectedFile || importSales.isPending}
                            >
                                {importSales.isPending ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        در حال پردازش...
                                    </>
                                ) : (
                                    <>
                                        <UploadCloud className="h-4 w-4" />
                                        شروع ورود اطلاعات
                                    </>
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-lg font-bold">راهنمای فرمت فایل</CardTitle>
                        <CardDescription>
                            ستون‌های استاندارد قابل شناسایی توسط سیستم
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-xs">
                        <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-blue-900 flex items-start gap-2 leading-relaxed">
                            <Info className="h-4 w-4 shrink-0 mt-0.5 text-blue-600" />
                            <span>
                                <strong>نکته مهم:</strong> نام تمام محصولات موجود در فایل باید قبلاً در بخش «محصولات» ثبت شده باشد؛ در غیر این صورت عملیات به‌صورت کامل لغو (Atomic Rollback) می‌شود.
                            </span>
                        </div>

                        <div className="space-y-2">
                            <h4 className="font-semibold text-slate-800">ستون‌های اجباری:</h4>
                            <ul className="space-y-1.5">
                                {REQUIRED_COLUMNS.map((col) => (
                                    <li
                                        key={col.name}
                                        className="flex flex-col rounded-md border bg-slate-50/70 px-2.5 py-1.5"
                                    >
                                        <span
                                            dir="ltr"
                                            className="font-mono font-semibold text-slate-900 text-right"
                                        >
                                            {col.name}
                                        </span>
                                        <span className="text-muted-foreground">
                                            {col.description}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="space-y-2">
                            <h4 className="font-semibold text-slate-800">ستون‌های اختیاری:</h4>
                            <ul className="space-y-1.5">
                                {OPTIONAL_COLUMNS.map((col) => (
                                    <li
                                        key={col.name}
                                        className="flex flex-col rounded-md border bg-slate-50/40 px-2.5 py-1.5"
                                    >
                                        <span
                                            dir="ltr"
                                            className="font-mono font-medium text-slate-800 text-right"
                                        >
                                            {col.name}
                                        </span>
                                        <span className="text-muted-foreground">
                                            {col.description}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {lastReport && <ImportReportCard report={lastReport} />}
        </div>
    )
}