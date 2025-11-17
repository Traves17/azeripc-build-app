import { Component, ComponentType } from '../shared/schema.js';

export class CompatibilityService {

    public filter(componentsToFilter: Component[], currentBuild: Record<string, Component>): Component[] {
        if (!componentsToFilter || componentsToFilter.length === 0) {
            return [];
        }
        const typeToFilter = componentsToFilter[0].type as ComponentType;

        switch (typeToFilter) {
            case ComponentType.MOTHERBOARD:
                return this.filterMotherboards(componentsToFilter, currentBuild.cpu);
            
            case ComponentType.RAM:
                return this.filterRam(componentsToFilter, currentBuild.motherboard);

            default:
                return componentsToFilter;
        }
    }

    private filterMotherboards(motherboards: Component[], cpu?: Component): Component[] {
        if (!cpu?.specifications?.socket) return motherboards;
        const cpuSocket = cpu.specifications.socket.trim();
        return motherboards.filter(mb => mb.specifications?.socket?.trim() === cpuSocket);
    }

    private filterRam(ramModules: Component[], motherboard?: Component): Component[] {
        if (!motherboard?.specifications?.ram_type) return ramModules;
        const mbRamSupport = motherboard.specifications.ram_type.toUpperCase();
        return ramModules.filter(ram => ram.specifications?.type && mbRamSupport.includes(ram.specifications.type.toUpperCase()));
    }
}