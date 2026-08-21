import { GammaApiClient } from '../dist/gammaApiClient.js';

// Создаем клиент API с увеличенными лимитами для тестирования
const client = new GammaApiClient();

async function testTodayEvents() {
  console.log('[TEST] Получение ВСЕХ событий сегодняшнего дня (БЕЗ ОГРАНИЧЕНИЙ)\n');
  
  try {
    // Получаем сегодняшнюю дату в формате YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0];
    console.log(`[INFO] Текущая дата: ${today}\n`);
    
    // Получаем все события сегодняшнего дня (без ограничения количества)
    const { events, apiUsage } = await client.getEvents({
      // ВЫГРУЖАЕМ ВЕСЬ СПИСОК НА ДЕНЬ - БЕЗ ОГРАНИЧЕНИЙ!
      endDateMin: `${today}T00:00:00Z`,
      endDateMax: `${today}T23:59:59Z`,
      sortBy: 'volume',
      sortOrder: 'desc'
    });
    
    console.log(`[SUCCESS] Получено ${events.length} событий (ВСЕ без ограничений!)`);
    
    if (events.length > 0) {
      console.log('\n[INFO] Первые 10 событий (из всего списка):');
      events.slice(0, 10).forEach((event, index) => {
        console.log(`${index + 1}. ${event.title}`);
        if (event.startDate) {
          console.log(`   Дата: ${event.startDate}`);
        }
        if (event.endDate) {
          console.log(`   Дата завершения: ${event.endDate}`);
        }
        if (event.volume) {
          console.log(`   Объем: ${event.volume}`);
        }
        console.log(''); // Пустая строка для читаемости
      });
      
      // Дополнительная информация по типам событий
      const tagCounts = {};
      events.forEach(event => {
        if (event.tags && event.tags.length > 0) {
          event.tags.forEach(tag => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
          });
        }
      });
      
      console.log('\n[INFO] Статистика по тегам событий:');
      Object.entries(tagCounts).forEach(([tag, count]) => {
        console.log(`   ${tag}: ${count} событий`);
      });
    } else {
      console.log('[WARNING] События на сегодняшний день не найдены');
    }
    
    console.log('\n[INFO] Статистика использования API:');
    console.log(`   Использовано запросов: ${apiUsage.requestsUsed}`);
    console.log(`   Осталось запросов: ${apiUsage.requestsRemaining}`);
    console.log(`   Дневной лимит: ${apiUsage.dailyLimit}`);
    
  } catch (error) {
    console.error('[ERROR] Ошибка при выполнении теста:', error.message);
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Data: ${JSON.stringify(error.response.data)}`);
    }
  }
}

// Запускаем тест
testTodayEvents()
  .then(() => {
    console.log('\n[END] Тест завершен');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n[ERROR] Тест завершился с ошибкой:', error);
    process.exit(1);
  });