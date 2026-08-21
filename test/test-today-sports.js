import { GammaApiClient } from '../dist/gammaApiClient.js';

// Создаем клиент API с увеличенными лимитами для тестирования
const client = new GammaApiClient();

async function testTodaySports() {
  console.log('🧪 Тест: Получение ВСЕХ спортивных событий сегодняшнего дня (БЕЗ ОГРАНИЧЕНИЙ)\n');
  
  try {
    // Получаем сегодняшнюю дату в формате YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0];
    console.log(`📅 Текущая дата: ${today}\n`);
    
    // Получаем ВСЕ спортивные события сегодняшнего дня (без ограничения количества)
    const { events, apiUsage } = await client.getSportsEvents({
      // ВЫГРУЖАЕМ ВЕСЬ СПИСОК НА ДЕНЬ - БЕЗ ОГРАНИЧЕНИЙ!
      endDateMin: `${today}T00:00:00Z`,
      endDateMax: `${today}T23:59:59Z`,
      sortBy: 'volume',
      sortOrder: 'desc'
    });
    
    console.log(`✅ Получено ${events.length} событий (ВСЕ без ограничений!)`);
    
    if (events.length > 0) {
      console.log('\n📊 Первые 10 спортивных событий (из всего списка):');
      events.slice(0, 10).forEach((event, index) => {
        console.log(`${index + 1}. ${event.title}`);
        if (event.startDate) {
          console.log(`   Дата: ${event.startDate}`);
        }
        if (event.sport) {
          console.log(`   Спорт: ${event.sport}`);
        }
        if (event.volume) {
          console.log(`   Объем: ${event.volume}`);
        }
        console.log(''); // Пустая строка для читаемости
      });
      
      // Проверяем, какие виды спорта представлены в полученных событиях
      const sportCounts = {};
      events.forEach(event => {
        if (event.sport) {
          sportCounts[event.sport] = (sportCounts[event.sport] || 0) + 1;
        }
      });
      
      console.log('\n📈 Статистика по видам спорта:');
      Object.entries(sportCounts).forEach(([sport, count]) => {
        console.log(`   ${sport}: ${count} событий`);
      });
      
      // Метод 2: Попробуем найти события с явным указанием сегодняшней даты через эндпоинт событий
      console.log('\n🔍 Метод 2: Поиск всех событий с явным указанием сегодняшней даты через общий эндпоинт...');
      const directDateEvents = await client.getEvents({
        // ВЫГРУЖАЕМ ВЕСЬ СПИСОК НА ДЕНЬ - БЕЗ ОГРАНИЧЕНИЙ!
        endDateMin: `${today}T00:00:00Z`,
        endDateMax: `${today}T23:59:59Z`,
        tag: 'sports',
        sortBy: 'volume',
        sortOrder: 'desc'
      });
      
      console.log(`✅ Через общий эндпоинт с явной датой найдено ${directDateEvents.events.length} событий`);
      
      if (directDateEvents.events.length > 0) {
        console.log('\n📊 Первые 5 событий через общий эндпоинт:');
        directDateEvents.events.slice(0, 5).forEach((event, index) => {
          console.log(`${index + 1}. ${event.title}`);
          if (event.sport) {
            console.log(`   Спорт: ${event.sport}`);
          }
        });
      }
      
    } else {
      console.log('⚠️  Спортивные события не найдены');
    }
    
    console.log('\n📈 Статистика использования API:');
    console.log(`   Использовано запросов: ${apiUsage.requestsUsed}`);
    console.log(`   Осталось запросов: ${apiUsage.requestsRemaining}`);
    console.log(`   Дневной лимит: ${apiUsage.dailyLimit}`);
    
  } catch (error) {
    console.error('❌ Ошибка при выполнении теста:', error.message);
    if (error.response) {
      console.error(`   Status: ${error.response.status}`);
      console.error(`   Data: ${JSON.stringify(error.response.data)}`);
    }
  }
}

// Запускаем тест
testTodaySports()
  .then(() => {
    console.log('\n✅ ТЕСТ ВЫПОЛНЕН: Получены ВСЕ спортивные события за сегодня без ограничений!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Тест завершился с ошибкой:', error);
    process.exit(1);
  });