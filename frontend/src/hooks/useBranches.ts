import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { branchApi } from '@/services/branchApi'
import { useAuthStore } from '@/store/authStore'
import type { BranchCreate, BranchUpdate } from '@/types/branch'

export const useBranches = () => {
    const user = useAuthStore((state) => state.user)
    const isAdmin = user?.role === 'ADMIN'

    return useQuery({
        queryKey: ['branches'],
        queryFn: branchApi.getBranches,
        enabled: isAdmin,
        staleTime: 5 * 60_000,
        refetchOnWindowFocus: false,
    })
}

export const useCreateBranch = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (branch: BranchCreate) => branchApi.createBranch(branch),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['branches'] })
            queryClient.invalidateQueries({ queryKey: ['analytics'] })
        },
    })
}

export const useUpdateBranch = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, branch }: { id: number; branch: BranchUpdate }) =>
            branchApi.updateBranch(id, branch),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['branches'] })
            queryClient.invalidateQueries({ queryKey: ['analytics'] })
        },
    })
}

export const useDeleteBranch = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: number) => branchApi.deleteBranch(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['branches'] })
            queryClient.invalidateQueries({ queryKey: ['analytics'] })
        },
    })
}