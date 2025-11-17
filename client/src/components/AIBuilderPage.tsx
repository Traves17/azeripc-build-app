import React, { useState } from 'react';
import { Component } from '../store';

interface BuildResult {
    components: Component[];
    summary: string;
    totalPrice: number;
}

export const AIBuilderPage: React.FC = () => {
    const [purpose, setPurpose] = useState('gaming');
    const [budgetTier, setBudgetTier] = useState('mid-range');
    const [build, setBuild] = useState<BuildResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleRecommend = async () => {
        setIsLoading(true);
        setError(null);
        setBuild(null);
        try {
            const response = await fetch('/api/ai-recommend', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ purpose, budgetTier }),
            });
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || 'Ошибка сервера');
            }
            const data = await response.json();
            setBuild(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const generateWhatsAppLink = () => {
        if (!build) return '#';
        const header = `Здравствуйте! Хочу заказать сборку ПК, подобранную вашим ИИ:\n\n`;
        const componentsText = build.components.map(c => `* ${c.type.toUpperCase()}: ${c.name} - ${c.minPrice} AZN`).join('\n');
        const footer = `\n\n*Итоговая цена: ${build.totalPrice} AZN*`;
        const message = encodeURIComponent(header + componentsText + footer);
        return `https://wa.me/994702877797?text=${message}`;
    };

    const purposeOptions = [
        { value: 'gaming', label: 'Игровой ПК' },
        { value: 'workstation', label: 'Рабочая станция (3D, видео)' },
        { value: 'office', label: 'Офисный ПК' },
        { value: 'home-theater', label: 'Домашний медиацентр' },
    ];
    
    const budgetOptions = [
        { value: 'budget', label: 'Бюджетный' },
        { value: 'mid-range', label: 'Средний класс' },
        { value: 'high-end', label: 'Топовый / Максимальный' },
    ];

    return (
        <div className="container mx-auto p-4 text-text-main">
            <div className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-bold">Подбор сборки с ИИ</h1>
                <p className="text-lg text-text-muted mt-2">Ответьте на два вопроса, и ИИ подберет для вас ПК из наличия.</p>
            </div>
            
            <div className="bg-primary p-6 rounded-lg shadow-2xl max-w-3xl mx-auto border border-secondary/50">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div>
                        <label className="block mb-2 text-sm font-bold text-text-muted">Назначение</label>
                        <select value={purpose} onChange={e => setPurpose(e.target.value)} className="w-full p-3 bg-background rounded border border-secondary/50 focus:border-accent focus:ring-0">
                            {purposeOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block mb-2 text-sm font-bold text-text-muted">Бюджетный уровень</label>
                        <select value={budgetTier} onChange={e => setBudgetTier(e.target.value)} className="w-full p-3 bg-background rounded border border-secondary/50 focus:border-accent focus:ring-0">
                            {budgetOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button onClick={handleRecommend} disabled={isLoading} className="w-full p-3 bg-accent rounded hover:bg-pink-500 disabled:bg-secondary transition-colors font-bold shadow-lg shadow-accent/20">
                            {isLoading ? 'ИИ думает...' : 'Сгенерировать'}
                        </button>
                    </div>
                </div>

                {error && <div className="text-red-400 bg-red-900/50 p-4 rounded text-center my-4">{error}</div>}

                {isLoading && (
                    <div className="text-center p-8 transition-opacity duration-500">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
                        <p className="mt-4 text-text-muted">Отправляем запрос, это может занять до 90 секунд...</p>
                    </div>
                )}
                
                {build && (
                    <div className="mt-8 animate-fade-in">
                        <h2 className="text-2xl font-bold mb-4">Ваша рекомендуемая сборка:</h2>
                        <blockquote className="bg-background p-4 rounded-lg mb-6 border-l-4 border-accent">
                            <p className="italic text-text-muted">"{build.summary}"</p>
                        </blockquote>
                        <ul className="space-y-2">
                            {build.components.map(comp => (
                                <li key={comp.id} className="flex justify-between items-center p-3 bg-secondary/50 rounded-md">
                                    <div>
                                        <span className="font-bold text-accent capitalize block">{comp.type}</span>
                                        <span className="text-text-muted">{comp.name}</span>
                                    </div>
                                    <strong className="text-text-main text-lg">{comp.minPrice} AZN</strong>
                                </li>
                            ))}
                        </ul>
                        <div className="text-right text-2xl font-bold mt-6 pt-4 border-t-2 border-secondary/50">
                            Итоговая цена: <span className="text-green-400">{build.totalPrice} AZN</span>
                        </div>
                        <a href={generateWhatsAppLink()} target="_blank" rel="noopener noreferrer" className="mt-6 w-full flex items-center justify-center gap-3 p-3 bg-green-500 rounded-lg hover:bg-green-600 transition-colors font-bold text-lg">
                           <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.439-9.89-9.892-9.89-5.458 0-9.891 4.438-9.891 9.891 0 1.745.506 3.44 1.424 4.941l-1.562 5.625 5.76-1.536z"/></svg>
                           <span>Заказать в WhatsApp</span>
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
};