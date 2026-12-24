export interface AIBranchParams {
    branch_id?: number
}

export interface AIInsightsResponse {
    markdown_content: string
}

export interface AIChatRequest {
    query: string
}

export interface AIChatResponse {
    answer: string
}

export type ChatMessageRole = 'user' | 'assistant'

export interface ChatMessage {
    id: string
    role: ChatMessageRole
    content: string
    createdAt: string
    isError?: boolean
}