import axios from 'axios'

interface ApiErrorPayload {
    error?: string
    detail?: string | Array<{ msg?: string }>
}

export const getApiErrorMessage = (error: unknown, fallback: string): string => {
    if (axios.isAxiosError(error)) {
        if (!error.response && error.request) {
            return 'خطای شبکه: سرور بک‌اند در دسترس نیست'
        }

        const data = error.response?.data as ApiErrorPayload | undefined
        if (typeof data?.error === 'string' && data.error.trim()) {
            return data.error
        }
        if (typeof data?.detail === 'string' && data.detail.trim()) {
            return data.detail
        }
        if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
            return data.detail[0].msg
        }
    }

    return fallback
}