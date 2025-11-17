// shared/schema.ts

// Определяем типы компонентов, которые нужны и клиенту, и серверу
export enum ComponentType {
  CPU = 'cpu',
  GPU = 'gpu',
  MOTHERBOARD = 'motherboard',
  RAM = 'ram',
  STORAGE = 'storage',
  PSU = 'psu',
  CASE = 'case',
  COOLER = 'cooler'
}

// Определяем структуру объекта Component
export interface Component {
  id: string;
  name: string;
  brand: string;
  model: string;
  type: ComponentType;
  minPrice: number;
  maxPrice: number;
  availability: boolean;
  specifications: Record<string, any>;
  lastUpdated: Date;
}