import api from './api'
import { cleanParams } from '@/utils/params'
import type {
    AIBranchParams,
    AIChatRequest,
    AIChatResponse,
    AIInsightsResponse,
} from '@/types/ai'

export const aiApi = {
    getInsights: async (params?: AIBranchParams): Promise<AIInsightsResponse> => {
        const response = await api.get<AIInsightsResponse>('/analytics/ai-insights', {
            params: cleanParams(params),
        })
        return response.data
    },

    chatWithData: async (
        payload: AIChatRequest,
        params?: AIBranchParams
    ): Promise<AIChatResponse> => {
        const response = await api.post<AIChatResponse>('/analytics/ai-chat', payload, {
            params: cleanParams(params),
        })
        return response.data
    },
}