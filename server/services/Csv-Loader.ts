import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';
import { fileURLToPath } from 'url';
import { Component, ComponentType } from '../shared/schema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const fileToComponentType: Record<string, ComponentType> = {
    'CPUs.csv': ComponentType.CPU,
    'GPUs.csv': ComponentType.GPU,
    'Motherboards.csv': ComponentType.MOTHERBOARD,
    'RAM.csv': ComponentType.RAM,
    'Storage.csv': ComponentType.STORAGE,
    'PSUs.csv': ComponentType.PSU,
    'Cases.csv': ComponentType.CASE,
    'Coolers.csv': ComponentType.COOLER,
};

export class CsvLoader {
    private dataPath = path.join(__dirname, '..', 'data');

    public async loadAllComponents(): Promise<Component[]> {
        console.log('🔄 Загрузка данных из CSV файлов...');
        const allComponents: Component[] = [];
        
        const filePromises = Object.entries(fileToComponentType).map(([filename, type]) => {
            return this.loadComponentsFromFile(filename, type);
        });

        const componentArrays = await Promise.all(filePromises);
        componentArrays.forEach(arr => allComponents.push(...arr));

        console.log(`✅ Загрузка завершена. Всего компонентов: ${allComponents.length}`);
        return allComponents;
    }

    private parsePriceRange(range: string | null | undefined): { min: number, max: number } {
        if (!range || typeof range !== 'string') return { min: 0, max: 0 };
        const parts = range.split('-').map(p => parseInt(p, 10));
        if (parts.length === 1 && !isNaN(parts[0])) {
            return { min: parts[0], max: parts[0] };
        }
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
            return { min: parts[0], max: parts[1] };
        }
        return { min: 0, max: 0 };
    }
    
    private loadComponentsFromFile(filename: string, type: ComponentType): Promise<Component[]> {
        return new Promise((resolve, reject) => {
            const components: Component[] = [];
            const filePath = path.join(this.dataPath, filename);
            
            if (!fs.existsSync(filePath)) {
                console.warn(`⚠️ Файл не найден: ${filename}`);
                return resolve([]);
            }

            fs.createReadStream(filePath)
                .pipe(csv())
                .on('data', (row: any) => {
                    const { model, brand, price_range, ...specifications } = row;
                    const priceInfo = this.parsePriceRange(price_range);

                    const component: Component = {
                        id: `${type}_${components.length}_${Math.random()}`,
                        name: model,
                        brand: brand || 'Unknown',
                        model: model,
                        type,
                        minPrice: priceInfo.min,
                        maxPrice: priceInfo.max,
                        availability: true,
                        specifications,
                        lastUpdated: new Date(),
                    };
                    components.push(component);
                })
                .on('end', () => {
                    console.log(`  - Загружено ${components.length} компонентов из файла ${filename}`);
                    resolve(components);
                })
                .on('error', (error) => {
                    console.error(`❌ Ошибка чтения файла ${filename}:`, error);
                    reject(error);
                });
        });
    }
}