import { useEffect } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuthStore } from '@/store/authStore'

export const AdminRoute = () => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    useEffect(() => {
        if (!isAdmin) {
            toast.error('شما دسترسی لازم برای مشاهده این بخش را ندارید', {
                id: 'admin-access-denied',
            })
        }
    }, [isAdmin])

    if (!isAdmin) {
        return <Navigate to="/" replace />
    }

    return <Outlet />
}