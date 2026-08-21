#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ErrorCode, ListToolsRequestSchema, McpError, } from '@modelcontextprotocol/sdk/types.js';
import { GammaApiClient } from './gammaApiClient.js';
class PolymarketGammaMcpServer {
    server;
    gammaClient;
    constructor() {
        this.server = new Server({
            name: 'polymarket-gamma-mcp-server',
            version: '1.0.0',
        }, {
            capabilities: {
                tools: {},
            },
        });
        this.gammaClient = new GammaApiClient();
        this.setupToolHandlers();
        // Error handling
        this.server.onerror = (error) => console.error('[MCP Error]', error);
        process.on('SIGINT', async () => {
            await this.server.close();
            process.exit(0);
        });
    }
    setupToolHandlers() {
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            return {
                tools: [
                    {
                        name: 'get_trending_markets',
                        description: 'Get trending/popular markets with highest volume and liquidity',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                limit: {
                                    type: 'number',
                                    description: 'Number of markets to return (default: 20, max: 100)',
                                    default: 20
                                }
                            }
                        }
                    },
                    {
                        name: 'get_sports_events',
                        description: 'Получить спортивные события с Polymarket (ПРАВИЛЬНЫЕ параметры)',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                limit: {
                                    type: 'number',
                                    description: 'Количество событий (default: 25)',
                                    default: 25
                                }
                            }
                        }
                    },
                    {
                        name: 'get_markets_by_category',
                        description: 'Get markets filtered by category/tags (Politics, Sports, Crypto, etc.)',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                tags: {
                                    type: 'array',
                                    items: { type: 'string' },
                                    description: 'Category tags to filter by (e.g., ["Politics", "US Election"])'
                                },
                                limit: {
                                    type: 'number',
                                    description: 'Number of markets to return (default: 50)',
                                    default: 50
                                }
                            },
                            required: ['tags']
                        }
                    },
                    {
                        name: 'search_markets',
                        description: 'Search markets by text query in question/description',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                query: {
                                    type: 'string',
                                    description: 'Search query text'
                                },
                                limit: {
                                    type: 'number',
                                    description: 'Number of results to return (default: 30)',
                                    default: 30
                                }
                            },
                            required: ['query']
                        }
                    },
                    {
                        name: 'get_market_details',
                        description: 'Get detailed information about a specific market by ID',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                marketId: {
                                    type: 'string',
                                    description: 'Unique market ID'
                                }
                            },
                            required: ['marketId']
                        }
                    },
                    {
                        name: 'get_events',
                        description: 'Get events with their associated markets',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                limit: {
                                    type: 'number',
                                    description: 'Number of events to return (default: 20)',
                                    default: 20
                                },
                                active: {
                                    type: 'boolean',
                                    description: 'Filter for active events only (default: true)',
                                    default: true
                                },
                                orderBy: {
                                    type: 'string',
                                    enum: ['volume', 'liquidity', 'endDate', 'createdAt'],
                                    description: 'Sort events by field (default: volume)',
                                    default: 'volume'
                                }
                            }
                        }
                    },
                    {
                        name: 'get_event_details',
                        description: 'Get detailed information about a specific event by ID',
                        inputSchema: {
                            type: 'object',
                            properties: {
                                eventId: {
                                    type: 'string',
                                    description: 'Unique event ID'
                                }
                            },
                            required: ['eventId']
                        }
                    },
                    {
                        name: 'get_api_usage',
                        description: 'Get current API usage statistics and rate limits',
                        inputSchema: {
                            type: 'object',
                            properties: {}
                        }
                    }
                ]
            };
        });
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            try {
                switch (name) {
                    case 'get_trending_markets': {
                        const limit = args?.limit || 20;
                        const result = await this.gammaClient.getTrendingMarkets(limit);
                        const summary = `Найдено ${result.markets.length} трендовых рынков`;
                        const formattedMarkets = result.markets.map((market, index) => `${index + 1}. ${market.question}\n   💰 Объём: $${market.volume.toLocaleString()} | 💧 Ликвидность: $${market.liquidity.toLocaleString()}\n   🏷️ Теги: ${market.tags.join(', ')}\n   📊 Цены: ${market.outcomes.map((outcome, i) => `${outcome}: ${(market.prices[i] * 100).toFixed(1)}%`).join(' | ')}\n`).join('\n');
                        const response = {
                            summary,
                            apiUsage: `${result.apiUsage.requestsUsed}/${result.apiUsage.dailyLimit} запросов использовано, ${result.apiUsage.requestsRemaining} осталось`,
                            markets: formattedMarkets,
                            rawData: result.markets
                        };
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(response, null, 2),
                                },
                            ],
                        };
                    }
                    case 'get_sports_events': {
                        const result = await this.gammaClient.getSportsEvents();
                        const summary = `🏈 Найдено ${result.events.length} спортивных событий`;
                        const formattedEvents = result.events.map((event, index) => `${index + 1}. ${event.title}\n   📅 Начало: ${event.startDate ? new Date(event.startDate).toLocaleString('ru-RU') : 'Не указано'}\n   💰 Объём: $${(event.volume || 0).toLocaleString()} | 💧 Ликвидность: $${(event.liquidity || 0).toLocaleString()}\n   🏆 Маркетов: ${event.marketsCount}\n   🏷️ Теги: ${event.tags.join(', ')}\n`).join('\n');
                        const response = {
                            summary,
                            apiUsage: `${result.apiUsage.requestsUsed}/${result.apiUsage.dailyLimit} запросов использовано, ${result.apiUsage.requestsRemaining} осталось`,
                            events: formattedEvents,
                            rawData: result.events
                        };
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(response, null, 2),
                                },
                            ],
                        };
                    }
                    case 'get_markets_by_category': {
                        const tags = args?.tags || [];
                        const limit = args?.limit || 50;
                        if (!Array.isArray(tags) || tags.length === 0) {
                            throw new McpError(ErrorCode.InvalidParams, 'Tags array is required and cannot be empty');
                        }
                        const result = await this.gammaClient.getMarketsByCategory(tags, limit);
                        const summary = `Найдено ${result.markets.length} рынков в категориях: ${tags.join(', ')}`;
                        const formattedMarkets = result.markets.map((market, index) => `${index + 1}. ${market.question}\n   💰 Объём: $${market.volume.toLocaleString()} | 💧 Ликвидность: $${market.liquidity.toLocaleString()}\n   📊 Цены: ${market.outcomes.map((outcome, i) => `${outcome}: ${(market.prices[i] * 100).toFixed(1)}%`).join(' | ')}\n`).join('\n');
                        const response = {
                            summary,
                            category: tags.join(', '),
                            apiUsage: `${result.apiUsage.requestsUsed}/${result.apiUsage.dailyLimit} запросов использовано, ${result.apiUsage.requestsRemaining} осталось`,
                            markets: formattedMarkets,
                            rawData: result.markets
                        };
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(response, null, 2),
                                },
                            ],
                        };
                    }
                    case 'search_markets': {
                        const query = args?.query;
                        const limit = args?.limit || 30;
                        if (!query || typeof query !== 'string') {
                            throw new McpError(ErrorCode.InvalidParams, 'Query string is required');
                        }
                        const result = await this.gammaClient.searchMarkets(query, limit);
                        const summary = `Найдено ${result.markets.length} рынков по запросу: "${query}"`;
                        const formattedMarkets = result.markets.map((market, index) => `${index + 1}. ${market.question}\n   💰 Объём: $${market.volume.toLocaleString()} | 💧 Ликвидность: $${market.liquidity.toLocaleString()}\n   🏷️ Теги: ${market.tags.join(', ')}\n   📊 Цены: ${market.outcomes.map((outcome, i) => `${outcome}: ${(market.prices[i] * 100).toFixed(1)}%`).join(' | ')}\n`).join('\n');
                        const response = {
                            summary,
                            searchQuery: query,
                            apiUsage: `${result.apiUsage.requestsUsed}/${result.apiUsage.dailyLimit} запросов использовано, ${result.apiUsage.requestsRemaining} осталось`,
                            markets: formattedMarkets,
                            rawData: result.markets
                        };
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(response, null, 2),
                                },
                            ],
                        };
                    }
                    case 'get_market_details': {
                        const marketId = args?.marketId;
                        if (!marketId || typeof marketId !== 'string') {
                            throw new McpError(ErrorCode.InvalidParams, 'Market ID is required');
                        }
                        const result = await this.gammaClient.getMarket(marketId);
                        if (!result.market) {
                            return {
                                content: [
                                    {
                                        type: 'text',
                                        text: JSON.stringify({
                                            error: `Рынок с ID ${marketId} не найден`,
                                            apiUsage: `${result.apiUsage.requestsUsed}/${result.apiUsage.dailyLimit} запросов использовано`
                                        }, null, 2),
                                    },
                                ],
                            };
                        }
                        const market = result.market;
                        const formattedDetails = `📊 ${market.question}

💰 Объём: $${market.volume.toLocaleString()}
💧 Ликвидность: $${market.liquidity.toLocaleString()}
📅 Дата окончания: ${new Date(market.endDate).toLocaleString('ru-RU')}
🏷️ Теги: ${market.tags.join(', ')}
⚡ Статус: ${market.active ? 'Активен' : market.closed ? 'Закрыт' : 'Неактивен'}
${market.resolved ? '✅ Разрешён' : '⏳ Ожидает разрешения'}
${market.negRisk ? '⚠️ Негативный риск' : '✅ Обычный риск'}

📊 Варианты исходов:
${market.outcomes.map((outcome, i) => `   ${outcome}: ${(market.prices[i] * 100).toFixed(1)}% (${market.tokens[i].price.toFixed(4)} USD)`).join('\n')}

🔗 Slug: ${market.slug}`;
                        const response = {
                            summary: `Детали рынка: ${market.question}`,
                            marketDetails: formattedDetails,
                            apiUsage: `${result.apiUsage.requestsUsed}/${result.apiUsage.dailyLimit} запросов использовано, ${result.apiUsage.requestsRemaining} осталось`,
                            rawData: market
                        };
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(response, null, 2),
                                },
                            ],
                        };
                    }
                    case 'get_events': {
                        const limit = args?.limit || 20;
                        const active = args?.active !== false; // Default to true
                        const orderBy = args?.orderBy || 'volume';
                        const options = {
                            limit,
                            active,
                            orderBy: orderBy,
                            order: 'desc'
                        };
                        const result = await this.gammaClient.getEvents(options);
                        const summary = `Найдено ${result.events.length} событий`;
                        const formattedEvents = result.events.map((event, index) => `${index + 1}. ${event.title}\n   📊 Рынков: ${event.marketsCount} | 💰 Объём: $${event.volume?.toLocaleString() || 'N/A'}\n   🏷️ Теги: ${event.tags.join(', ')}\n   📅 ${event.startDate ? `Начало: ${new Date(event.startDate).toLocaleDateString('ru-RU')}` : ''} ${event.endDate ? `| Конец: ${new Date(event.endDate).toLocaleDateString('ru-RU')}` : ''}\n`).join('\n');
                        const response = {
                            summary,
                            apiUsage: `${result.apiUsage.requestsUsed}/${result.apiUsage.dailyLimit} запросов использовано, ${result.apiUsage.requestsRemaining} осталось`,
                            events: formattedEvents,
                            rawData: result.events
                        };
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(response, null, 2),
                                },
                            ],
                        };
                    }
                    case 'get_event_details': {
                        const eventId = args?.eventId;
                        if (!eventId || typeof eventId !== 'string') {
                            throw new McpError(ErrorCode.InvalidParams, 'Event ID is required');
                        }
                        const result = await this.gammaClient.getEvent(eventId);
                        if (!result.event) {
                            return {
                                content: [
                                    {
                                        type: 'text',
                                        text: JSON.stringify({
                                            error: `Событие с ID ${eventId} не найдено`,
                                            apiUsage: `${result.apiUsage.requestsUsed}/${result.apiUsage.dailyLimit} запросов использовано`
                                        }, null, 2),
                                    },
                                ],
                            };
                        }
                        const event = result.event;
                        const formattedDetails = `🎯 ${event.title}

${event.description ? `📝 Описание: ${event.description}\n` : ''}
📊 Рынков: ${event.marketsCount}
💰 Объём: $${event.volume?.toLocaleString() || 'N/A'}
💧 Ликвидность: $${event.liquidity?.toLocaleString() || 'N/A'}
🏷️ Теги: ${event.tags.join(', ')}
⚡ Статус: ${event.active ? 'Активно' : event.closed ? 'Закрыто' : 'Неактивно'}
📅 ${event.startDate ? `Начало: ${new Date(event.startDate).toLocaleString('ru-RU')}` : ''}
📅 ${event.endDate ? `Конец: ${new Date(event.endDate).toLocaleString('ru-RU')}` : ''}

${event.topMarkets && event.topMarkets.length > 0 ? `🔥 Топ рынки:
${event.topMarkets.map((market, i) => `   ${i + 1}. ${market.question} | Объём: $${market.volume.toLocaleString()}`).join('\n')}` : ''}

🔗 Slug: ${event.slug}`;
                        const response = {
                            summary: `Детали события: ${event.title}`,
                            eventDetails: formattedDetails,
                            apiUsage: `${result.apiUsage.requestsUsed}/${result.apiUsage.dailyLimit} запросов использовано, ${result.apiUsage.requestsRemaining} осталось`,
                            rawData: event
                        };
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(response, null, 2),
                                },
                            ],
                        };
                    }
                    case 'get_api_usage': {
                        const apiUsage = {
                            requestsUsed: this.gammaClient['requestCount'] || 0,
                            requestsRemaining: Math.max(0, 1000 - (this.gammaClient['requestCount'] || 0)),
                            dailyLimit: 1000,
                            resetTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
                            status: 'Gamma API не требует ключа - публичный доступ'
                        };
                        return {
                            content: [
                                {
                                    type: 'text',
                                    text: JSON.stringify(apiUsage, null, 2),
                                },
                            ],
                        };
                    }
                    default:
                        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
                }
            }
            catch (error) {
                if (error instanceof McpError) {
                    throw error;
                }
                const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
                throw new McpError(ErrorCode.InternalError, `Tool execution failed: ${errorMessage}`);
            }
        });
    }
    async run() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error('Polymarket Gamma MCP Server running on stdio');
    }
}
const server = new PolymarketGammaMcpServer();
server.run().catch(console.error);
//# sourceMappingURL=index.js.map