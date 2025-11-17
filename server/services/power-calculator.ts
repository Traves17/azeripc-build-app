// НОВЫЙ ФАЙЛ: server/services/power-calculator.ts

import { Component, ComponentType } from '../shared/schema.js';

export class PowerCalculator {

    private extractNumber(value: any): number {
        if (typeof value === 'number') return value;
        if (typeof value === 'string') {
            const match = value.match(/(\d+)/);
            return match ? parseInt(match[0], 10) : 0;
        }
        return 0;
    }

    public calculate(components: Component[]): { totalPower: number; recommendedPsu: number } {
        let totalPower = 0;

        // Базовое потребление для материнской платы, накопителей, вентиляторов и т.д.
        totalPower += 50; 

        for (const component of components) {
            const specs = component.specifications || {};
            switch (component.type as ComponentType) {
                case ComponentType.CPU:
                    totalPower += this.extractNumber(specs.tdp_w);
                    break;
                case ComponentType.GPU:
                    totalPower += this.extractNumber(specs.tdp_w);
                    break;
                case ComponentType.RAM:
                    // Добавляем ~3W на каждую планку памяти
                    const modulesMatch = String(specs.modules).match(/(\d+)/);
                    const modules = modulesMatch ? parseInt(modulesMatch[0], 10) : 1;
                    totalPower += 3 * modules;
                    break;
            }
        }
        
        // Рекомендуемая мощность = Пиковое потребление + 30% запаса + 50W, округленное до 50
        const recommendedPsu = Math.ceil((totalPower * 1.3 + 50) / 50) * 50;

        return { totalPower: Math.round(totalPower), recommendedPsu };
    }
}