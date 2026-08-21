import { ProcessedMarket, ProcessedEvent, GammaApiOptions, ApiUsage } from './types.js';
export declare class GammaApiClient {
    private client;
    private baseUrl;
    private requestCount;
    private dailyLimit;
    private readonly ENDPOINTS;
    private currentEndpointIndex;
    constructor(baseUrl?: string);
    /**
     * Get markets with filtering and pagination
     */
    getMarkets(options?: GammaApiOptions): Promise<{
        markets: ProcessedMarket[];
        apiUsage: ApiUsage;
    }>;
    /**
     * Get events with filtering and pagination
     */
    getEvents(options?: GammaApiOptions): Promise<{
        events: ProcessedEvent[];
        apiUsage: ApiUsage;
    }>;
    /**
     * Get specific market by ID
     */
    getMarket(marketId: string): Promise<{
        market: ProcessedMarket | null;
        apiUsage: ApiUsage;
    }>;
    /**
     * Get specific event by ID
     */
    getEvent(eventId: string): Promise<{
        event: ProcessedEvent | null;
        apiUsage: ApiUsage;
    }>;
    /**
     * Get popular/trending markets (high volume/liquidity)
     */
    getTrendingMarkets(limit?: number): Promise<{
        markets: ProcessedMarket[];
        apiUsage: ApiUsage;
    }>;
    /**
     * Get markets by category/tags
     */
    getMarketsByCategory(tags: string[], limit?: number): Promise<{
        markets: ProcessedMarket[];
        apiUsage: ApiUsage;
    }>;
    /**
     * Search markets by text
     */
    searchMarkets(query: string, limit?: number): Promise<{
        markets: ProcessedMarket[];
        apiUsage: ApiUsage;
    }>;
    /**
     * Fetch with automatic fallback between endpoints
     */
    private fetchWithFallback;
    /**
     * Build query parameters for API requests - ПРАВИЛЬНЫЕ параметры согласно документации
     */
    private buildQueryParams;
    /**
     * Process raw market data into clean format
     */
    private processMarket;
    /**
     * Process raw event data into clean format
     */
    private processEvent;
    /**
     * Get current API usage statistics
     */
    private getApiUsage;
    /**
     * Reset request counter (for testing)
     */
    resetUsage(): void;
    /**
     * Получить спортивные события (РЕАЛЬНЫЕ данные Polymarket)
     */
    getSportsEvents(): Promise<{
        events: ProcessedEvent[];
        apiUsage: ApiUsage;
    }>;
}
//# sourceMappingURL=gammaApiClient.d.ts.map