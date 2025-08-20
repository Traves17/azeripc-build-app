import { Component, ComponentType } from '@shared/schema';

export interface PowerConsumption {
  cpu: number;
  gpu: number;
  ram: number;
  motherboard: number;
  storage: number;
  cooler: number;
  total: number;
  recommended: number;
}

export class PowerCalculator {
  calculatePowerConsumption(components: Component[]): PowerConsumption {
    const consumption: PowerConsumption = {
      cpu: 0,
      gpu: 0,
      ram: 0,
      motherboard: 30, // Base motherboard power
      storage: 10, // Base storage power
      cooler: 0,
      total: 0,
      recommended: 0
    };

    components.forEach(component => {
      switch (component.type) {
        case ComponentType.CPU:
          consumption.cpu = this.extractCpuPower(component);
          break;
        case ComponentType.GPU:
          consumption.gpu = this.extractGpuPower(component);
          break;
        case ComponentType.RAM:
          consumption.ram += this.extractRamPower(component);
          break;
        case ComponentType.STORAGE:
          consumption.storage += this.extractStoragePower(component);
          break;
        case ComponentType.COOLER:
          consumption.cooler = this.extractCoolerPower(component);
          break;
      }
    });

    // Calculate total and add 20W for other components
    consumption.total = consumption.cpu + consumption.gpu + consumption.ram + 
                       consumption.motherboard + consumption.storage + 
                       consumption.cooler + 20;

    // Recommended PSU is total power + 100W safety margin
    consumption.recommended = consumption.total + 100;

    return consumption;
  }

  private extractCpuPower(cpu: Component): number {
    const specs = cpu.specifications as Record<string, any>;
    
    // Check for TDP in specifications
    if (specs.tdp) {
      const tdpMatch = specs.tdp.toString().match(/(\d+)W?/);
      if (tdpMatch) {
        return parseInt(tdpMatch[1], 10);
      }
    }

    // Fallback based on CPU model
    const nameUpper = cpu.name.toUpperCase();
    if (nameUpper.includes('I9') || nameUpper.includes('RYZEN 9')) return 125;
    if (nameUpper.includes('I7') || nameUpper.includes('RYZEN 7')) return 105;
    if (nameUpper.includes('I5') || nameUpper.includes('RYZEN 5')) return 65;
    if (nameUpper.includes('I3')) return 65;

    return 65; // Default CPU power
  }

  private extractGpuPower(gpu: Component): number {
    const specs = gpu.specifications as Record<string, any>;
    
    // Check for TDP in specifications
    if (specs.tdp) {
      const tdpMatch = specs.tdp.toString().match(/(\d+)W?/);
      if (tdpMatch) {
        return parseInt(tdpMatch[1], 10);
      }
    }

    // Fallback based on GPU model
    const nameUpper = gpu.name.toUpperCase();
    if (nameUpper.includes('RTX 4090')) return 450;
    if (nameUpper.includes('RTX 4080')) return 320;
    if (nameUpper.includes('RTX 4070')) return 220;
    if (nameUpper.includes('RTX 4060')) return 165;
    if (nameUpper.includes('RTX 3080')) return 320;
    if (nameUpper.includes('RTX 3070')) return 220;
    if (nameUpper.includes('RTX 3060')) return 170;
    if (nameUpper.includes('RX 7900')) return 300;
    if (nameUpper.includes('RX 7800')) return 260;
    if (nameUpper.includes('RX 7700')) return 245;
    if (nameUpper.includes('RX 6800')) return 250;

    return 150; // Default GPU power
  }

  private extractRamPower(ram: Component): number {
    const specs = ram.specifications as Record<string, any>;
    
    // Extract capacity and calculate power (0.5W per GB)
    if (specs.capacity) {
      const capacityMatch = specs.capacity.toString().match(/(\d+)GB/);
      if (capacityMatch) {
        return parseInt(capacityMatch[1], 10) * 0.5;
      }
    }

    // Fallback based on RAM name
    const nameUpper = ram.name.toUpperCase();
    const capacityMatch = nameUpper.match(/(\d+)GB/);
    if (capacityMatch) {
      return parseInt(capacityMatch[1], 10) * 0.5;
    }

    return 8; // Default RAM power (16GB * 0.5W)
  }

  private extractStoragePower(storage: Component): number {
    const specs = storage.specifications as Record<string, any>;
    
    // SSD uses less power than HDD
    if (specs.type && specs.type.toString().toUpperCase().includes('SSD')) {
      return 5; // SSD power
    }
    
    const nameUpper = storage.name.toUpperCase();
    if (nameUpper.includes('SSD') || nameUpper.includes('NVME')) {
      return 5; // SSD power
    }
    
    return 15; // HDD power
  }

  private extractCoolerPower(cooler: Component): number {
    const specs = cooler.specifications as Record<string, any>;
    const nameUpper = cooler.name.toUpperCase();
    
    // Liquid cooling uses more power
    if (specs.type && specs.type.toString().toLowerCase().includes('сво')) {
      return 25; // AIO liquid cooling power
    }
    
    if (nameUpper.includes('LIQUID') || nameUpper.includes('AIO')) {
      return 25; // AIO liquid cooling power
    }
    
    return 10; // Air cooler power
  }

  checkPsuCompatibility(components: Component[], selectedPsu?: Component): {
    isCompatible: boolean;
    warning?: string;
    recommendation?: string;
  } {
    const consumption = this.calculatePowerConsumption(components);
    
    if (!selectedPsu) {
      return {
        isCompatible: false,
        warning: 'Блок питания не выбран',
        recommendation: `Рекомендуемая мощность: ${consumption.recommended}W`
      };
    }

    const psuWattage = this.extractPsuWattage(selectedPsu);
    
    if (psuWattage < consumption.recommended) {
      return {
        isCompatible: false,
        warning: `Выбранный БП (${psuWattage}W) может не хватить для данной конфигурации`,
        recommendation: `Рекомендуемая мощность: ${consumption.recommended}W`
      };
    }

    return {
      isCompatible: true
    };
  }

  private extractPsuWattage(psu: Component): number {
    const specs = psu.specifications as Record<string, any>;
    
    if (specs.wattage) {
      const wattageMatch = specs.wattage.toString().match(/(\d+)W?/);
      if (wattageMatch) {
        return parseInt(wattageMatch[1], 10);
      }
    }

    // Fallback based on PSU name
    const nameUpper = psu.name.toUpperCase();
    const wattageMatch = nameUpper.match(/(\d+)W/);
    if (wattageMatch) {
      return parseInt(wattageMatch[1], 10);
    }

    return 500; // Default PSU wattage
  }
}
