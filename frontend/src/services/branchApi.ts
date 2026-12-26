import api from './api'
import type { BranchCreate, BranchResponse, BranchUpdate } from '@/types/branch'

export const branchApi = {
    getBranches: async (): Promise<BranchResponse[]> => {
        const response = await api.get<BranchResponse[]>('/branches')
        return response.data
    },

    createBranch: async (branch: BranchCreate): Promise<BranchResponse> => {
        const response = await api.post<BranchResponse>('/branches', branch)
        return response.data
    },

    updateBranch: async (
        id: number,
        branch: BranchUpdate
    ): Promise<BranchResponse> => {
        const response = await api.put<BranchResponse>(`/branches/${id}`, branch)
        return response.data
    },

    deleteBranch: async (id: number): Promise<void> => {
        await api.delete(`/branches/${id}`)
    },
}