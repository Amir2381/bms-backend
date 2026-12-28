import { describe, expect, it } from 'vitest'
import { cleanParams } from '@/utils/params'

describe('cleanParams', () => {
    it('returns undefined when params is undefined or empty', () => {
        expect(cleanParams(undefined)).toBeUndefined()
        expect(cleanParams({})).toBeUndefined()
    })

    it('removes undefined, null, and empty string properties', () => {
        const result = cleanParams({
            branch_id: 2,
            start_date: '2026-12-01',
            end_date: '',
            search: undefined,
            category_id: null,
        })

        expect(result).toEqual({
            branch_id: 2,
            start_date: '2026-12-01',
        })
    })

    it('preserves falsy valid values such as 0 and false', () => {
        const result = cleanParams({
            skip: 0,
            in_stock: false,
            min_price: 0,
            empty: '',
        })

        expect(result).toEqual({
            skip: 0,
            in_stock: false,
            min_price: 0,
        })
    })

    it('returns undefined when all properties are stripped', () => {
        const result = cleanParams({
            a: undefined,
            b: null,
            c: '',
        })

        expect(result).toBeUndefined()
    })
})