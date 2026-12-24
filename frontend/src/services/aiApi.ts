import api from './api'
import type {
    AIBranchParams,
    AIChatRequest,
    AIChatResponse,
    AIInsightsResponse,
} from '@/types/ai'

const buildBranchParams = (params?: AIBranchParams): Record<string, number> | undefined => {
    if (params?.branch_id === undefined) {
        return undefined
    }
    return { branch_id: params.branch_id }
}

export const aiApi = {
    getInsights: async (params?: AIBranchParams): Promise<AIInsightsResponse> => {
        const response = await api.get<AIInsightsResponse>('/analytics/ai-insights', {
            params: buildBranchParams(params),
        })
        return response.data
    },

    chatWithData: async (
        payload: AIChatRequest,
        params?: AIBranchParams
    ): Promise<AIChatResponse> => {
        const response = await api.post<AIChatResponse>('/analytics/ai-chat', payload, {
            params: buildBranchParams(params),
        })
        return response.data
    },
}