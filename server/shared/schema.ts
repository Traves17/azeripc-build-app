// server/shared/schema.ts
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
  lastUpdated: string;
}

export interface InsertComponent {
  name: string;
  brand: string;
  model: string;
  type: ComponentType;
  minPrice: number;
  maxPrice: number;
  availability: boolean;
  specifications: Record<string, any>;
}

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