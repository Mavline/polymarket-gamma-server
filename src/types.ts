import { z } from 'zod';

// Gamma API Response Types
export const GammaMarketSchema = z.object({
  id: z.string(),
  question: z.string(),
  description: z.string().optional(),
  outcomes: z.array(z.string()),
  outcomePrices: z.array(z.string()),
  volume: z.string(),
  volumeNum: z.number(),
  liquidity: z.string(),
  liquidityNum: z.number(),
  endDateIso: z.string(),
  gameStartTime: z.string().optional(),
  secondsDelay: z.number().optional(),
  fpmm: z.string(),
  maker: z.string(),
  slug: z.string(),
  taker: z.string(),
  makerBaseFee: z.number(),
  takerBaseFee: z.number(),
  tags: z.array(z.string()),
  active: z.boolean(),
  closed: z.boolean(),
  archived: z.boolean(),
  resolving: z.boolean(),
  resolved: z.boolean(),
  marketMakerAddress: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  enableOrderBook: z.boolean(),
  orderPriceMinTickSize: z.number(),
  orderMinSize: z.number(),
  negRisk: z.boolean(),
  rewardsMinSize: z.string().optional(),
  rewardsMaxSpread: z.string().optional(),
  spread: z.number().optional(),
  groupItemTitle: z.string().optional(),
  groupItemThreshold: z.number().optional(),
  clobTokenIds: z.array(z.string()),
  conditionId: z.string(),
  questionId: z.string(),
  tokens: z.array(z.object({
    id: z.string(),
    outcome: z.string(),
    price: z.string(),
    winner: z.boolean().optional()
  }))
});

export const GammaEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  slug: z.string(),
  tags: z.array(z.string()),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  image: z.string().optional(),
  icon: z.string().optional(),
  active: z.boolean(),
  closed: z.boolean(),
  archived: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  markets: z.array(GammaMarketSchema).optional(),
  volume: z.string().optional(),
  volumeNum: z.number().optional(),
  liquidity: z.string().optional(),
  liquidityNum: z.number().optional()
});

export const GammaMarketsResponseSchema = z.object({
  data: z.array(GammaMarketSchema),
  count: z.number(),
  next_cursor: z.string().optional()
});

export const GammaEventsResponseSchema = z.object({
  data: z.array(GammaEventSchema),
  count: z.number(),
  next_cursor: z.string().optional()
});

// Processed types for MCP responses
export const ProcessedMarketSchema = z.object({
  id: z.string(),
  question: z.string(),
  description: z.string().optional(),
  outcomes: z.array(z.string()),
  prices: z.array(z.number()),
  volume: z.number(),
  liquidity: z.number(),
  endDate: z.string(),
  tags: z.array(z.string()),
  active: z.boolean(),
  closed: z.boolean(),
  resolved: z.boolean(),
  negRisk: z.boolean(),
  spread: z.number().optional(),
  slug: z.string(),
  tokens: z.array(z.object({
    id: z.string(),
    outcome: z.string(),
    price: z.number(),
    winner: z.boolean().optional()
  }))
});

export const ProcessedEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  slug: z.string(),
  tags: z.array(z.string()),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  active: z.boolean(),
  closed: z.boolean(),
  volume: z.number().optional(),
  liquidity: z.number().optional(),
  marketsCount: z.number(),
  topMarkets: z.array(ProcessedMarketSchema).optional()
});

// Export inferred types
export type GammaMarket = z.infer<typeof GammaMarketSchema>;
export type GammaEvent = z.infer<typeof GammaEventSchema>;
export type GammaMarketsResponse = z.infer<typeof GammaMarketsResponseSchema>;
export type GammaEventsResponse = z.infer<typeof GammaEventsResponseSchema>;
export type ProcessedMarket = z.infer<typeof ProcessedMarketSchema>;
export type ProcessedEvent = z.infer<typeof ProcessedEventSchema>;

// API Options
export interface GammaApiOptions {
  limit?: number;
  offset?: number;
  active?: boolean;
  closed?: boolean;
  archived?: boolean;
  order?: 'asc' | 'desc';
  orderBy?: 'volume' | 'liquidity' | 'endDate' | 'createdAt' | 'start_date';
  tag?: string;        // label-текст (например: 'sports')
  tagSlug?: string;    // slug-строка (например: 'mlb')
  tagId?: number;      // числовой id
  search?: string;
  negRisk?: boolean;
  startDate?: string; // Для фильтрации по дате начала (формат: YYYY-MM-DD)
  endDateMin?: string; // Для фильтрации по минимальной дате окончания (формат: YYYY-MM-DD)
  endDateMax?: string; // Для фильтрации по максимальной дате окончания (формат: YYYY-MM-DD)
}

export interface ApiUsage {
  requestsUsed: number;
  requestsRemaining: number;
  dailyLimit: number;
  resetTime?: string;
}
