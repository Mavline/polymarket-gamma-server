# Конфигурация Windsurf MCP для Polymarket Gamma Server

## 📋 Инструкция по добавлению сервера

### 1. Откройте файл конфигурации MCP
Путь: `C:\Users\pavelk\.codeium\windsurf\mcp_config.json`

### 2. Добавьте конфигурацию сервера

```json
{
  "mcpServers": {
    "polymarket-gamma": {
      "command": "node",
      "args": [
        "C:/Users/pavelk/Desktop/Projects/my_own/Bet/polymarket/mcp-servers/polymarket-gamma-server/dist/index.js"
      ],
      "cwd": "C:/Users/pavelk/Desktop/Projects/my_own/Bet/polymarket/mcp-servers/polymarket-gamma-server"
    }
  }
}
```

### 3. Перезапустите Windsurf
Полностью закройте и откройте Windsurf для применения изменений.

### 4. Проверьте подключение
После перезапуска сервер должен быть доступен с инструментами:
- `get_trending_markets`
- `get_markets_by_category` 
- `search_markets`
- `get_market_details`
- `get_events`
- `get_event_details`
- `get_api_usage`

## 🔧 Устранение неполадок

### Проблема: Сервер не запускается
**Решение:** Убедитесь, что проект собран:
```bash
cd C:\Users\pavelk\Desktop\Projects\my_own\Bet\polymarket\mcp-servers\polymarket-gamma-server
npm run build
```

### Проблема: Путь не найден
**Решение:** Проверьте абсолютные пути в конфигурации и убедитесь, что файл `dist/index.js` существует.

### Проблема: Ошибки зависимостей
**Решение:** Переустановите зависимости:
```bash
npm install
npm run build
```

## ✅ Тестирование

Проверьте работу сервера независимо от Windsurf:
```bash
npm test
```

Должен показать успешное подключение к Polymarket Gamma API и получение данных о рынках.

## 📊 Пример использования в Windsurf

После успешного подключения вы сможете использовать команды:

```
Получи топ-5 трендовых рынков Polymarket
```

```
Найди рынки по категории "Politics"
```

```
Покажи детали рынка с ID "12345"
```

Сервер вернёт форматированные данные на русском языке с объёмами, ликвидностью, ценами и другой аналитической информацией.
