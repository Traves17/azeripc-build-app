import { Component, Build, ComponentType, type InsertComponent, type InsertBuild, type User, type InsertUser } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Component methods
  getComponents(type?: ComponentType): Promise<Component[]>;
  getComponent(id: string): Promise<Component | undefined>;
  createComponent(component: InsertComponent): Promise<Component>;
  updateComponent(id: string, component: Partial<InsertComponent>): Promise<Component | undefined>;
  deleteComponent(id: string): Promise<boolean>;
  
  // Build methods
  getBuild(id: string): Promise<Build | undefined>;
  createBuild(build: InsertBuild): Promise<Build>;
  updateBuild(id: string, build: Partial<InsertBuild>): Promise<Build | undefined>;
  
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
}

export class MemStorage implements IStorage {
  private components: Map<string, Component>;
  private builds: Map<string, Build>;
  private users: Map<string, User>;

  constructor() {
    this.components = new Map();
    this.builds = new Map();
    this.users = new Map();
    this.initializeComponents();
  }

  private initializeComponents() {
    // Initialize with real market prices from Azerbaijan
    const realComponents: Component[] = [
      // CPUs
      {
        id: 'cpu_i5_12600k',
        name: 'Intel Core i5-12600K',
        brand: 'Intel',
        model: 'Core i5-12600K',
        type: ComponentType.CPU,
        minPrice: 250,
        maxPrice: 360,
        availability: true,
        specifications: {
          socket: 'LGA1700',
          cores: '10 (6P+4E)',
          frequency: '3.7-4.9 ГГц',
          tdp: '125W'
        },
        lastUpdated: new Date()
      },
      {
        id: 'cpu_ryzen5_7600x',
        name: 'AMD Ryzen 5 7600X',
        brand: 'AMD',
        model: 'Ryzen 5 7600X',
        type: ComponentType.CPU,
        minPrice: 280,
        maxPrice: 380,
        availability: true,
        specifications: {
          socket: 'AM5',
          cores: '6/12',
          frequency: '4.7-5.3 ГГц',
          tdp: '105W'
        },
        lastUpdated: new Date()
      },
      {
        id: 'cpu_i7_13700k',
        name: 'Intel Core i7-13700K',
        brand: 'Intel',
        model: 'Core i7-13700K',
        type: ComponentType.CPU,
        minPrice: 420,
        maxPrice: 550,
        availability: true,
        specifications: {
          socket: 'LGA1700',
          cores: '16 (8P+8E)',
          frequency: '3.4-5.4 ГГц',
          tdp: '125W'
        },
        lastUpdated: new Date()
      },
      {
        id: 'cpu_ryzen7_7700x',
        name: 'AMD Ryzen 7 7700X',
        brand: 'AMD',
        model: 'Ryzen 7 7700X',
        type: ComponentType.CPU,
        minPrice: 350,
        maxPrice: 480,
        availability: false,
        specifications: {
          socket: 'AM5',
          cores: '8/16',
          frequency: '4.5-5.4 ГГц',
          tdp: '105W'
        },
        lastUpdated: new Date()
      },
      // GPUs
      {
        id: 'gpu_rtx4060ti_16gb',
        name: 'RTX 4060Ti 16GB',
        brand: 'NVIDIA',
        model: 'GeForce RTX 4060Ti 16GB',
        type: ComponentType.GPU,
        minPrice: 1095,
        maxPrice: 1149,
        availability: true,
        specifications: {
          memory: '16GB GDDR6',
          bus: '128-bit',
          tdp: '165W',
          features: 'Ray Tracing, DLSS 3'
        },
        lastUpdated: new Date()
      },
      {
        id: 'gpu_rtx4070_super',
        name: 'RTX 4070 SUPER',
        brand: 'NVIDIA',
        model: 'GeForce RTX 4070 SUPER',
        type: ComponentType.GPU,
        minPrice: 1250,
        maxPrice: 1380,
        availability: true,
        specifications: {
          memory: '12GB GDDR6X',
          bus: '192-bit',
          tdp: '220W',
          features: 'Ray Tracing, DLSS 3'
        },
        lastUpdated: new Date()
      },
      {
        id: 'gpu_rx7700xt',
        name: 'AMD RX 7700 XT',
        brand: 'AMD',
        model: 'Radeon RX 7700 XT',
        type: ComponentType.GPU,
        minPrice: 980,
        maxPrice: 1120,
        availability: true,
        specifications: {
          memory: '12GB GDDR6',
          bus: '192-bit',
          tdp: '245W',
          features: 'FSR 3, Ray Tracing'
        },
        lastUpdated: new Date()
      },
      {
        id: 'gpu_rtx4080_super',
        name: 'RTX 4080 SUPER',
        brand: 'NVIDIA',
        model: 'GeForce RTX 4080 SUPER',
        type: ComponentType.GPU,
        minPrice: 1850,
        maxPrice: 2100,
        availability: false,
        specifications: {
          memory: '16GB GDDR6X',
          bus: '256-bit',
          tdp: '320W',
          features: '4K Gaming, DLSS 3'
        },
        lastUpdated: new Date()
      },
      // Motherboards
      {
        id: 'mb_asus_b760m',
        name: 'ASUS PRIME B760M-A',
        brand: 'ASUS',
        model: 'PRIME B760M-A',
        type: ComponentType.MOTHERBOARD,
        minPrice: 120,
        maxPrice: 160,
        availability: true,
        specifications: {
          socket: 'LGA1700',
          chipset: 'B760',
          formFactor: 'mATX',
          memory: 'DDR5, до 128GB'
        },
        lastUpdated: new Date()
      },
      {
        id: 'mb_msi_b650m',
        name: 'MSI B650M PRO-A WIFI',
        brand: 'MSI',
        model: 'B650M PRO-A WIFI',
        type: ComponentType.MOTHERBOARD,
        minPrice: 140,
        maxPrice: 185,
        availability: true,
        specifications: {
          socket: 'AM5',
          chipset: 'B650',
          formFactor: 'mATX',
          features: 'Wi-Fi 6E, Bluetooth 5.3'
        },
        lastUpdated: new Date()
      },
      {
        id: 'mb_asus_z790e',
        name: 'ASUS ROG STRIX Z790-E',
        brand: 'ASUS',
        model: 'ROG STRIX Z790-E',
        type: ComponentType.MOTHERBOARD,
        minPrice: 380,
        maxPrice: 480,
        availability: false,
        specifications: {
          socket: 'LGA1700',
          chipset: 'Z790',
          formFactor: 'ATX',
          features: 'Wi-Fi 6E, RGB подсветка'
        },
        lastUpdated: new Date()
      },
      // RAM
      {
        id: 'ram_corsair_lpx_16gb',
        name: 'Corsair Vengeance LPX 16GB DDR4',
        brand: 'Corsair',
        model: 'Vengeance LPX 16GB DDR4',
        type: ComponentType.RAM,
        minPrice: 85,
        maxPrice: 115,
        availability: true,
        specifications: {
          capacity: '16GB (2x8GB)',
          type: 'DDR4-3200',
          timings: 'CL16',
          voltage: '1.35V'
        },
        lastUpdated: new Date()
      },
      {
        id: 'ram_gskill_z5_32gb',
        name: 'G.Skill Trident Z5 32GB DDR5',
        brand: 'G.Skill',
        model: 'Trident Z5 32GB DDR5',
        type: ComponentType.RAM,
        minPrice: 210,
        maxPrice: 280,
        availability: true,
        specifications: {
          capacity: '32GB (2x16GB)',
          type: 'DDR5-6000',
          timings: 'CL36',
          features: 'RGB подсветка'
        },
        lastUpdated: new Date()
      },
      {
        id: 'ram_kingston_fury_16gb',
        name: 'Kingston FURY Beast 16GB DDR5',
        brand: 'Kingston',
        model: 'FURY Beast 16GB DDR5',
        type: ComponentType.RAM,
        minPrice: 120,
        maxPrice: 155,
        availability: true,
        specifications: {
          capacity: '16GB (2x8GB)',
          type: 'DDR5-5600',
          timings: 'CL40',
          features: 'EXPO совместимость'
        },
        lastUpdated: new Date()
      },
      // Storage
      {
        id: 'ssd_samsung_980pro_1tb',
        name: 'Samsung 980 PRO 1TB',
        brand: 'Samsung',
        model: '980 PRO 1TB',
        type: ComponentType.STORAGE,
        minPrice: 140,
        maxPrice: 180,
        availability: true,
        specifications: {
          type: 'NVMe M.2 SSD',
          capacity: '1TB',
          speed: 'до 7000 MB/s',
          interface: 'PCIe 4.0'
        },
        lastUpdated: new Date()
      },
      {
        id: 'ssd_wd_blue_500gb',
        name: 'WD Blue SN580 500GB',
        brand: 'Western Digital',
        model: 'Blue SN580 500GB',
        type: ComponentType.STORAGE,
        minPrice: 55,
        maxPrice: 75,
        availability: true,
        specifications: {
          type: 'NVMe M.2 SSD',
          capacity: '500GB',
          speed: 'до 4150 MB/s',
          interface: 'PCIe 4.0'
        },
        lastUpdated: new Date()
      },
      {
        id: 'hdd_seagate_2tb',
        name: 'Seagate Barracuda 2TB HDD',
        brand: 'Seagate',
        model: 'Barracuda 2TB',
        type: ComponentType.STORAGE,
        minPrice: 85,
        maxPrice: 110,
        availability: true,
        specifications: {
          type: 'HDD 3.5"',
          capacity: '2TB',
          speed: '7200 RPM',
          interface: 'SATA 6Gb/s'
        },
        lastUpdated: new Date()
      },
      {
        id: 'ssd_crucial_mx5_1tb',
        name: 'Crucial MX5 1TB SSD',
        brand: 'Crucial',
        model: 'MX5 1TB',
        type: ComponentType.STORAGE,
        minPrice: 95,
        maxPrice: 125,
        availability: true,
        specifications: {
          type: 'SATA SSD 2.5"',
          capacity: '1TB',
          speed: 'до 540 MB/s',
          features: '3D NAND'
        },
        lastUpdated: new Date()
      },
      // PSU
      {
        id: 'psu_corsair_rm750e',
        name: 'Corsair RM750e',
        brand: 'Corsair',
        model: 'RM750e',
        type: ComponentType.PSU,
        minPrice: 140,
        maxPrice: 180,
        availability: true,
        specifications: {
          wattage: '750W',
          efficiency: '80+ Gold',
          modular: 'Модульный',
          features: 'ATX 3.0, PCIe 5.0'
        },
        lastUpdated: new Date()
      },
      {
        id: 'psu_evga_850_g7',
        name: 'EVGA SuperNOVA 850 G7',
        brand: 'EVGA',
        model: 'SuperNOVA 850 G7',
        type: ComponentType.PSU,
        minPrice: 180,
        maxPrice: 230,
        availability: true,
        specifications: {
          wattage: '850W',
          efficiency: '80+ Gold',
          modular: 'Полностью модульный',
          warranty: '10 лет гарантии'
        },
        lastUpdated: new Date()
      },
      {
        id: 'psu_bequiet_sp11_650w',
        name: 'be quiet! Straight Power 11 650W',
        brand: 'be quiet!',
        model: 'Straight Power 11 650W',
        type: ComponentType.PSU,
        minPrice: 110,
        maxPrice: 150,
        availability: true,
        specifications: {
          wattage: '650W',
          efficiency: '80+ Gold',
          modular: 'Модульный',
          features: 'Тихая работа'
        },
        lastUpdated: new Date()
      },
      // Cases
      {
        id: 'case_fractal_define7',
        name: 'Fractal Design Define 7',
        brand: 'Fractal Design',
        model: 'Define 7',
        type: ComponentType.CASE,
        minPrice: 160,
        maxPrice: 210,
        availability: true,
        specifications: {
          type: 'Mid Tower',
          formFactor: 'ATX, mATX',
          material: 'Сталь, стекло',
          features: 'Звукоизоляция'
        },
        lastUpdated: new Date()
      },
      {
        id: 'case_nzxt_h5_flow',
        name: 'NZXT H5 Flow',
        brand: 'NZXT',
        model: 'H5 Flow',
        type: ComponentType.CASE,
        minPrice: 120,
        maxPrice: 165,
        availability: true,
        specifications: {
          type: 'Mid Tower',
          formFactor: 'ATX, mATX',
          features: 'RGB подсветка',
          airflow: 'Отличный воздушный поток'
        },
        lastUpdated: new Date()
      },
      {
        id: 'case_cm_q300l',
        name: 'Cooler Master MasterBox Q300L',
        brand: 'Cooler Master',
        model: 'MasterBox Q300L',
        type: ComponentType.CASE,
        minPrice: 65,
        maxPrice: 90,
        availability: true,
        specifications: {
          type: 'Mini Tower',
          formFactor: 'mATX, Mini-ITX',
          size: 'Компактный размер',
          features: 'Магнитный пылевой фильтр'
        },
        lastUpdated: new Date()
      },
      // Coolers
      {
        id: 'cooler_noctua_nhu12s',
        name: 'Noctua NH-U12S',
        brand: 'Noctua',
        model: 'NH-U12S',
        type: ComponentType.COOLER,
        minPrice: 85,
        maxPrice: 120,
        availability: true,
        specifications: {
          type: 'Башенный кулер',
          sockets: 'LGA1700, AM5, AM4',
          tdpRating: 'до 165W',
          fan: '120мм'
        },
        lastUpdated: new Date()
      },
      {
        id: 'cooler_arctic_lf2_240',
        name: 'Arctic Liquid Freezer II 240',
        brand: 'Arctic',
        model: 'Liquid Freezer II 240',
        type: ComponentType.COOLER,
        minPrice: 140,
        maxPrice: 190,
        availability: true,
        specifications: {
          type: 'СВО',
          radiator: '240мм',
          tdpRating: 'до 250W',
          compatibility: 'Universal'
        },
        lastUpdated: new Date()
      },
      {
        id: 'cooler_bequiet_dr4',
        name: 'be quiet! Dark Rock 4',
        brand: 'be quiet!',
        model: 'Dark Rock 4',
        type: ComponentType.COOLER,
        minPrice: 75,
        maxPrice: 105,
        availability: true,
        specifications: {
          type: 'Башенный кулер',
          sockets: 'LGA1700, AM5, AM4',
          tdpRating: 'до 200W',
          noise: 'до 21.4 dB'
        },
        lastUpdated: new Date()
      }
    ];

    realComponents.forEach(component => {
      this.components.set(component.id, component);
    });
  }

  async getComponents(type?: ComponentType): Promise<Component[]> {
    const allComponents = Array.from(this.components.values());
    return type ? allComponents.filter(c => c.type === type) : allComponents;
  }

  async getComponent(id: string): Promise<Component | undefined> {
    return this.components.get(id);
  }

  async createComponent(component: InsertComponent): Promise<Component> {
    const id = randomUUID();
    const newComponent: Component = { 
      ...component, 
      id, 
      lastUpdated: new Date() 
    };
    this.components.set(id, newComponent);
    return newComponent;
  }

  async updateComponent(id: string, component: Partial<InsertComponent>): Promise<Component | undefined> {
    const existing = this.components.get(id);
    if (!existing) return undefined;

    const updated: Component = { 
      ...existing, 
      ...component, 
      lastUpdated: new Date() 
    };
    this.components.set(id, updated);
    return updated;
  }

  async deleteComponent(id: string): Promise<boolean> {
    return this.components.delete(id);
  }

  async getBuild(id: string): Promise<Build | undefined> {
    return this.builds.get(id);
  }

  async createBuild(build: InsertBuild): Promise<Build> {
    const id = randomUUID();
    const newBuild: Build = { 
      ...build, 
      id, 
      createdAt: new Date() 
    };
    this.builds.set(id, newBuild);
    return newBuild;
  }

  async updateBuild(id: string, build: Partial<InsertBuild>): Promise<Build | undefined> {
    const existing = this.builds.get(id);
    if (!existing) return undefined;

    const updated: Build = { ...existing, ...build };
    this.builds.set(id, updated);
    return updated;
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
}

export const storage = new MemStorage();
