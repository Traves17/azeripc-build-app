import express from 'express';
import cors from 'cors';
import { createRouter } from './routes.js';
import { MemStorage } from './storage.js';
import { RealPriceScraper } from './real-price-scraper.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const storage = new MemStorage();
const priceScraper = new RealPriceScraper();

// Инициализируем актуальные цены при запуске
async function initializePrices() {
  console.log('🚀 Загружаю актуальные цены с реальных магазинов...');
  const components = await priceScraper.scrapeAllRealPrices();
  await storage.updatePrices(components);
  console.log(`✅ Загружено ${components.length} компонентов с актуальными ценами`);
}

// Автообновление цен каждые 15 минут
setInterval(async () => {
  console.log('🔄 Обновляю цены...');
  const components = await priceScraper.scrapeAllRealPrices();
  await storage.updatePrices(components);
}, 15 * 60 * 1000);

app.use(createRouter(storage));

// Статические файлы
app.use(express.static('client/dist'));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile('index.html', { root: 'client/dist' });
});

app.listen(PORT, async () => {
  console.log(`🌍 Сервер запущен на порту ${PORT}`);
  await initializePrices();
});

export default app;