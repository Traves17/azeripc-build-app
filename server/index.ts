// ПОЛНАЯ И ФИНАЛЬНАЯ ВЕРСИЯ: server/index.ts

import 'dotenv/config'; 
import express from 'express';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';
import { CsvLoader } from './services/csv-loader.js';
import { AIBuilder } from './services/ai-builder.js';
import { CompatibilityService } from './services/compatibility-service.js';
import { PowerCalculator } from './services/power-calculator.js';
import { Component } from './shared/schema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');

const app = express();
const port = process.env.PORT || 5001;
app.use(express.json());

const loader = new CsvLoader();
const aiBuilder = new AIBuilder();
const compatibilityService = new CompatibilityService();
const powerCalculator = new PowerCalculator();
let cachedComponents: Component[] = [];

async function initializeData() {
    cachedComponents = await loader.loadAllComponents();
}

function findComponentByName(name: string, components: Component[]): Component | undefined {
    let found = components.find(c => c.name.toLowerCase() === name.toLowerCase());
    if (found) return found;
    const simplifiedName = name.replace(/gaming|oc|pro|elite|master|ultra|tuf|aorus|strix/ig, "").replace(/\s+/g, ' ').trim();
    found = components.find(c => c.name.toLowerCase().includes(simplifiedName.toLowerCase()));
    return found;
}

// --- API ЭНДПОИНТЫ ---

app.get('/api/components', (req, res) => {
    try {
        const type = req.query.type as string;
        const forBuildQuery = req.query.forBuild as string;
        let components = cachedComponents;
        if (type) {
            components = components.filter(c => c.type === type);
        }
        if (forBuildQuery) {
            try {
                const currentBuild = JSON.parse(forBuildQuery);
                if (currentBuild && Object.keys(currentBuild).length > 0) {
                    components = compatibilityService.filter(components, currentBuild);
                }
            } catch (e) { /* ignore parse error */ }
        }
        res.json(components);
    } catch (error) {
        console.error('Error in /api/components:', error);
        res.status(500).json({ error: 'Failed to fetch components' });
    }
});

app.post('/api/ai-recommend', async (req, res) => {
    const { purpose, budgetTier } = req.body;
    if (!purpose || !budgetTier) {
        return res.status(400).json({ error: 'Необходимо указать назначение и бюджет.' });
    }
    try {
        const aiResponse = await aiBuilder.recommendBuild(purpose, budgetTier, cachedComponents);
        
        // --- ГЛАВНОЕ ИЗМЕНЕНИЕ: "ПРОВЕРКА НА АДЕКВАТНОСТЬ" ---
        if (!aiResponse || !Array.isArray(aiResponse.componentNames) || aiResponse.componentNames.length === 0) {
            console.error("ОШИБКА: ИИ вернул некорректный или пустой ответ:", aiResponse);
            throw new Error("ИИ вернул некорректный ответ. Возможно, в базе недостаточно компонентов для этого бюджета. Попробуйте снова или выберите другой уровень.");
        }
        
        const buildComponents = aiResponse.componentNames.map((name: string) => {
            return findComponentByName(name, cachedComponents);
        }).filter(Boolean as any);

        const totalPrice = buildComponents.reduce((sum, c: Component) => sum + (c?.minPrice || 0), 0);

        res.json({ components: buildComponents, summary: aiResponse.summary, totalPrice: totalPrice });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/analyze-build', async (req, res) => {
    const { components } = req.body;
    if (!components || components.length === 0) {
        return res.status(400).json({ error: 'Нет компонентов для анализа.' });
    }
    try {
        const analysis = await aiBuilder.analyzeBuild(components);
        res.json(analysis);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/calculate-power', (req, res) => {
    const { components } = req.body;
    if (!components || !Array.isArray(components)) {
        return res.status(400).json({ error: 'Необходим массив компонентов.' });
    }
    try {
        const result = powerCalculator.calculate(components);
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/predict-fps', async (req, res) => {
    const { components, gameName, resolution } = req.body;
    if (!components || !gameName || !resolution) {
        return res.status(400).json({ error: 'Необходимы компоненты, название игры и разрешение.' });
    }
    try {
        const prediction = await aiBuilder.predictFps(components, gameName, resolution);
        res.json(prediction);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/builds', async (req, res) => {
    const { componentIds } = req.body;
    if (!componentIds || !Array.isArray(componentIds)) {
        return res.status(400).json({ error: 'Необходим массив ID компонентов.' });
    }
    try {
        const db = JSON.parse(await fs.readFile(DB_PATH, 'utf-8'));
        const shortId = nanoid(7);
        db.builds[shortId] = componentIds;
        await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
        console.log(`[Builds] Сборка сохранена с ID: ${shortId}`);
        res.status(201).json({ id: shortId });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/builds/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const db = JSON.parse(await fs.readFile(DB_PATH, 'utf-8'));
        const componentIds = db.builds[id];
        if (!componentIds) {
            return res.status(404).json({ error: 'Сборка не найдена.' });
        }
        const buildComponents = componentIds.map((componentId: string) => 
            cachedComponents.find(c => c.id === componentId)
        ).filter(Boolean);
        res.json(buildComponents);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000, '0.0.0.0', () => {
  console.log('Server is running on port 3000...');
});