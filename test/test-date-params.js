import { GammaApiClient } from '../dist/gammaApiClient.js';

// Создаем клиент API с увеличенными лимитами для тестирования
const client = new GammaApiClient();

async function testDateParams() {
  console.log('🧪 Тест: Тестирование параметров даты (БЕЗ ОГРАНИЧЕНИЙ)\n');
  
  try {
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowString = tomorrow.toISOString().split('T')[0];
    
    console.log(`📅 Сегодня: ${todayString}`);
    console.log(`📅 Завтра: ${tomorrowString}\n`);
    
    // Тест 1: Получение ВСЕХ событий на сегодня
    console.log('Тест 1: Поиск ВСЕХ событий на сегодня...');
    try {
      const result = await client.getEvents({
        // ВЫГРУЖАЕМ ВЕСЬ СПИСОК НА ДЕНЬ - БЕЗ ОГРАНИЧЕНИЙ!
        endDateMin: `${todayString}T00:00:00Z`,
        endDateMax: `${todayString}T23:59:59Z`,
        sortBy: 'volume',
        sortOrder: 'desc'
      });
      
      console.log(`   ✅ Получено ${result.events.length} событий на сегодня\n`);
      if (result.events.length > 0) {
        console.log('   📊 Первые 10 событий:');
        result.events.slice(0, 10).forEach((event, index) => {
          console.log(`   ${index + 1}. ${event.title} (${event.endDate || 'дата не указана'})`);
        });
        console.log('');
      }
    } catch (error) {
      console.error(`   ❌ Ошибка: ${error.message}`);
      if (error.response) {
        console.error(`   Status: ${error.response.status}`);
        console.error(`   Data: ${JSON.stringify(error.response.data)}`);
      }
      console.log('');
    }
    
    // Тест 2: Получение ВСЕХ событий на сегодня и завтра
    console.log('Тест 2: Поиск ВСЕХ событий на сегодня и завтра...');
    try {
      const result = await client.getEvents({
        // ВЫГРУЖАЕМ ВЕСЬ СПИСОК НА ДВА ДНЯ - БЕЗ ОГРАНИЧЕНИЙ!
        endDateMin: `${todayString}T00:00:00Z`,
        endDateMax: `${tomorrowString}T23:59:59Z`,
        sortBy: 'volume',
        sortOrder: 'desc'
      });
      
      console.log(`   ✅ Получено ${result.events.length} событий на сегодня и завтра\n`);
      if (result.events.length > 0) {
        console.log('   📊 Первые 10 событий:');
        result.events.slice(0, 10).forEach((event, index) => {
          console.log(`   ${index + 1}. ${event.title} (${event.endDate || 'дата не указана'})`);
        });
        console.log('');
      }
    } catch (error) {
      console.error(`   ❌ Ошибка: ${error.message}`);
      if (error.response) {
        console.error(`   Status: ${error.response.status}`);
        console.error(`   Data: ${JSON.stringify(error.response.data)}`);
      }
      console.log('');
    }
    
    // Тест 3: Получение ВСЕХ спортивных событий на сегодня
    console.log('Тест 3: Поиск ВСЕХ спортивных событий на сегодня...');
    try {
      const result = await client.getSportsEvents({
        // ВЫГРУЖАЕМ ВЕСЬ СПИСОК СПОРТИВНЫХ СОБЫТИЙ НА ДЕНЬ - БЕЗ ОГРАНИЧЕНИЙ!
        endDateMin: `${todayString}T00:00:00Z`,
        endDateMax: `${todayString}T23:59:59Z`,
        sortBy: 'volume',
        sortOrder: 'desc'
      });
      
      console.log(`   ✅ Получено ${result.events.length} спортивных событий на сегодня\n`);
      if (result.events.length > 0) {
        console.log('   📊 Первые 10 событий:');
        result.events.slice(0, 10).forEach((event, index) => {
          console.log(`   ${index + 1}. ${event.title} (${event.endDate || 'дата не указана'})`);
        });
        console.log('');
      }
    } catch (error) {
      console.error(`   ❌ Ошибка: ${error.message}`);
      if (error.response) {
        console.error(`   Status: ${error.response.status}`);
        console.error(`   Data: ${JSON.stringify(error.response.data)}`);
      }
      console.log('');
    }
    
    // Тест 4: Получение ВСЕХ событий на следующую неделю
    console.log('Тест 4: Поиск ВСЕХ событий на следующую неделю...');
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const nextWeekString = nextWeek.toISOString().split('T')[0];
    
    try {
      const result = await client.getEvents({
        // ВЫГРУЖАЕМ ВЕСЬ СПИСОК НА НЕДЕЛЮ - БЕЗ ОГРАНИЧЕНИЙ!
        endDateMin: `${todayString}T00:00:00Z`,
        endDateMax: `${nextWeekString}T23:59:59Z`,
        sortBy: 'start_date',
        sortOrder: 'asc'
      });
      
      console.log(`   ✅ Получено ${result.events.length} событий на следующую неделю\n`);
      if (result.events.length > 0) {
        console.log('   📊 Первые 10 событий:');
        result.events.slice(0, 10).forEach((event, index) => {
          console.log(`   ${index + 1}. ${event.title} (${event.endDate || 'дата не указана'})`);
        });
        console.log('');
      }
    } catch (error) {
      console.error(`   ❌ Ошибка: ${error.message}`);
      if (error.response) {
        console.error(`   Status: ${error.response.status}`);
        console.error(`   Data: ${JSON.stringify(error.response.data)}`);
      }
      console.log('');
    }
    
  } catch (error) {
    console.error('❌ Общая ошибка при выполнении теста:', error.message);
  }
}

// Запускаем тест
testDateParams()
  .then(() => {
    console.log('\n🏁 ТЕСТ ВЫПОЛНЕН: Все тесты параметров даты завершены БЕЗ ОГРАНИЧЕНИЙ!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Тест завершился с ошибкой:', error);
    process.exit(1);
  });