import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { toast } from 'sonner'
import { reportApi } from '@/services/reportApi'
import type { ExportJobResponse } from '@/types/report'
import { getApiErrorMessage } from '@/utils/error'

const POLL_INTERVAL_MS = 1500
const POLL_TIMEOUT_MS = 30_000

export interface StartReportExportOptions {
    trigger: () => Promise<ExportJobResponse>
    fallbackFilename: string
    loadingLabel?: string
}

const triggerBrowserDownload = (blob: Blob, filename: string): void => {
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl)
    }, 1000)
}

const extractExportErrorMessage = async (
    error: unknown,
    fallback: string
): Promise<string> => {
    if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
        try {
            const text = await error.response.data.text()
            const parsed = JSON.parse(text) as { error?: string; detail?: string }
            if (typeof parsed.error === 'string' && parsed.error.trim()) {
                return parsed.error
            }
            if (typeof parsed.detail === 'string' && parsed.detail.trim()) {
                return parsed.detail
            }
        } catch {
            return fallback
        }
    }

    return getApiErrorMessage(error, fallback)
}

export const useAsyncReportExport = () => {
    const [isExporting, setIsExporting] = useState(false)
    const [statusMessage, setStatusMessage] = useState<string | null>(null)

    const timerRef = useRef<number | null>(null)
    const isMountedRef = useRef(true)
    const isBusyRef = useRef(false)

    const clearPollTimer = useCallback(() => {
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current)
            timerRef.current = null
        }
    }, [])

    useEffect(() => {
        isMountedRef.current = true
        return () => {
            isMountedRef.current = false
            isBusyRef.current = false
            clearPollTimer()
        }
    }, [clearPollTimer])

    const finishExport = useCallback(() => {
        clearPollTimer()
        isBusyRef.current = false
        if (isMountedRef.current) {
            setIsExporting(false)
            setStatusMessage(null)
        }
    }, [clearPollTimer])

    const startExport = useCallback(
        async ({
            trigger,
            fallbackFilename,
            loadingLabel = 'در حال آماده‌سازی گزارش...',
        }: StartReportExportOptions) => {
            if (isBusyRef.current) return

            isBusyRef.current = true
            setIsExporting(true)
            setStatusMessage(loadingLabel)

            const toastId = toast.loading(loadingLabel)

            try {
                const { job_id: jobId } = await trigger()
                if (!isMountedRef.current) {
                    toast.dismiss(toastId)
                    return
                }

                const startedAt = Date.now()

                const pollJobStatus = async () => {
                    if (!isMountedRef.current) return

                    try {
                        const statusResponse = await reportApi.getReportStatus(jobId)
                        if (!isMountedRef.current) return

                        if (statusResponse.status === 'completed') {
                            setStatusMessage('در حال دانلود فایل گزارش...')
                            toast.loading('در حال دانلود فایل گزارش...', { id: toastId })

                            const { blob, filename } = await reportApi.downloadReportBlob(
                                jobId,
                                fallbackFilename
                            )
                            if (!isMountedRef.current) return

                            triggerBrowserDownload(blob, filename)
                            toast.success('گزارش با موفقیت آماده و دانلود شد', { id: toastId })
                            finishExport()
                            return
                        }

                        if (statusResponse.status === 'failed') {
                            toast.error(
                                statusResponse.error ||
                                'تولید گزارش در سرور با خطا مواجه شد.',
                                { id: toastId }
                            )
                            finishExport()
                            return
                        }

                        if (Date.now() - startedAt >= POLL_TIMEOUT_MS) {
                            toast.error(
                                'زمان آماده‌سازی گزارش به پایان رسید. لطفاً از فعال بودن سرویس پس‌زمینه (Celery Worker) اطمینان حاصل کنید.',
                                { id: toastId }
                            )
                            finishExport()
                            return
                        }

                        timerRef.current = window.setTimeout(() => {
                            void pollJobStatus()
                        }, POLL_INTERVAL_MS)
                    } catch (pollError) {
                        const message = await extractExportErrorMessage(
                            pollError,
                            'خطا در بررسی وضعیت یا دانلود گزارش.'
                        )
                        toast.error(message, { id: toastId })
                        finishExport()
                    }
                }

                timerRef.current = window.setTimeout(() => {
                    void pollJobStatus()
                }, POLL_INTERVAL_MS)
            } catch (startError) {
                const message = await extractExportErrorMessage(
                    startError,
                    'خطا در ارسال درخواست تولید گزارش.'
                )
                toast.error(message, { id: toastId })
                finishExport()
            }
        },
        [finishExport]
    )

    return {
        startExport,
        isExporting,
        statusMessage,
    }
}