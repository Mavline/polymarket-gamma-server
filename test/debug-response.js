import { GammaApiClient } from '../dist/gammaApiClient.js';

// Создаем клиент API Gamma API
const client = new GammaApiClient();

// Определяем сегодняшнюю дату
const today = new Date();
const todayStr = today.toISOString().split('T')[0];
console.log(`Отладка ответа API на ${todayStr}`);

async function debugApiResponse() {
  try {
    console.log('\n=== Отладка получения событий с endDateMin ===');
    const response = await client.getEvents({
      endDateMin: todayStr,
      limit: 5,
      orderBy: 'volume'
    });
    
    console.log('Тип ответа:', typeof response);
    console.log('Ответ API (полный):');
    console.log(JSON.stringify(response, null, 2));
    
    return response;
  } catch (error) {
    console.error('❌ Ошибка при отладке:', error.message);
    if (error.response) {
      console.error('Данные ответа:', error.response.data);
    }
    return null;
  }
}

// Запускаем отладку
(async () => {
  console.log('=== Отладка ответа Gamma API ===');
  console.log(`Использовано запросов: ${client.requestCount}`);
  
  await debugApiResponse();
  console.log(`Использовано запросов после отладки: ${client.requestCount}`);
  
  console.log('\n=== Отладка завершена ===');
})();