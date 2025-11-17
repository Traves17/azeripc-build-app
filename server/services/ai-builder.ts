// ПОЛНАЯ И ФИНАЛЬНАЯ ВЕРСИЯ: server/services/ai-builder.ts

import axios from 'axios';
import { Component, ComponentType } from '../shared/schema.js';
import 'dotenv/config'; 

const LOCAL_AI_SERVER_URL = 'http://localhost:1234/v1/chat/completions';

function extractCrucialSpecs(component: Component): Record<string, any> {
    const specs = component.specifications || {};
    const crucialSpecs: Record<string, any> = {};

    switch (component.type as ComponentType) {
        case ComponentType.CPU:
            crucialSpecs.socket = specs.socket;
            return crucialSpecs;
        case ComponentType.MOTHERBOARD:
            crucialSpecs.socket = specs.socket;
            crucialSpecs.ram_type = specs.ram_type;
            return crucialSpecs;
        case ComponentType.RAM:
            crucialSpecs.type = specs.type;
            return crucialSpecs;
        default:
            return {};
    }
}

function getAiCandidates(components: Component[], budgetTier: 'budget' | 'mid-range' | 'high-end'): Component[] {
    const candidates: Component[] = [];
    const types = Object.values(ComponentType);

    for (const type of types) {
        const typeComponents = components.filter(c => c.type === type).sort((a, b) => a.minPrice - b.minPrice);
        if (typeComponents.length === 0) continue;

        const count = typeComponents.length;
        const third = Math.floor(count / 3) || 1;
        const takeCount = 5;

        let segment: Component[] = [];
        if (budgetTier === 'budget') {
            segment = typeComponents.slice(0, third);
            candidates.push(...segment.slice(-takeCount)); 
        } else if (budgetTier === 'mid-range') {
            segment = typeComponents.slice(third, count - third);
            const midIndex = Math.floor(segment.length / 2);
            const startIndex = Math.max(0, midIndex - Math.floor(takeCount / 2));
            candidates.push(...segment.slice(startIndex, startIndex + takeCount));
        } else {
            segment = typeComponents.slice(count - third);
            candidates.push(...segment.slice(-takeCount));
        }
    }
    return candidates;
}

export class AIBuilder {
    
    // МЕТОД ДЛЯ ПОДБОРА СБОРКИ
    public async recommendBuild(purpose: string, budgetTier: 'budget' | 'mid-range' | 'high-end', components: Component[]): Promise<any> {
        
        const candidateComponents = getAiCandidates(components, budgetTier);
        const simplifiedComponents = candidateComponents.map(c => ({
            type: c.type, name: c.name, specifications: extractCrucialSpecs(c)
        }));

        const prompt = `
            You are a PC building AI. Select 8 components for a PC build.
            **RULES:**
            1.  **PURPOSE**: The build is for "${purpose}" and a "${budgetTier}" performance level.
            2.  **COMPATIBILITY**: CPU socket MUST match motherboard socket. RAM type MUST match motherboard ram_type.
            3.  **LIST ONLY**: You MUST use the EXACT 'name' from the provided JSON list.
            4.  **JSON ONLY**: Your response MUST be ONLY a single, valid JSON object.
            **COMPONENT LIST:**
            ${JSON.stringify(simplifiedComponents)}
            **RESPONSE JSON FORMAT:**
            {"componentNames": ["CPU name", "GPU name", "Motherboard name", "RAM name", "Storage name", "PSU name", "Case name", "Cooler name"],"summary": "Short 2-3 sentence build description in Russian."}
        `;

        const requestBody = {
            model: "local-model", messages: [{ "role": "user", "content": prompt }], temperature: 0.5,
        };

        try {
            console.log("🤖 Отправляю промпт для ПОДБОРА на локальный сервер...");
            const response = await axios.post(LOCAL_AI_SERVER_URL, requestBody, { timeout: 90000 });
            let content = response.data.choices[0].message.content;
            const jsonStartIndex = content.indexOf('{');
            const jsonEndIndex = content.lastIndexOf('}');
            if (jsonStartIndex === -1 || jsonEndIndex === -1) throw new Error("ИИ вернул ответ без JSON объекта.");
            let jsonString = content.substring(jsonStartIndex, jsonEndIndex + 1);
            jsonString = jsonString.replace(/[\x00-\x1F\x7F-\x9F]/g, "");
            console.log("✅ Получен ответ на ПОДБОР от локального ИИ.");
            return JSON.parse(jsonString);
        } catch (error: any) {
            const errorMessage = error.response ? error.response.data.error.message : error.message;
            console.error("❌ Ошибка при обращении к LM Studio для ПОДБОРА:", errorMessage);
            throw new Error(`Не удалось получить рекомендацию от ИИ. ${errorMessage}`);
        }
    }
    
    // ИСПРАВЛЕННЫЙ МЕТОД ДЛЯ АНАЛИЗА СБОРКИ
    public async analyzeBuild(components: Component[]): Promise<any> {
        const simplifiedComponents = components.map(c => ({
            type: c.type, name: c.name, specifications: extractCrucialSpecs(c)
        }));

        const prompt = `
            You are a highly experienced PC building expert. Analyze a user's build.
            **RULES:**
            1.  **Analyze for Bottlenecks:** Identify the weakest component.
            2.  **Check Compatibility:** State if components are compatible (CPU socket vs Motherboard socket).
            3.  **Provide Advice:** Suggest 1-2 potential upgrades.
            4.  **Language:** Your entire response MUST be in Russian.
            **USER'S BUILD TO ANALYZE:**
            ${JSON.stringify(simplifiedComponents, null, 2)}
            **RESPONSE FORMAT:**
            Your response MUST be ONLY a valid JSON object.
            {
              "analysis": "Your professional analysis here, in 3-4 sentences.",
              "isCompatible": true,
              "bottleneck": "cpu"
            }
        `;

        const requestBody = {
            model: "local-model",
            messages: [{ "role": "user", "content": prompt }],
            temperature: 0.8,
        };

        try {
            console.log("🤖 Отправляю сборку на АНАЛИЗ в LM Studio...");
            const response = await axios.post(LOCAL_AI_SERVER_URL, requestBody, { timeout: 90000 });
            
            let content = response.data.choices[0].message.content;
            const jsonStartIndex = content.indexOf('{');
            const jsonEndIndex = content.lastIndexOf('}');

            if (jsonStartIndex === -1 || jsonEndIndex === -1) throw new Error("ИИ вернул невалидный ответ для анализа.");
            
            let jsonString = content.substring(jsonStartIndex, jsonEndIndex + 1);
            jsonString = jsonString.replace(/[\x00-\x1F\x7F-\x9F]/g, "");
            
            console.log("✅ Получен АНАЛИЗ сборки от ИИ.");
            return JSON.parse(jsonString);

        } catch (error: any) {
            const errorMessage = error.response ? error.response.data.error.message : error.message;
            console.error("❌ Ошибка при обращении к LM Studio для АНАЛИЗА:", errorMessage);
            throw new Error(`Не удалось получить анализ от ИИ. ${errorMessage}`);
        }
    }
}