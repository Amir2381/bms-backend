export type OverallHealthStatus = 'healthy' | 'unhealthy' | (string & {})

export interface SystemHealthServices {
    database: string
    redis: string
    celery: string
}

export interface SystemHealthResponse {
    status: OverallHealthStatus
    services: SystemHealthServices
}