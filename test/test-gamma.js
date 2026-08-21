#!/usr/bin/env node

import { GammaApiClient } from '../dist/gammaApiClient.js';

async function testGammaApi() {
  console.log('🧪 Тестирование Polymarket Gamma API...');
  
  const client = new GammaApiClient();
  
  try {
    // Test 1: Get trending markets
    console.log('\n📈 Тест 1: Получение трендовых рынков...');
    const trendingResult = await client.getTrendingMarkets(5);
    console.log(`✅ Найдено ${trendingResult.markets.length} трендовых рынков`);
    
    if (trendingResult.markets.length > 0) {
      const topMarket = trendingResult.markets[0];
      console.log(`🔥 Топ рынок: ${topMarket.question}`);
      console.log(`   💰 Объём: $${topMarket.volume.toLocaleString()}`);
      console.log(`   💧 Ликвидность: $${topMarket.liquidity.toLocaleString()}`);
      console.log(`   🏷️ Теги: ${topMarket.tags.join(', ')}`);
      console.log(`   📊 Цены: ${topMarket.outcomes.map((outcome, i) => `${outcome}: ${(topMarket.prices[i] * 100).toFixed(1)}%`).join(' | ')}`);
    }
    
    // Test 2: Search markets
    console.log('\n🔍 Тест 2: Поиск рынков по запросу "Trump"...');
    const searchResult = await client.searchMarkets('Trump', 3);
    console.log(`✅ Найдено ${searchResult.markets.length} рынков по запросу "Trump"`);
    
    if (searchResult.markets.length > 0) {
      searchResult.markets.forEach((market, index) => {
        console.log(`   ${index + 1}. ${market.question}`);
        console.log(`      💰 Объём: $${market.volume.toLocaleString()}`);
      });
    }
    
    // Test 3: Get markets by category
    console.log('\n🏷️ Тест 3: Получение рынков категории "Politics"...');
    const categoryResult = await client.getMarketsByCategory(['Politics'], 3);
    console.log(`✅ Найдено ${categoryResult.markets.length} политических рынков`);
    
    if (categoryResult.markets.length > 0) {
      categoryResult.markets.forEach((market, index) => {
        console.log(`   ${index + 1}. ${market.question}`);
        console.log(`      💧 Ликвидность: $${market.liquidity.toLocaleString()}`);
      });
    }
    
    // Test 4: Get events
    console.log('\n🎯 Тест 4: Получение событий...');
    const eventsResult = await client.getEvents({ limit: 3, active: true });
    console.log(`✅ Найдено ${eventsResult.events.length} активных событий`);
    
    if (eventsResult.events.length > 0) {
      eventsResult.events.forEach((event, index) => {
        console.log(`   ${index + 1}. ${event.title}`);
        console.log(`      📊 Рынков: ${event.marketsCount} | 💰 Объём: $${event.volume?.toLocaleString() || 'N/A'}`);
      });
    }
    
    // Test 5: API Usage
    console.log('\n📊 API Usage:');
    const apiUsage = client['getApiUsage']();
    console.log(`   Запросов использовано: ${apiUsage.requestsUsed}`);
    console.log(`   Запросов осталось: ${apiUsage.requestsRemaining}`);
    console.log(`   Дневной лимит: ${apiUsage.dailyLimit}`);
    
    console.log('\n✅ Все тесты пройдены успешно!');
    
  } catch (error) {
    console.error('❌ Ошибка при тестировании:', error.message);
    console.error('Детали:', error);
  }
}

testGammaApi();
