import React, { useState, useEffect } from 'react';
import { useBuildStore, Component } from '../store';
import { Link } from 'wouter';

// Модальное окно для вывода анализа
const AnalysisModal: React.FC<{ analysis: any; onClose: () => void }> = ({ analysis, onClose }) => {
    const bottleneckText = {
        cpu: 'Процессор',
        gpu: 'Видеокарта',
        ram: 'Оперативная память',
        none: 'Нет явных проблем',
    }[analysis.bottleneck] || 'Не определено';

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div className="bg-primary p-8 rounded-lg shadow-2xl border border-secondary/50 max-w-2xl w-full" onClick={e => e.stopPropagation()}>
                <h2 className="text-3xl font-bold mb-4 text-accent">Анализ сборки от ИИ</h2>
                <blockquote className="bg-background p-4 rounded-lg mb-6 border-l-4 border-accent">
                    <p className="italic text-text-muted">{analysis.analysis || analysis.summary}</p>
                </blockquote>
                <div className="space-y-3 text-lg">
                    <p><strong>Совместимость:</strong> {analysis.isCompatible ? <span className="text-green-400">✅ Да</span> : <span className="text-red-400">❌ Нет!</span>}</p>
                    <p><strong>"Бутылочное горлышко":</strong> <span className="font-semibold text-yellow-400">{bottleneckText}</span></p>
                </div>
                <button onClick={onClose} className="mt-8 w-full p-3 bg-accent rounded hover:bg-pink-500 transition-colors font-bold">
                    Закрыть
                </button>
            </div>
        </div>
    );
};


export const BuilderPage: React.FC = () => {
    const { components, resetBuild } = useBuildStore();
    const [analysisResult, setAnalysisResult] = useState<any>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [powerInfo, setPowerInfo] = useState<{ totalPower: number; recommendedPsu: number } | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [shareLink, setShareLink] = useState('');

    const componentList = Object.values(components);
    const totalPrice = componentList.reduce((sum, comp) => sum + (comp.minPrice || 0), 0);
    const componentSlots = ['cpu', 'gpu', 'motherboard', 'ram', 'storage', 'psu', 'case', 'cooler'];

    useEffect(() => {
        if (componentList.length > 1) {
            fetch('/api/calculate-power', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ components: componentList }),
            })
            .then(res => res.json())
            .then(data => setPowerInfo(data))
            .catch(err => console.error("Ошибка расчета мощности:", err));
        } else {
            setPowerInfo(null);
        }
    }, [components]);

    const handleSaveBuild = () => {
        if (Object.keys(components).length === 0) {
            alert("Сборка пуста. Добавьте компоненты, чтобы сохранить.");
            return;
        }
        let buildText = `Конфигурация ПК от ${new Date().toLocaleDateString()}\n`;
        buildText += "========================================\n\n";
        componentSlots.forEach(type => {
            const component = components[type];
            buildText += `${type.toUpperCase()}: ${component ? component.name + ` - ${component.minPrice} AZN` : 'Не выбрано'}\n`;
        });
        buildText += "\n========================================\n";
        buildText += `Итоговая цена: ${totalPrice} AZN\n`;
        const blob = new Blob([buildText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'pc_build.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const generateWhatsAppLink = () => {
        if (Object.keys(components).length === 0) {
            return `https://wa.me/994702877797?text=${encodeURIComponent("Здравствуйте! Хочу проконсультироваться по сборке ПК.")}`;
        }
        const header = `Здравствуйте! Интересует следующая сборка:\n\n`;
        const componentsText = componentSlots.map(type => {
            const c = components[type];
            return `* ${type.toUpperCase()}: ${c ? c.name : '...'}`;
        }).join('\n');
        const footer = `\n\n*Примерная итоговая цена: ${totalPrice} AZN*`;
        const message = encodeURIComponent(header + componentsText + footer);
        return `https://wa.me/994702877797?text=${message}`;
    };

    const handleAnalyzeBuild = async () => {
        if (componentList.length < 3) {
            alert("Выберите хотя бы 3 компонента для полноценного анализа.");
            return;
        }
        setIsAnalyzing(true);
        setAnalysisResult(null);
        try {
            const response = await fetch('/api/analyze-build', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ components: componentList }),
            });
            if (!response.ok) throw new Error("Ошибка ответа сервера.");
            const data = await response.json();
            setAnalysisResult(data);
        } catch (error) {
            alert("Не удалось получить анализ от ИИ. Попробуйте позже.");
        } finally {
            setIsAnalyzing(false);
        }
    };
    
    const handleSaveAndShare = async () => {
        if (componentList.length < 1) {
            alert("Сборка пуста!");
            return;
        }
        setIsSaving(true);
        setShareLink('');
        try {
            const componentIds = componentList.map(c => c.id);
            const response = await fetch('/api/builds', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ componentIds }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            const link = `${window.location.origin}/build/${data.id}`;
            setShareLink(link);
        } catch (error: any) {
            alert(`Не удалось сохранить сборку: ${error.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const psu = components['psu'];
    let psuWarning = '';
    if (psu && powerInfo && psu.specifications.wattage) {
        const psuWattage = parseInt(psu.specifications.wattage, 10);
        if (psuWattage < powerInfo.recommendedPsu) {
            psuWarning = `Внимание! Рекомендуемая мощность ${powerInfo.recommendedPsu}W, а у вашего БП только ${psuWattage}W.`;
        }
    }

    return (
        <>
            {analysisResult && <AnalysisModal analysis={analysisResult} onClose={() => setAnalysisResult(null)} />}
            
            <div className="container mx-auto p-4 text-text-main max-w-4xl">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-4xl font-bold">Конфигуратор ПК</h1>
                    <button onClick={resetBuild} className="px-4 py-2 bg-red-600 rounded-md hover:bg-red-700 transition-colors font-semibold">
                        Сбросить
                    </button>
                </div>

                <div className="bg-primary p-6 rounded-lg shadow-lg border border-secondary/50">
                    <ul className="space-y-3">
                        {componentSlots.map(type => {
                            const component = components[type];
                            return (
                                <li key={type} className={`flex justify-between items-center p-4 bg-background rounded-md border ${type === 'psu' && psuWarning ? 'border-red-500' : 'border-secondary/30'}`}>
                                    <span className="font-bold text-lg capitalize text-text-muted">{type}</span>
                                    {component ? (
                                        <div className="text-right">
                                            <p className="font-semibold text-text-main">{component.name}</p>
                                            <p className="text-sm text-accent">{component.minPrice} AZN</p>
                                        </div>
                                    ) : (<p className="text-text-muted">Не выбрано</p>)}
                                    <Link href={`/components/${type}`}><a className="ml-4 px-4 py-2 bg-secondary rounded-md hover:bg-accent hover:text-white transition-colors text-sm font-semibold flex-shrink-0">{component ? 'Изменить' : 'Выбрать'}</a></Link>
                                </li>
                            );
                        })}
                    </ul>

                    {powerInfo && (
                        <div className="mt-6 pt-4 border-t-2 border-secondary/50 space-y-2 text-right">
                            <p className="text-lg">Расчетная мощность: <span className="font-bold text-text-main">{powerInfo.totalPower}W</span></p>
                            <p className="text-lg">Рекомендуемый БП: <span className="font-bold text-yellow-400">{powerInfo.recommendedPsu}W</span></p>
                            {psuWarning && <p className="text-red-400 font-bold">{psuWarning}</p>}
                        </div>
                    )}
                    
                    <div className="text-right text-3xl font-bold mt-4">Итого: <span className="text-accent">{totalPrice} AZN</span></div>

                    <div className="mt-8 flex flex-col gap-4">
                        <button onClick={handleSaveAndShare} disabled={isSaving} className="w-full p-3 bg-accent rounded-lg hover:bg-pink-500 transition-colors font-bold text-lg shadow-lg shadow-accent/20 disabled:bg-gray-600">
                            {isSaving ? 'Сохранение...' : '🔗 Сохранить и получить ссылку'}
                        </button>

                        {shareLink && (
                            <div className="p-4 bg-background rounded-lg border border-secondary/50">
                                <label className="block text-sm font-bold text-text-muted mb-2">Ваша ссылка для шейринга:</label>
                                <input type="text" readOnly value={shareLink} onClick={(e) => (e.target as HTMLInputElement).select()} className="w-full p-2 bg-primary border border-secondary/50 rounded cursor-pointer" />
                            </div>
                        )}
                        
                        <div className="flex flex-col md:flex-row gap-4">
                            <button onClick={handleAnalyzeBuild} disabled={isAnalyzing} className="w-full p-3 bg-secondary rounded-lg hover:bg-violet-500 transition-colors font-bold text-lg text-text-main disabled:bg-gray-600">
                                {isAnalyzing ? 'ИИ Анализирует...' : '🤖 Анализ от ИИ'}
                            </button>
                            <a href={generateWhatsAppLink()} target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-center gap-3 p-3 bg-green-500 rounded-lg hover:bg-green-600 transition-colors font-bold text-lg">
                               <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.439-9.89-9.892-9.89-5.458 0-9.891 4.438-9.891 9.891 0 1.745.506 3.44 1.424 4.941l-1.562 5.625 5.76-1.536z"/></svg>
                               <span>Написать в WhatsApp</span>
                            </a>
                        </div>
                        <button onClick={handleSaveBuild} className="w-full p-3 bg-gray-600 rounded-lg hover:bg-gray-500 transition-colors font-bold text-lg">
                            Сохранить сборку в .txt
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};