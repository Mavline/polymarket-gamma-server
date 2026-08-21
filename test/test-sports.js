import { GammaApiClient } from '../dist/gammaApiClient.js';

async function testSportsEvents() {
  console.log('Тестирование: Поиск событий ЧЕРЕЗ ФИЛЬТРАЦИЮ по спортивным ключевым словам среди всех событий сегодня...\n');
  
  const client = new GammaApiClient();
  
  try {
    // Получаем сегодняшнюю дату в формате YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0];
    console.log(`Текущая дата: ${today}\n`);
    
    console.log('Тест: Получение ВСЕХ событий сегодняшнего дня (Gamma API не имеет запроса по отраслям)...');
    const result = await client.getEvents({
      // ВЫГРУЖАЕМ ВЕСЬ СПИСОК НА ДЕНЬ - БЕЗ ОГРАНИЧЕНИЙ!
      endDateMin: `${today}T00:00:00Z`,
      endDateMax: `${today}T23:59:59Z`,
      sortBy: 'volume',
      sortOrder: 'desc'
    });
    
    console.log(`Успешно получено ${result.events.length} событий`);
    console.log(`API Usage: ${result.apiUsage.requestsUsed}/${result.apiUsage.dailyLimit}`);
    
    // ВАЖНО: Gamma API НЕ ВЕРИФИЦИРУЕТ ОТРАСЛЬ!
    // Мы просто фильтруем события по ключевым словам в названии и тегах
    const sportKeywords = ['mlb', 'nba', 'nfl', 'tennis', 'soccer', 'football', 'basketball',
                          'hockey', 'golf', 'boxing', 'mma', 'fight', 'match', 'game', 'champion'];
    
    const sportsEvents = result.events.filter(event => {
      const title = event.title.toLowerCase();
      const tags = event.tags.map(tag => tag.toLowerCase());
      // Простой поиск по ключевым словам - это НЕ официальная классификация API
      return sportKeywords.some(keyword =>
        title.includes(keyword) || tags.some(tag => tag.includes(keyword))
      );
    });
    
    console.log(`\nНайдено ${sportsEvents.length} событий с ВЕРДИКТОМ ПО КЛЮЧЕВЫМ СЛОВАМ из ${result.events.length} общих событий`);
    console.log('(!) Это события, которые МОГУТ быть спортивными на основе их названия и тегов');
    console.log('(!) Gamma API НЕ предоставляет официальной классификации по отраслям!\n');
    
    if (sportsEvents.length > 0) {
      console.log('Статистика по ключевым словам:');
      const sportStats = {};
      sportsEvents.forEach(event => {
        const title = event.title.toLowerCase();
        if (title.includes('mlb')) sportStats['mlb'] = (sportStats['mlb'] || 0) + 1;
        else if (title.includes('nba')) sportStats['nba'] = (sportStats['nba'] || 0) + 1;
        else if (title.includes('nfl')) sportStats['nfl'] = (sportStats['nfl'] || 0) + 1;
        else if (title.includes('tennis')) sportStats['tennis'] = (sportStats['tennis'] || 0) + 1;
        else if (title.includes('soccer') || title.includes('football')) sportStats['soccer'] = (sportStats['soccer'] || 0) + 1;
        else if (title.includes('hockey')) sportStats['hockey'] = (sportStats['hockey'] || 0) + 1;
        else if (title.includes('golf')) sportStats['golf'] = (sportStats['golf'] || 0) + 1;
        else if (title.includes('boxing') || title.includes('mma') || title.includes('fight')) sportStats['combat'] = (sportStats['combat'] || 0) + 1;
        else sportStats['other'] = (sportStats['other'] || 0) + 1;
      });
      
      Object.entries(sportStats).forEach(([sport, count]) => {
        console.log(`   ${sport.toUpperCase()}: ${count} событий`);
      });
      
      console.log('\nПримеры событий с ВЕРДИКТОМ по ключевым словам:');
      sportsEvents.slice(0, 10).forEach((event, index) => {
        console.log(`\n${index + 1}. ${event.title}`);
        console.log(`   Окончание: ${event.endDate ? new Date(event.endDate).toLocaleString('ru-RU') : 'Не указано'}`);
        console.log(`   Объём: $${(event.volume || 0).toLocaleString()}`);
        console.log(`   Ликвидность: $${(event.liquidity || 0).toLocaleString()}`);
        console.log(`   Маркетов: ${event.marketsCount}`);
        console.log(`   Теги: ${event.tags.join(', ')}`);
      });
    } else {
      console.log('События с ключевыми словами, похожими на спортивные, не найдены');
    }
    
    console.log('\nПримечание: Gamma API НЕ ПРЕДОСТАВЛЯЕТ официальной классификации по отраслям!');
    console.log('Данный тест лишь ФИЛЬТРУЕТ события по ключевым словам в названии и тегах.');
    console.log('Полноценные спортивные события Polymarket находятся в CLOB API.');
    
  } catch (error) {
    console.error('Ошибка при тестировании:', error.message);
    console.error('Детали:', error);
  }
}

testSportsEvents()
  .then(() => {
    console.log('\nТЕСТ ВЫПОЛНЕН: Фильтрация событий по ключевым словам завершена!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\nТест завершился с ошибкой:', error);
    process.exit(1);
  });
