export const cleanParams = <T extends object>(
    params?: T
): Record<string, unknown> | undefined => {
    if (!params) return undefined

    const cleaned: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== '') {
            cleaned[key] = value
        }
    }

    return Object.keys(cleaned).length > 0 ? cleaned : undefined
}