import { describe, expect, it } from 'vitest'
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import { getApiErrorMessage } from '@/utils/error'

const createAxiosError = (options: {
    data?: unknown
    status?: number
    hasRequest?: boolean
}): AxiosError => {
    const config: InternalAxiosRequestConfig = {
        headers: new AxiosHeaders(),
    }

    const request = options.hasRequest ? {} : undefined
    const response =
        options.data !== undefined
            ? {
                data: options.data,
                status: options.status ?? 400,
                statusText: 'Error',
                headers: {},
                config,
            }
            : undefined

    return new AxiosError(
        'Request failed',
        'ERR_BAD_REQUEST',
        config,
        request,
        response
    )
}

describe('getApiErrorMessage', () => {
    const fallback = 'خطای پیش‌فرض'

    it('returns network error message when request exists without response', () => {
        const error = createAxiosError({ hasRequest: true })
        expect(getApiErrorMessage(error, fallback)).toBe(
            'خطای شبکه: سرور بک‌اند در دسترس نیست'
        )
    })

    it('extracts message from custom { success: false, error } payload', () => {
        const error = createAxiosError({
            status: 400,
            data: { success: false, error: 'موجودی کالا کافی نیست' },
        })
        expect(getApiErrorMessage(error, fallback)).toBe('موجودی کالا کافی نیست')
    })

    it('extracts string detail from FastAPI HTTPException payload', () => {
        const error = createAxiosError({
            status: 404,
            data: { detail: 'Product not found' },
        })
        expect(getApiErrorMessage(error, fallback)).toBe('Product not found')
    })

    it('extracts first validation message from FastAPI Pydantic 422 array detail', () => {
        const error = createAxiosError({
            status: 422,
            data: {
                detail: [
                    { loc: ['body', 'price'], msg: 'Input should be greater than 0' },
                    { loc: ['body', 'stock'], msg: 'Input should be >= 0' },
                ],
            },
        })
        expect(getApiErrorMessage(error, fallback)).toBe(
            'Input should be greater than 0'
        )
    })

    it('falls back when Axios error payload is empty, whitespace, or non-Axios error', () => {
        const emptyError = createAxiosError({
            status: 500,
            data: { error: '   ', detail: '' },
        })
        expect(getApiErrorMessage(emptyError, fallback)).toBe(fallback)
        expect(getApiErrorMessage(new Error('unexpected'), fallback)).toBe(fallback)
        expect(getApiErrorMessage(null, fallback)).toBe(fallback)
        expect(getApiErrorMessage('raw error', fallback)).toBe(fallback)
    })
})