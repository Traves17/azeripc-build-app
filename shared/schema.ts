import { z } from 'zod';

// Типы компонентов
export enum ComponentType {
  CPU = "cpu",
  GPU = "gpu", 
  MOTHERBOARD = "motherboard",
  RAM = "ram",
  STORAGE = "storage",
  PSU = "psu",
  CASE = "case",
  COOLER = "cooler"
}

// Базовая схема компонента
const BaseComponentSchema = z.object({
  id: z.string(),
  name: z.string(),
  brand: z.string(),
  model: z.string(),
  type: z.nativeEnum(ComponentType),
  minPrice: z.number(),
  maxPrice: z.number(),
  availability: z.boolean(),
  specifications: z.record(z.any()),
  imageUrl: z.string().optional(),
  lastUpdated: z.string()
});

// Схемы для каждого типа компонента
export const CpuSchema = BaseComponentSchema.extend({
  type: z.literal(ComponentType.CPU),
  specifications: z.object({
    socket: z.string(),
    cores: z.string(),
    threads: z.string(),
    baseClock: z.string(),
    boostClock: z.string().optional(),
    tdp: z.string(),
    architecture: z.string().optional(),
    cache: z.string().optional()
  })
});

export const GpuSchema = BaseComponentSchema.extend({
  type: z.literal(ComponentType.GPU),
  specifications: z.object({
    memory: z.string(),
    memoryType: z.string(),
    coreClock: z.string(),
    boostClock: z.string().optional(),
    tdp: z.string(),
    outputs: z.string().optional(),
    length: z.string().optional()
  })
});

export const MotherboardSchema = BaseComponentSchema.extend({
  type: z.literal(ComponentType.MOTHERBOARD),
  specifications: z.object({
    socket: z.string(),
    chipset: z.string(),
    formFactor: z.string(),
    ramType: z.string(),
    ramSlots: z.string(),
    maxRam: z.string(),
    expansion: z.string().optional(),
    connectivity: z.string().optional()
  })
});

export const RamSchema = BaseComponentSchema.extend({
  type: z.literal(ComponentType.RAM),
  specifications: z.object({
    capacity: z.string(),
    type: z.string(), // DDR4, DDR5
    speed: z.string(),
    latency: z.string().optional(),
    voltage: z.string().optional(),
    modules: z.string() // количество модулей
  })
});

export const StorageSchema = BaseComponentSchema.extend({
  type: z.literal(ComponentType.STORAGE),
  specifications: z.object({
    capacity: z.string(),
    type: z.string(), // SSD, HDD, M.2 NVMe
    interface: z.string(), // SATA, PCIe
    readSpeed: z.string().optional(),
    writeSpeed: z.string().optional(),
    formFactor: z.string().optional()
  })
});

export const PsuSchema = BaseComponentSchema.extend({
  type: z.literal(ComponentType.PSU),
  specifications: z.object({
    wattage: z.string(),
    efficiency: z.string(),
    modular: z.string(),
    formFactor: z.string(),
    connectors: z.string().optional(),
    certification: z.string().optional()
  })
});

export const CaseSchema = BaseComponentSchema.extend({
  type: z.literal(ComponentType.CASE),
  specifications: z.object({
    formFactor: z.string(),
    maxGpuLength: z.string().optional(),
    maxCpuCoolerHeight: z.string().optional(),
    expansionSlots: z.string().optional(),
    frontPorts: z.string().optional(),
    fans: z.string().optional()
  })
});

export const CoolerSchema = BaseComponentSchema.extend({
  type: z.literal(ComponentType.COOLER),
  specifications: z.object({
    type: z.string(), // Air, AIO, Custom Loop
    sockets: z.string(), // supported sockets
    height: z.string().optional(),
    fans: z.string().optional(),
    tdpRating: z.string().optional(),
    radiatorSize: z.string().optional() // для AIO
  })
});

// Объединенная схема компонента
export const ComponentSchema = z.discriminatedUnion('type', [
  CpuSchema,
  GpuSchema, 
  MotherboardSchema,
  RamSchema,
  StorageSchema,
  PsuSchema,
  CaseSchema,
  CoolerSchema
]);

// Схема сборки ПК
export const PcBuildSchema = z.object({
  id: z.string(),
  name: z.string(),
  components: z.object({
    cpu: CpuSchema.optional(),
    gpu: GpuSchema.optional(),
    motherboard: MotherboardSchema.optional(),
    ram: RamSchema.optional(),
    storage: StorageSchema.optional(),
    psu: PsuSchema.optional(),
    case: CaseSchema.optional(),
    cooler: CoolerSchema.optional()
  }),
  totalPrice: z.object({
    min: z.number(),
    max: z.number()
  }),
  powerConsumption: z.number().optional(),
  createdAt: z.string(),
  updatedAt: z.string()
});

// Типы
export type Component = z.infer<typeof ComponentSchema>;
export type Cpu = z.infer<typeof CpuSchema>;
export type Gpu = z.infer<typeof GpuSchema>;
export type Motherboard = z.infer<typeof MotherboardSchema>;
export type Ram = z.infer<typeof RamSchema>;
export type Storage = z.infer<typeof StorageSchema>;
export type Psu = z.infer<typeof PsuSchema>;
export type Case = z.infer<typeof CaseSchema>;
export type Cooler = z.infer<typeof CoolerSchema>;
export type PcBuild = z.infer<typeof PcBuildSchema>;

// Схемы для создания компонентов (без id и timestamps)
export const CreateComponentSchema = z.object({
  name: z.string(),
  brand: z.string(),
  model: z.string(),
  type: z.nativeEnum(ComponentType),
  minPrice: z.number(),
  maxPrice: z.number(),
  availability: z.boolean(),
  specifications: z.record(z.any()),
  imageUrl: z.string().optional()
});

export const CreatePcBuildSchema = z.object({
  name: z.string(),
  components: z.object({
    cpu: CpuSchema.optional(),
    gpu: GpuSchema.optional(),
    motherboard: MotherboardSchema.optional(),
    ram: RamSchema.optional(),
    storage: StorageSchema.optional(),
    psu: PsuSchema.optional(),
    case: CaseSchema.optional(),
    cooler: CoolerSchema.optional()
  }),
  totalPrice: z.object({
    min: z.number(),
    max: z.number()
  }),
  powerConsumption: z.number().optional()
});

export type CreateComponent = z.infer<typeof CreateComponentSchema>;
export type CreatePcBuild = z.infer<typeof CreatePcBuildSchema>;