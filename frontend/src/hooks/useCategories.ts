import { useQuery } from '@tanstack/react-query'
import { categoryApi } from '@/services/categoryApi'
import { useAuthStore } from '@/store/authStore'

export const useCategories = () => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    return useQuery({
        queryKey: ['categories'],
        queryFn: categoryApi.getCategories,
        enabled: isAdmin,
    })
}
