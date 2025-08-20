import { Component, ComponentType, PcBuild, CreateComponent, CreatePcBuild } from '../shared/schema.js';

export interface IStorage {
  // Components
  getComponents(type?: ComponentType): Promise<Component[]>;
  getComponentById(id: string): Promise<Component | null>;
  createComponent(component: CreateComponent): Promise<Component>;
  updateComponent(id: string, component: Partial<Component>): Promise<Component | null>;
  deleteComponent(id: string): Promise<boolean>;
  
  // PC Builds
  getPcBuilds(): Promise<PcBuild[]>;
  getPcBuildById(id: string): Promise<PcBuild | null>;
  createPcBuild(build: CreatePcBuild): Promise<PcBuild>;
  updatePcBuild(id: string, build: Partial<PcBuild>): Promise<PcBuild | null>;
  deletePcBuild(id: string): Promise<boolean>;
  
  // Price updates
  updatePrices(components: Component[]): Promise<void>;
}

export class MemStorage implements IStorage {
  private components: Map<string, Component> = new Map();
  private pcBuilds: Map<string, PcBuild> = new Map();

  async getComponents(type?: ComponentType): Promise<Component[]> {
    const allComponents = Array.from(this.components.values());
    if (type) {
      return allComponents.filter(component => component.type === type);
    }
    return allComponents;
  }

  async getComponentById(id: string): Promise<Component | null> {
    return this.components.get(id) || null;
  }

  async createComponent(componentData: CreateComponent): Promise<Component> {
    const component: Component = {
      ...componentData,
      id: `comp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      lastUpdated: new Date().toISOString()
    };
    
    this.components.set(component.id, component);
    return component;
  }

  async updateComponent(id: string, updates: Partial<Component>): Promise<Component | null> {
    const component = this.components.get(id);
    if (!component) return null;
    
    const updatedComponent: Component = {
      ...component,
      ...updates,
      id: component.id, // preserve id
      lastUpdated: new Date().toISOString()
    };
    
    this.components.set(id, updatedComponent);
    return updatedComponent;
  }

  async deleteComponent(id: string): Promise<boolean> {
    return this.components.delete(id);
  }

  async getPcBuilds(): Promise<PcBuild[]> {
    return Array.from(this.pcBuilds.values());
  }

  async getPcBuildById(id: string): Promise<PcBuild | null> {
    return this.pcBuilds.get(id) || null;
  }

  async createPcBuild(buildData: CreatePcBuild): Promise<PcBuild> {
    const now = new Date().toISOString();
    const build: PcBuild = {
      ...buildData,
      id: `build_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: now,
      updatedAt: now
    };
    
    this.pcBuilds.set(build.id, build);
    return build;
  }

  async updatePcBuild(id: string, updates: Partial<PcBuild>): Promise<PcBuild | null> {
    const build = this.pcBuilds.get(id);
    if (!build) return null;
    
    const updatedBuild: PcBuild = {
      ...build,
      ...updates,
      id: build.id, // preserve id
      updatedAt: new Date().toISOString()
    };
    
    this.pcBuilds.set(id, updatedBuild);
    return updatedBuild;
  }

  async deletePcBuild(id: string): Promise<boolean> {
    return this.pcBuilds.delete(id);
  }

  async updatePrices(components: Component[]): Promise<void> {
    for (const component of components) {
      this.components.set(component.id, component);
    }
  }
}