import axios from 'axios';
export class GammaApiClient {
    client;
    baseUrl;
    requestCount = 0;
    dailyLimit = 1000; // Reasonable default for public API
    // Двойная база с авто-фэйловером
    ENDPOINTS = [
        'https://gamma-api.polymarket.com',
        'https://strapi-matic.poly.market'
    ];
    currentEndpointIndex = 0;
    constructor(baseUrl) {
        this.baseUrl = baseUrl || process.env.PM_ENDPOINT || this.ENDPOINTS[0];
        this.client = axios.create({
            baseURL: this.baseUrl,
            timeout: 30000,
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'User-Agent': 'Polymarket-Gamma-MCP-Server/1.0.0'
            }
        });
        // Add request interceptor for logging
        this.client.interceptors.request.use((config) => {
            console.log(`[INFO] Gamma API Request: ${config.method?.toUpperCase()} ${config.url}`);
            this.requestCount++;
            return config;
        });
        // Add response interceptor for error handling
        this.client.interceptors.response.use((response) => {
            console.log(`[SUCCESS] Gamma API Response: ${response.status} - ${response.data?.data?.length || 0} items`);
            return response;
        }, async (error) => {
            console.error(`[ERROR] Gamma API Error: ${error.response?.status} - ${error.message}`);
            // Retry logic for network errors
            if (error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT') {
                console.log('[INFO] Retrying request...');
                return this.client.request(error.config);
            }
            throw error;
        });
    }
    /**
     * Get markets with filtering and pagination
     */
    async getMarkets(options = {}) {
        try {
            const params = this.buildQueryParams(options);
            const response = await this.fetchWithFallback('/markets', params);
            // API returns array directly, not wrapped in object
            const marketsArray = response.data;
            // Process markets data
            const processedMarkets = marketsArray.map(this.processMarket.bind(this));
            return {
                markets: processedMarkets,
                apiUsage: this.getApiUsage()
            };
        }
        catch (error) {
            console.error('Error fetching markets:', error.message);
            throw new Error(`Failed to fetch markets: ${error.message}`);
        }
    }
    /**
     * Get events with filtering and pagination
     */
    async getEvents(options = {}) {
        try {
            const params = this.buildQueryParams(options);
            const response = await this.fetchWithFallback('/events', params);
            // API returns array directly, not wrapped in object
            const eventsArray = response.data;
            // Process events data
            const processedEvents = eventsArray.map(this.processEvent.bind(this));
            return {
                events: processedEvents,
                apiUsage: this.getApiUsage()
            };
        }
        catch (error) {
            console.error('Error fetching events:', error.message);
            throw new Error(`Failed to fetch events: ${error.message}`);
        }
    }
    /**
     * Get specific market by ID
     */
    async getMarket(marketId) {
        try {
            const response = await this.client.get(`/markets/${marketId}`);
            const processedMarket = this.processMarket(response.data);
            return {
                market: processedMarket,
                apiUsage: this.getApiUsage()
            };
        }
        catch (error) {
            if (error.response?.status === 404) {
                return {
                    market: null,
                    apiUsage: this.getApiUsage()
                };
            }
            console.error('Error fetching market:', error.message);
            throw new Error(`Failed to fetch market: ${error.message}`);
        }
    }
    /**
     * Get specific event by ID
     */
    async getEvent(eventId) {
        try {
            const response = await this.client.get(`/events/${eventId}`);
            const processedEvent = this.processEvent(response.data);
            return {
                event: processedEvent,
                apiUsage: this.getApiUsage()
            };
        }
        catch (error) {
            if (error.response?.status === 404) {
                return {
                    event: null,
                    apiUsage: this.getApiUsage()
                };
            }
            console.error('Error fetching event:', error.message);
            throw new Error(`Failed to fetch event: ${error.message}`);
        }
    }
    /**
     * Get popular/trending markets (high volume/liquidity)
     */
    async getTrendingMarkets(limit = 20) {
        return this.getMarkets({
            limit,
            active: true,
            orderBy: 'volume', // Сортируем по объёму
            order: 'desc' // Трендовые рынки - самые популярные
        });
    }
    /**
     * Get markets by category/tags
     */
    async getMarketsByCategory(tags, limit = 50) {
        return this.getMarkets({
            limit,
            active: true
        });
    }
    /**
     * Search markets by text
     */
    async searchMarkets(query, limit = 30) {
        return this.getMarkets({
            limit,
            active: true
        });
    }
    /**
     * Fetch with automatic fallback between endpoints
     */
    async fetchWithFallback(path, params = {}) {
        for (let i = 0; i < this.ENDPOINTS.length; i++) {
            const endpoint = this.ENDPOINTS[(this.currentEndpointIndex + i) % this.ENDPOINTS.length];
            try {
                console.log(`[INFO] Trying endpoint: ${endpoint}${path}`);
                // Create temporary client for this endpoint
                const tempClient = axios.create({
                    baseURL: endpoint,
                    timeout: 30000,
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        'User-Agent': 'Polymarket-Gamma-MCP-Server/1.0.0'
                    }
                });
                // Увеличиваем счётчик запросов
                this.requestCount++;
                const response = await tempClient.get(path, { params });
                // Update successful endpoint
                this.currentEndpointIndex = (this.currentEndpointIndex + i) % this.ENDPOINTS.length;
                this.baseUrl = endpoint;
                console.log(`[SUCCESS] Success with ${endpoint}: ${response.status} - ${response.data?.length || 0} items`);
                return response;
            }
            catch (error) {
                console.error(`[ERROR] Failed with ${endpoint}: ${error.response?.status} - ${error.message}`);
                // If it's a 5xx error, try next endpoint
                if (error.response?.status >= 500) {
                    continue;
                }
                // For 4xx errors, throw immediately (bad request)
                throw error;
            }
        }
        throw new Error('All Polymarket endpoints failed');
    }
    /**
     * Build query parameters for API requests - ПРАВИЛЬНЫЕ параметры согласно документации
     */
    buildQueryParams(options) {
        const params = {};
        // Определяем тип эндпоинта для правильных параметров
        const isStrapi = this.baseUrl.includes('strapi-matic');
        if (isStrapi) {
            // Strapi-стиль параметров
            params._limit = options.limit || 50;
            if (options.offset)
                params._start = options.offset;
            // Фильтры для Strapi
            if (options.active !== undefined)
                params.active = options.active;
            if (options.closed !== undefined)
                params.closed = options.closed;
            // Сортировка для Strapi (согласно документации, сортировка происходит по актуальности)
            // В Strapi используется параметр sort вместо _sort
            if (options.orderBy) {
                const direction = options.order === 'asc' ? 'asc' : 'desc';
                params.sort = `${options.orderBy}:${direction}`;
            }
            else {
                // По умолчанию сортируем по start_date:desc (новые события первыми)
                params.sort = 'start_date:desc';
            }
            // Теги для Strapi
            if (options.tagSlug) {
                params.tag_slug = options.tagSlug;
                params['tags.tag_in'] = options.tagSlug;
            }
            else if (options.tag) {
                params['tags.tag_in'] = options.tag;
                // Если есть тег 'sports', то особый случай
                if (options.tag === 'sports') {
                    params.tag_slug = 'sports';
                }
            }
            else if (options.tagId) {
                params['tags.tag_in'] = options.tagId.toString();
            }
            // Даты для Strapi - не фильтруем по стартовой дате
            // Вместо этого используем параметры как в тестовом файле
            // params.start_date_nin = "notin";  // отключён фильтр по дате начала
        }
        else {
            // Gamma-стиль параметров (строго по спецификации API)
            params.limit = options.limit || 50;
            if (options.offset)
                params.offset = options.offset;
            // Фильтры для Gamma - только если явно указаны, иначе не устанавливаем
            // чтобы не отфильтровать нужные события
            // Удалены фильтры по умолчанию согласно рекомендациям из .Roo.md
            // if (options.active !== undefined) params.active = options.active;
            // if (options.closed !== undefined) params.closed = options.closed;
            // if (options.archived !== undefined) params.archived = options.archived;
            // Валидная сортировка согласно документации Gamma API (июнь 2025)
            // Допустимые ключи: volume, liquidity, start_date, end_date
            // start_date больше не разрешен для публичного API
            if (options.orderBy && ['volume', 'liquidity', 'end_date'].includes(options.orderBy)) {
                params.order = options.orderBy;
            }
            else {
                params.order = 'volume'; // По умолчанию сортируем по объёму
            }
            // ascending должен быть true/false только если указан order
            params.ascending = options.order === 'asc';
            // Теги для Gamma
            if (options.tagSlug) {
                params.tag_slug = options.tagSlug;
            }
            else if (options.tag) {
                // Преобразуем текстовый тег в slug, если это известные значения
                if (options.tag === 'baseball') {
                    params.tag_slug = 'baseball';
                }
                else if (options.tag === 'sports') {
                    params.tag_slug = 'sports';
                }
                else {
                    params.tag = options.tag;
                }
            }
            else if (options.tagId) {
                params.tag_id = options.tagId;
            }
            // Диапазон дат согласно документации (start_date_min/max вместо start_date_gte/lte)
            if (options.startDate) {
                const date = options.startDate.split('T')[0]; // YYYY-MM-DD
                params.start_date_min = `${date}T00:00:00Z`;
                params.start_date_max = `${date}T23:59:59Z`;
            }
            // Добавляем поддержку end_date_min и end_date_max (важно для спортивных событий)
            if (options.endDateMin) {
                const date = options.endDateMin.split('T')[0]; // YYYY-MM-DD
                params.end_date_min = `${date}T00:00:00Z`;
            }
            if (options.endDateMax) {
                const date = options.endDateMax.split('T')[0]; // YYYY-MM-DD
                params.end_date_max = `${date}T23:59:59Z`;
            }
        }
        console.log(`[INFO] Query params for ${isStrapi ? 'Strapi' : 'Gamma'}:`, params);
        return params;
    }
    /**
     * Process raw market data into clean format
     */
    processMarket(market) {
        // Parse JSON strings
        const outcomes = typeof market.outcomes === 'string' ? JSON.parse(market.outcomes) : market.outcomes || [];
        const outcomePrices = typeof market.outcomePrices === 'string' ? JSON.parse(market.outcomePrices) : market.outcomePrices || [];
        return {
            id: market.id?.toString() || '',
            question: market.question || '',
            description: market.description || '',
            outcomes: outcomes,
            prices: outcomePrices.map((price) => parseFloat(price) || 0),
            volume: market.volumeNum || 0,
            liquidity: market.liquidityNum || 0,
            endDate: market.endDateIso || market.endDate || '',
            tags: market.category ? [market.category] : [],
            active: market.active || false,
            closed: market.closed || false,
            resolved: market.resolved || false,
            negRisk: market.negRiskOther || false,
            spread: market.spread || 0,
            slug: market.slug || '',
            tokens: outcomes.map((outcome, index) => ({
                id: market.clobTokenIds ? JSON.parse(market.clobTokenIds)[index] || '' : '',
                outcome: outcome,
                price: parseFloat(outcomePrices[index]) || 0,
                winner: false // This would need to be determined from resolution data
            }))
        };
    }
    /**
     * Process raw event data into clean format
     */
    processEvent(event) {
        return {
            id: event.id?.toString() || '',
            title: event.title || '',
            description: event.description || '',
            slug: event.slug || '',
            tags: event.category ? [event.category] : [],
            startDate: event.startDate || event.creationDate || '',
            endDate: event.endDate || '',
            active: event.active || false,
            closed: event.closed || false,
            volume: event.volume || 0,
            liquidity: event.liquidity || 0,
            marketsCount: 1, // Each market seems to have embedded event data
            topMarkets: [] // Would need separate call to get related markets
        };
    }
    /**
     * Get current API usage statistics
     */
    getApiUsage() {
        return {
            requestsUsed: this.requestCount,
            requestsRemaining: Math.max(0, this.dailyLimit - this.requestCount),
            dailyLimit: this.dailyLimit,
            resetTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // Reset in 24 hours
        };
    }
    /**
     * Reset request counter (for testing)
     */
    resetUsage() {
        this.requestCount = 0;
    }
    /**
     * Получить спортивные события (РЕАЛЬНЫЕ данные Polymarket)
     */
    async getSportsEvents() {
        try {
            console.log('[INFO] Поиск событий с тегом "sports" на Polymarket...');
            // Получаем все активные события без ограничений на текущий день
            const today = new Date().toISOString().split('T')[0];
            // Выполняем запрос без параметра limit, чтобы получить все данные
            const response = await this.fetchWithFallback('/events', {
                tag: 'sports',
                end_date_min: `${today}T00:00:00Z`,
                end_date_max: `${today}T23:59:59Z`,
                active: true,
                closed: false,
                order: 'volume',
                ascending: false
            });
            const allEvents = response.data;
            console.log(`[INFO] Получено ${allEvents.length} событий с тегом "sports"`);
            // Обрабатываем все события без ограничений
            const processedEvents = allEvents.map(this.processEvent.bind(this));
            if (processedEvents.length > 0) {
                console.log('Примеры найденных событий с тегом "sports":');
                processedEvents.slice(0, 10).forEach((event, i) => {
                    console.log(`${i + 1}. ${event.title} (окончание: ${event.endDate})`);
                });
                console.log(`Всего найдено ${processedEvents.length} событий на сегодня`);
            }
            else {
                console.log('[WARNING] События с тегом "sports" не найдены. Для доступа к спортивным событиям Polymarket необходим CLOB API.');
            }
            return {
                events: processedEvents,
                apiUsage: this.getApiUsage()
            };
        }
        catch (error) {
            console.error('[ERROR] Ошибка получения событий с тегом "sports":', error.message);
            throw new Error(`Failed to fetch sports events: ${error.message}`);
        }
    }
}
//# sourceMappingURL=gammaApiClient.js.map