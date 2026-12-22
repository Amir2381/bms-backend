import api from './api'
import type { BranchResponse } from '@/types/branch'

export const branchApi = {
    getBranches: async (): Promise<BranchResponse[]> => {
        const response = await api.get<BranchResponse[]>('/branches')
        return response.data
    },
}