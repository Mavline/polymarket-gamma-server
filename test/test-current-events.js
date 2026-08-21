import axios from 'axios';

console.log('🔍 Поиск текущих/открытых событий...\n');

// Тест 1: Поиск открытых событий
async function testOpenEvents() {
  console.log('1️⃣ Поиск открытых событий (closed=false):');
  try {
    const { data } = await axios.get('https://gamma-api.polymarket.com/events', {
      params: { 
        closed: false,
        limit: 20
      }
    });
    console.log(`✅ Найдено ${data.length} открытых событий`);
    
    // Показываем первые 5
    console.log('📋 Первые 5 открытых событий:');
    data.slice(0, 5).forEach((event, i) => {
      const startDate = event.start_date || event.startDate || 'Не указана';
      console.log(`${i+1}. ${event.title}`);
      console.log(`   Дата: ${startDate}`);
      console.log(`   Активно: ${event.active}, Закрыто: ${event.closed}`);
    });
    
    return data;
  } catch (err) {
    console.error('❌ Ошибка:', err.response?.status, err.message);
    return null;
  }
}

// Тест 2: Поиск активных событий
async function testActiveEvents() {
  console.log('\n2️⃣ Поиск активных событий (active=true):');
  try {
    const { data } = await axios.get('https://gamma-api.polymarket.com/events', {
      params: { 
        active: true,
        limit: 20
      }
    });
    console.log(`✅ Найдено ${data.length} активных событий`);
    
    // Фильтруем по дате - ищем события 2025 года
    const current2025 = data.filter(event => {
      const startDate = event.start_date || event.startDate || '';
      return startDate.includes('2025');
    });
    
    console.log(`📅 Из них ${current2025.length} событий 2025 года:`);
    current2025.forEach((event, i) => {
      console.log(`${i+1}. ${event.title}`);
      console.log(`   Дата: ${event.start_date || event.startDate}`);
    });
    
    return data;
  } catch (err) {
    console.error('❌ Ошибка:', err.response?.status, err.message);
    return null;
  }
}

// Тест 3: Поиск событий с archived=false
async function testNonArchivedEvents() {
  console.log('\n3️⃣ Поиск неархивированных событий (archived=false):');
  try {
    const { data } = await axios.get('https://gamma-api.polymarket.com/events', {
      params: { 
        archived: false,
        limit: 20
      }
    });
    console.log(`✅ Найдено ${data.length} неархивированных событий`);
    
    // Ищем спортивные события
    const sportsEvents = data.filter(event => 
      event.title?.toLowerCase().includes('sport') ||
      event.title?.toLowerCase().includes('mlb') ||
      event.title?.toLowerCase().includes('baseball') ||
      event.title?.toLowerCase().includes('nfl') ||
      event.title?.toLowerCase().includes('nba')
    );
    
    console.log(`🏈 Из них ${sportsEvents.length} спортивных:`);
    sportsEvents.forEach((event, i) => {
      console.log(`${i+1}. ${event.title}`);
      console.log(`   Дата: ${event.start_date || event.startDate || 'Не указана'}`);
      console.log(`   Статус: активно=${event.active}, закрыто=${event.closed}, архив=${event.archived}`);
    });
    
    return data;
  } catch (err) {
    console.error('❌ Ошибка:', err.response?.status, err.message);
    return null;
  }
}

// Тест 4: Комбинированный запрос
async function testCombined() {
  console.log('\n4️⃣ Комбинированный запрос (active=true, closed=false, archived=false):');
  try {
    const { data } = await axios.get('https://gamma-api.polymarket.com/events', {
      params: { 
        active: true,
        closed: false,
        archived: false,
        limit: 50
      }
    });
    console.log(`✅ Найдено ${data.length} подходящих событий`);
    
    if (data.length > 0) {
      console.log('📋 Все найденные события:');
      data.forEach((event, i) => {
        const startDate = event.start_date || event.startDate || 'Не указана';
        console.log(`${i+1}. ${event.title}`);
        console.log(`   Дата: ${startDate}`);
        console.log(`   Объем: ${event.volume || 0}`);
      });
    }
    
    return data;
  } catch (err) {
    console.error('❌ Ошибка:', err.response?.status, err.message);
    return null;
  }
}

// Тест 5: Попробуем offset для получения более новых событий
async function testWithOffset() {
  console.log('\n5️⃣ Поиск с offset=50 (более новые события):');
  try {
    const { data } = await axios.get('https://gamma-api.polymarket.com/events', {
      params: { 
        offset: 50,
        limit: 20
      }
    });
    console.log(`✅ Найдено ${data.length} событий с offset=50`);
    
    // Ищем события 2025 года
    const recent = data.filter(event => {
      const startDate = event.start_date || event.startDate || '';
      return startDate.includes('2025');
    });
    
    console.log(`📅 События 2025 года: ${recent.length}`);
    recent.forEach((event, i) => {
      console.log(`${i+1}. ${event.title} (${event.start_date || event.startDate})`);
    });
    
    return data;
  } catch (err) {
    console.error('❌ Ошибка:', err.response?.status, err.message);
    return null;
  }
}

// Запуск всех тестов
async function runTests() {
  const openEvents = await testOpenEvents();
  const activeEvents = await testActiveEvents();
  const nonArchivedEvents = await testNonArchivedEvents();
  const combinedEvents = await testCombined();
  const offsetEvents = await testWithOffset();
  
  console.log('\n📊 ИТОГИ:');
  console.log(`Открытые события: ${openEvents?.length || 0}`);
  console.log(`Активные события: ${activeEvents?.length || 0}`);
  console.log(`Неархивированные: ${nonArchivedEvents?.length || 0}`);
  console.log(`Комбинированные: ${combinedEvents?.length || 0}`);
  console.log(`С offset=50: ${offsetEvents?.length || 0}`);
  
  // Общий вывод
  const totalUnique = new Set([
    ...(openEvents || []).map(e => e.id),
    ...(activeEvents || []).map(e => e.id),
    ...(nonArchivedEvents || []).map(e => e.id),
    ...(combinedEvents || []).map(e => e.id),
    ...(offsetEvents || []).map(e => e.id)
  ]).size;
  
  console.log(`\n🎯 Всего уникальных событий найдено: ${totalUnique}`);
}

runTests().catch(console.error);
