import { useMutation } from '@tanstack/react-query'
import { aiApi } from '@/services/aiApi'
import type { AIBranchParams, AIChatRequest } from '@/types/ai'

export interface SendAIChatVariables {
    payload: AIChatRequest
    params?: AIBranchParams
}

export const useAIInsights = () => {
    return useMutation({
        mutationFn: (params?: AIBranchParams) => aiApi.getInsights(params),
    })
}

export const useAIChat = () => {
    return useMutation({
        mutationFn: ({ payload, params }: SendAIChatVariables) =>
            aiApi.chatWithData(payload, params),
    })
}