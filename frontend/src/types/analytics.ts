export type DecimalValue = number | string

export type TrendPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly'

export type InsightType = 'CRITICAL' | 'WARNING' | 'INFO' | (string & {})

export type RFMSegment =
    | 'VIP'
    | 'Loyal'
    | 'Regular'
    | 'At Risk'
    | 'Needs Attention'
    | (string & {})

export interface BranchFilterParams {
    branch_id?: number
}

export interface DateRangeBranchParams extends BranchFilterParams {
    start_date?: string
    end_date?: string
}

export interface DashboardQueryParams extends DateRangeBranchParams {
    period?: TrendPeriod
}

export interface TrendsQueryParams extends DateRangeBranchParams {
    period?: TrendPeriod
}

export interface CategoryPerformanceQueryParams extends DateRangeBranchParams {
    limit?: number
}

export interface SalespersonPerformanceQueryParams extends DateRangeBranchParams {
    limit?: number
}

export interface ForecastQueryParams extends BranchFilterParams {
    days?: number
}

export interface RfmQueryParams extends BranchFilterParams {
    limit?: number
}

export interface CrossSellingQueryParams extends BranchFilterParams {
    product_id?: number
    limit_per_product?: number
}

export interface InventoryAlertsQueryParams extends BranchFilterParams {
    days_threshold?: number
    lookback_days?: number
}

export interface SummaryMetrics {
    total_sales: DecimalValue
    total_profit: DecimalValue
    profit_margin: DecimalValue
    total_transactions: number
    average_order_value: DecimalValue
    highest_sale: DecimalValue | null
    lowest_sale: DecimalValue | null
    average_daily_sales: DecimalValue
    sold_products_count: number
    average_clv: DecimalValue
}

export interface SalesTrendItem {
    date: string
    revenue: DecimalValue
    transaction_count: number
}

export interface SalesTrendResponse {
    trends: SalesTrendItem[]
}

export interface ProductPerformanceItem {
    product_id: number
    product_name: string
    quantity_sold: number
    revenue: DecimalValue
    revenue_share: DecimalValue
}

export interface ProductPerformanceResponse {
    products: ProductPerformanceItem[]
}

export interface DashboardData {
    metrics: SummaryMetrics
    trends: SalesTrendResponse
    top_products: ProductPerformanceResponse
}

export interface CategoryPerformanceItem {
    category_id: number | null
    category_name: string
    quantity_sold: number
    revenue: DecimalValue
    revenue_share: DecimalValue
}

export interface CategoryPerformanceResponse {
    categories: CategoryPerformanceItem[]
}

export interface InsightItem {
    type: InsightType
    message: string
}

export interface ProactiveInsightsResponse {
    insights: InsightItem[]
}

export interface SalesForecastItem {
    date: string
    expected_revenue: DecimalValue
}

export interface SalesForecastResponse {
    forecasts: SalesForecastItem[]
}

export interface RFMCustomerItem {
    customer_id: number
    customer_name: string
    customer_phone: string
    recency_days: number
    frequency: number
    monetary: DecimalValue
    segment: RFMSegment
}

export interface RFMSegmentationResponse {
    customers: RFMCustomerItem[]
}

export interface BranchComparisonItem {
    branch_id: number
    branch_name: string
    current_month_revenue: DecimalValue
    previous_month_revenue: DecimalValue
    revenue_growth_percent: DecimalValue
    current_month_profit: DecimalValue
    previous_month_profit: DecimalValue
    profit_growth_percent: DecimalValue
    current_month_transactions: number
    previous_month_transactions: number
    transaction_growth_percent: DecimalValue
}

export interface BranchComparisonResponse {
    comparisons: BranchComparisonItem[]
}

export interface SalespersonPerformanceItem {
    user_id: number
    user_name: string
    quantity_sold: number
    revenue: DecimalValue
    transaction_count: number
}

export interface SalespersonPerformanceResponse {
    salespersons: SalespersonPerformanceItem[]
}

export interface CrossSellRecommendation {
    product_id: number
    product_name: string
    frequency: number
}

export interface ProductCrossSellItem {
    product_id: number
    product_name: string
    recommendations: CrossSellRecommendation[]
}

export interface CrossSellingResponse {
    items: ProductCrossSellItem[]
}

export interface InventoryAlertItem {
    product_id: number
    product_name: string
    current_stock: number
    daily_run_rate: DecimalValue
    days_remaining: DecimalValue | null
}

export interface InventoryAlertResponse {
    alerts: InventoryAlertItem[]
}