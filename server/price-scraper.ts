import axios from 'axios';
import * as cheerio from 'cheerio';
import { Component, ComponentType } from '../shared/schema.js';

export class PriceScraper {
  private readonly userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36';
  
  private axiosInstance = axios.create({
    headers: {
      'User-Agent': this.userAgent,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'az,en-US;q=0.7,en;q=0.3',
      'Accept-Encoding': 'gzip, deflate',
      'Connection': 'keep-alive',
    },
    timeout: 15000
  });

  async scrapeRealPrices(): Promise<Component[]> {
    const components: Component[] = [];
    
    try {
      // Парсим процессоры
      const cpus = await this.scrapeCpuPrices();
      components.push(...cpus);
      
      // Парсим видеокарты
      const gpus = await this.scrapeGpuPrices();
      components.push(...gpus);
      
      // Парсим материнские платы
      const motherboards = await this.scrapeMotherboardPrices();
      components.push(...motherboards);
      
      // Парсим оперативную память
      const ram = await this.scrapeRamPrices();
      components.push(...ram);
      
      // Парсим накопители
      const storage = await this.scrapeStoragePrices();
      components.push(...storage);
      
      // Парсим блоки питания
      const psu = await this.scrapePsuPrices();
      components.push(...psu);
      
      // Парсим корпуса
      const cases = await this.scrapeCasePrices();
      components.push(...cases);
      
      // Парсим кулеры
      const coolers = await this.scrapeCoolerPrices();
      components.push(...coolers);
      
      console.log(`Собрано ${components.length} компонентов с актуальными ценами`);
      return components;
      
    } catch (error) {
      console.error('Ошибка при парсинге цен:', error);
      return [];
    }
  }

  private async scrapeTapAz(searchQuery: string, componentType: ComponentType): Promise<Component[]> {
    const components: Component[] = [];
    
    try {
      // Поиск по tap.az только среди магазинов
      const searchUrl = `https://tap.az/all?keywords=${encodeURIComponent(searchQuery)}&shop=1`;
      const response = await this.axiosInstance.get(searchUrl);
      const $ = cheerio.load(response.data);
      
      $('.products-i').each((index, element) => {
        try {
          const $item = $(element);
          
          // Проверяем наличие метки "магазин"
          const hasShopBadge = $item.find('.shop-badge, .store-badge, [class*="shop"], [class*="store"]').length > 0;
          if (!hasShopBadge) return;
          
          const name = $item.find('.products-name').text().trim();
          const priceText = $item.find('.products-price').text().trim();
          const price = this.extractPrice(priceText);
          
          if (name && price > 0) {
            const component: Component = {
              id: `tap-${Date.now()}-${index}`,
              name,
              brand: this.extractBrand(name),
              model: name,
              type: componentType,
              minPrice: price,
              maxPrice: price,
              availability: true,
              specifications: this.parseSpecificationsFromName(name, componentType),
              lastUpdated: new Date().toISOString()
            };
            
            components.push(component);
          }
        } catch (err) {
          console.error('Ошибка при парсинге элемента tap.az:', err);
        }
      });
      
    } catch (error) {
      console.error(`Ошибка при парсинге tap.az для ${searchQuery}:`, error);
    }
    
    return components;
  }

  private async scrapeCpuPrices(): Promise<Component[]> {
    const cpuSearches = [
      'Intel Core i5', 'Intel Core i7', 'Intel Core i9',
      'AMD Ryzen 5', 'AMD Ryzen 7', 'AMD Ryzen 9',
      'процессор CPU'
    ];
    
    const components: Component[] = [];
    
    for (const search of cpuSearches) {
      const results = await this.scrapeTapAz(search, ComponentType.CPU);
      components.push(...results);
      
      // Небольшая задержка между запросами
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return this.removeDuplicates(components);
  }

  private async scrapeGpuPrices(): Promise<Component[]> {
    const gpuSearches = [
      'RTX 4090', 'RTX 4080', 'RTX 4070', 'RTX 4060',
      'RTX 3080', 'RTX 3070', 'RTX 3060',
      'RX 7900', 'RX 7800', 'RX 7700', 'RX 6800',
      'видеокарта GPU graphics card'
    ];
    
    const components: Component[] = [];
    
    for (const search of gpuSearches) {
      const results = await this.scrapeTapAz(search, ComponentType.GPU);
      components.push(...results);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return this.removeDuplicates(components);
  }

  private async scrapeMotherboardPrices(): Promise<Component[]> {
    const searches = [
      'материнская плата motherboard',
      'ASUS motherboard', 'MSI motherboard', 'Gigabyte motherboard',
      'AM5 motherboard', 'LGA1700 motherboard'
    ];
    
    const components: Component[] = [];
    
    for (const search of searches) {
      const results = await this.scrapeTapAz(search, ComponentType.MOTHERBOARD);
      components.push(...results);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return this.removeDuplicates(components);
  }

  private async scrapeRamPrices(): Promise<Component[]> {
    const searches = [
      'DDR4 память RAM', 'DDR5 память RAM',
      'оперативная память', '16GB RAM', '32GB RAM'
    ];
    
    const components: Component[] = [];
    
    for (const search of searches) {
      const results = await this.scrapeTapAz(search, ComponentType.RAM);
      components.push(...results);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return this.removeDuplicates(components);
  }

  private async scrapeStoragePrices(): Promise<Component[]> {
    const searches = [
      'SSD диск', 'M.2 NVMe SSD', 'жесткий диск HDD',
      '1TB SSD', '500GB SSD', '2TB HDD'
    ];
    
    const components: Component[] = [];
    
    for (const search of searches) {
      const results = await this.scrapeTapAz(search, ComponentType.STORAGE);
      components.push(...results);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return this.removeDuplicates(components);
  }

  private async scrapePsuPrices(): Promise<Component[]> {
    const searches = [
      'блок питания PSU', 'power supply',
      '650W PSU', '750W PSU', '850W PSU'
    ];
    
    const components: Component[] = [];
    
    for (const search of searches) {
      const results = await this.scrapeTapAz(search, ComponentType.PSU);
      components.push(...results);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return this.removeDuplicates(components);
  }

  private async scrapeCasePrices(): Promise<Component[]> {
    const searches = [
      'корпус компьютера case', 'PC case корпус',
      'ATX case', 'Mid Tower case'
    ];
    
    const components: Component[] = [];
    
    for (const search of searches) {
      const results = await this.scrapeTapAz(search, ComponentType.CASE);
      components.push(...results);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return this.removeDuplicates(components);
  }

  private async scrapeCoolerPrices(): Promise<Component[]> {
    const searches = [
      'кулер CPU cooler', 'охлаждение процессора',
      'air cooler', 'AIO cooler', 'water cooling'
    ];
    
    const components: Component[] = [];
    
    for (const search of searches) {
      const results = await this.scrapeTapAz(search, ComponentType.COOLER);
      components.push(...results);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return this.removeDuplicates(components);
  }

  private extractPrice(priceText: string): number {
    // Извлекаем цену из текста
    const match = priceText.match(/[\d\s,]+/);
    if (match) {
      const cleanPrice = match[0].replace(/[\s,]/g, '');
      return parseInt(cleanPrice, 10) || 0;
    }
    return 0;
  }

  private extractBrand(name: string): string {
    const brands = [
      'Intel', 'AMD', 'NVIDIA', 'ASUS', 'MSI', 'Gigabyte', 'EVGA',
      'Corsair', 'G.Skill', 'Samsung', 'Western Digital', 'Seagate',
      'Cooler Master', 'Noctua', 'be quiet!', 'Thermaltake'
    ];
    
    const nameUpper = name.toUpperCase();
    for (const brand of brands) {
      if (nameUpper.includes(brand.toUpperCase())) {
        return brand;
      }
    }
    
    return 'Unknown';
  }

  private parseSpecificationsFromName(name: string, type: ComponentType): any {
    const specs: any = {};
    
    switch (type) {
      case ComponentType.CPU:
        if (name.match(/i[3579]-\d+/i)) {
          const match = name.match(/i([3579])-(\d+)/i);
          if (match) {
            specs.cores = this.getCoreCount(match[1]);
            specs.socket = name.includes('Intel') ? 'LGA1700' : 'AM5';
          }
        }
        if (name.match(/Ryzen [579]/i)) {
          const match = name.match(/Ryzen ([579])/i);
          if (match) {
            specs.cores = this.getRyzenCoreCount(match[1]);
            specs.socket = 'AM5';
          }
        }
        break;
        
      case ComponentType.GPU:
        if (name.match(/RTX \d+/i)) {
          const match = name.match(/RTX (\d+)/i);
          if (match) {
            specs.memory = this.getGpuMemory(match[1]);
          }
        }
        break;
        
      case ComponentType.RAM:
        const capacityMatch = name.match(/(\d+)GB/i);
        if (capacityMatch) {
          specs.capacity = capacityMatch[1] + 'GB';
        }
        if (name.includes('DDR4')) specs.type = 'DDR4';
        if (name.includes('DDR5')) specs.type = 'DDR5';
        break;
    }
    
    return specs;
  }

  private getCoreCount(series: string): string {
    const coreMap: { [key: string]: string } = {
      '3': '4', '5': '6', '7': '8', '9': '16'
    };
    return coreMap[series] || '4';
  }

  private getRyzenCoreCount(series: string): string {
    const coreMap: { [key: string]: string } = {
      '5': '6', '7': '8', '9': '12'
    };
    return coreMap[series] || '6';
  }

  private getGpuMemory(model: string): string {
    const memoryMap: { [key: string]: string } = {
      '4090': '24GB', '4080': '16GB', '4070': '12GB', '4060': '8GB',
      '3080': '10GB', '3070': '8GB', '3060': '8GB'
    };
    return memoryMap[model] || '8GB';
  }

  private removeDuplicates(components: Component[]): Component[] {
    const seen = new Set<string>();
    return components.filter(component => {
      const key = `${component.name}-${component.minPrice}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }
}