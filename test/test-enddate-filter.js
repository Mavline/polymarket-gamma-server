import { GammaApiClient } from '../dist/gammaApiClient.js';

// Создаем клиент API Gamma API
const client = new GammaApiClient();

// Определяем сегодняшнюю дату
const today = new Date();
const todayStr = today.toISOString().split('T')[0];
console.log(`Тестирование фильтрации по end_date на ${todayStr}`);

async function testEndDateFilter() {
  try {
    console.log('\n=== Тест 1: Получение событий с end_date_min/end_date_max ===');
    const response = await client.getEvents({
      endDateMin: todayStr,
      endDateMax: todayStr,
      limit: 20,
      orderBy: 'volume'
    });
    
    const events = response.events || [];
    
    console.log(`✅ Найдено событий за сегодня: ${events.length}`);
    
    // Выводим детальную информацию по первым 3 событиям
    console.log('\nПервые 3 события:');
    events.slice(0, 3).forEach((event, index) => {
      console.log(`\nСобытие ${index + 1}:`);
      console.log(`- ID: ${event.id}`);
      console.log(`- Название: ${event.title}`);
      console.log(`- Слэг: ${event.slug}`);
      console.log(`- Тэги: ${event.tags.join(', ')}`);
      console.log(`- Начало: ${event.startDate}`);
      console.log(`- Окончание: ${event.endDate}`);
      console.log(`- Активно: ${event.active}`);
      if (event.volumeNum) console.log(`- Объем: ${event.volumeNum}`);
    });
    
    return events;
  } catch (error) {
    console.error('❌ Ошибка в тесте фильтрации по end_date:', error.message);
    return [];
  }
}

async function testSportsEventsWithEndDate() {
  try {
    console.log('\n\n=== Тест 2: Получение спортивных событий с end_date_min/end_date_max ===');
    
    // Тест с разными спортивными тегами
    const sportsTags = ['mlb-game', 'nba-game', 'nfl-game', 'tennis-match', 'soccer-match'];
    let sportsEvents = [];
    
    for (const tag of sportsTags) {
      console.log(`\nПроверка тега: ${tag}`);
      const response = await client.getEvents({
        endDateMin: todayStr,
        endDateMax: todayStr,
        tagSlug: tag,
        limit: 20
      });
      
      const events = response.events || [];
      
      console.log(`- Найдено событий с тегом ${tag}: ${events.length}`);
      sportsEvents = [...sportsEvents, ...events];
    }
    
    console.log(`\n✅ Всего спортивных событий за сегодня: ${sportsEvents.length}`);
    
    // Выводим детальную информацию по первым 3 спортивным событиям
    console.log('\nПервые 3 спортивных события:');
    sportsEvents.slice(0, 3).forEach((event, index) => {
      console.log(`\nСобытие ${index + 1}:`);
      console.log(`- ID: ${event.id}`);
      console.log(`- Название: ${event.title}`);
      console.log(`- Слэг: ${event.slug}`);
      console.log(`- Тэги: ${event.tags.join(', ')}`);
      console.log(`- Начало: ${event.startDate}`);
      console.log(`- Окончание: ${event.endDate}`);
      console.log(`- Активно: ${event.active}`);
      if (event.volumeNum) console.log(`- Объем: ${event.volumeNum}`);
    });
    
    return sportsEvents;
  } catch (error) {
    console.error('❌ Ошибка в тесте спортивных событий с end_date:', error.message);
    return [];
  }
}

async function testWeekEventsWithEndDate() {
  try {
    console.log('\n\n=== Тест 3: Получение событий на следующую неделю с end_date_min/end_date_max ===');
    
    // Определяем даты на неделю вперед
    const weekLater = new Date();
    weekLater.setDate(weekLater.getDate() + 7);
    const weekLaterStr = weekLater.toISOString().split('T')[0];
    
    console.log(`Поиск событий с ${todayStr} по ${weekLaterStr}`);
    
    const response = await client.getEvents({
      endDateMin: todayStr,
      endDateMax: weekLaterStr,
      limit: 20
    });
    
    const events = response.events || [];
    
    console.log(`✅ Найдено событий на следующую неделю: ${events.length}`);
    
    // Выводим детальную информацию по первым 5 событиям
    console.log('\nПервые 5 событий:');
    events.slice(0, 5).forEach((event, index) => {
      console.log(`\nСобытие ${index + 1}:`);
      console.log(`- ID: ${event.id}`);
      console.log(`- Название: ${event.title}`);
      console.log(`- Слэг: ${event.slug}`);
      console.log(`- Тэги: ${event.tags.join(', ')}`);
      console.log(`- Начало: ${event.startDate}`);
      console.log(`- Окончание: ${event.endDate}`);
      console.log(`- Активно: ${event.active}`);
      if (event.volumeNum) console.log(`- Объем: ${event.volumeNum}`);
    });
    
    return events;
  } catch (error) {
    console.error('❌ Ошибка в тесте событий на неделю с end_date:', error.message);
    return [];
  }
}

// Запускаем все тесты
(async () => {
  console.log('=== Тестирование фильтрации по end_date для Polymarket Gamma API ===');
  console.log(`Использовано запросов: ${client.requestCount}`);
  
  await testEndDateFilter();
  console.log(`Использовано запросов после теста 1: ${client.requestCount}`);
  
  await testSportsEventsWithEndDate();
  console.log(`Использовано запросов после теста 2: ${client.requestCount}`);
  
  await testWeekEventsWithEndDate();
  console.log(`Использовано запросов после теста 3: ${client.requestCount}`);
  
  console.log('\n=== Тестирование завершено ===');
})();