// ФИНАЛЬНАЯ ВЕРСИЯ С "ОЧИСТИТЕЛЕМ": server/services/ai-builder.ts

import axios from 'axios';
import { Component, ComponentType } from '../shared/schema.js';
import 'dotenv/config'; 

const LOCAL_AI_SERVER_URL = 'http://localhost:1234/v1/chat/completions';

// ... (функции extractCrucialSpecs и getAiCandidates остаются без изменений)

export class AIBuilder {
    
    public async recommendBuild(purpose: string, budgetTier: 'budget' | 'mid-range' | 'high-end', components: Component[]): Promise<any> {
        
        const candidateComponents = getAiCandidates(components, budgetTier);
        const simplifiedComponents = candidateComponents.map(c => ({
            type: c.type, name: c.name, specifications: extractCrucialSpecs(c)
        }));

        const prompt = `
            You are a PC building AI...
            // ... (весь ваш короткий и строгий промпт остается здесь) ...
        `;

        const requestBody = {
            model: "local-model",
            messages: [{ "role": "user", "content": prompt }],
            temperature: 0.5,
        };

        try {
            console.log("🤖 Отправляю финальный, УЛЬТРА-КОРОТКИЙ промпт на локальный сервер...");
            const response = await axios.post(LOCAL_AI_SERVER_URL, requestBody, { timeout: 90000 });
            
            let content = response.data.choices[0].message.content;
            const jsonStartIndex = content.indexOf('{');
            const jsonEndIndex = content.lastIndexOf('}');

            if (jsonStartIndex === -1 || jsonEndIndex === -1) throw new Error("ИИ вернул ответ без JSON объекта.");
            
            let jsonString = content.substring(jsonStartIndex, jsonEndIndex + 1);
            
            // --- ГЛАВНОЕ ИЗМЕНЕНИЕ: "ЧИСТИМ" JSON ОТ НЕВИДИМЫХ СИМВОЛОВ ---
            jsonString = jsonString.replace(/[\x00-\x1F\x7F-\x9F]/g, "");

            console.log("✅ ПОБЕДА! Получен и обработан ответ от локального ИИ.");
            return JSON.parse(jsonString);

        } catch (error: any) {
            const errorMessage = error.response ? error.response.data.error.message : error.message;
            console.error("❌ Ошибка при обращении к локальному серверу LM Studio:", errorMessage);
            throw new Error(`Не удалось получить рекомендацию от локального ИИ. ${errorMessage}`);
        }
    }
    
    // Метод для анализа сборки
    public async analyzeBuild(components: Component[]): Promise<any> {
        // ... (код этого метода не менялся, но я добавлю "очиститель" и сюда на всякий случай)
        const simplifiedComponents = components.map(c => ({
            type: c.type,
            name: c.name,
            specifications: extractCrucialSpecs(c)
        }));

        const prompt = `
            You are a highly experienced PC building expert...
            // ... (весь промпт для анализа остается здесь) ...
        `;
        
        const requestBody = { /* ... */ };

        try {
            console.log("🤖 Отправляю сборку на АНАЛИЗ в LM Studio...");
            const response = await axios.post(LOCAL_AI_SERVER_URL, requestBody, { timeout: 90000 });

            let content = response.data.choices[0].message.content;
            const jsonStartIndex = content.indexOf('{');
            const jsonEndIndex = content.lastIndexOf('}');

            if (jsonStartIndex === -1 || jsonEndIndex === -1) throw new Error("ИИ вернул невалидный ответ для анализа.");
            
            let jsonString = content.substring(jsonStartIndex, jsonEndIndex + 1);

            // --- ГЛАВНОЕ ИЗМЕНЕНИЕ (И ЗДЕСЬ ТОЖЕ): "ЧИСТИМ" JSON ---
            jsonString = jsonString.replace(/[\x00-\x1F\x7F-\x9F]/g, "");
            
            console.log("✅ Получен АНАЛИЗ сборки от ИИ.");
            return JSON.parse(jsonString);

        } catch (error: any) {
            // ... (обработка ошибок)
        }
    }
}