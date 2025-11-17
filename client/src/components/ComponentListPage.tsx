import React, { useState } from 'react';
import { useLocation } from 'wouter';
import useSWR from 'swr';
import { useBuildStore } from '../store';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export const ComponentListPage: React.FC<{ params: { type: string } }> = ({ params }) => {
    const { components: currentBuild, addComponent } = useBuildStore();
    const isFilterActive = Object.keys(currentBuild).length > 0;
    
    let apiUrl = `/api/components?type=${params.type}`;
    if (isFilterActive) {
        apiUrl += `&forBuild=${encodeURIComponent(JSON.stringify(currentBuild))}`;
    }
    
    const { data, error } = useSWR(apiUrl, fetcher);
    const [, setLocation] = useLocation();
    const [searchTerm, setSearchTerm] = useState('');

    const handleSelect = (component: any) => {
        addComponent(component);
        setLocation('/builder');
    };

    if (error) return <div className="text-center text-red-400 p-8">Ошибка загрузки данных. Проверьте консоль сервера.</div>;
    if (!data) return <div className="text-center text-text-muted p-8">Загрузка...</div>;
    
    const filteredData = data.filter((component: any) => 
        (component.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (component.brand?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    const headers = data.length > 0 && data[0].specifications ? Object.keys(data[0].specifications) : [];
    const baseHeaders = ['brand', 'model', 'minPrice'];
    const allHeaders = [...baseHeaders, ...headers.filter(h => !baseHeaders.includes(h) && h.length < 20 && h !== 'type')];

    return (
        <div className="container mx-auto p-4 text-text-main">
            <button onClick={() => setLocation('/builder')} className="mb-4 px-4 py-2 bg-primary rounded hover:bg-secondary transition-colors border border-secondary/50">
                &larr; Назад в конфигуратор
            </button>
            <h1 className="text-3xl font-bold mb-4 capitalize">Категория: {params.type}</h1>
            
            {isFilterActive && (
                <div className="bg-secondary/50 border border-secondary text-text-muted px-4 py-3 rounded-lg mb-4">
                    <b>Включена фильтрация!</b> Показаны только совместимые компоненты.
                </div>
            )}

            <input
                type="text"
                placeholder="Поиск по названию или бренду..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 mb-6 bg-primary rounded border border-secondary/50 text-text-main placeholder-text-muted focus:border-accent focus:ring-0"
            />
            
            <p className="mb-4 text-text-muted">Найдено: {filteredData.length}{isFilterActive ? ` (из ${data.length} совместимых)` : ''}</p>

            <div className="overflow-x-auto bg-primary rounded-lg border border-secondary/50">
                <table className="w-full text-sm text-left">
                    <thead className="bg-secondary/30 text-xs uppercase text-text-muted">
                        <tr>
                            {allHeaders.map(header => <th key={header} className="px-6 py-3">{header}</th>)}
                            <th className="sticky right-0 bg-secondary/30 px-6 py-3 text-right">Действие</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.map((component: any) => (
                            <tr key={component.id} className="group border-b border-secondary/30 hover:bg-secondary/20">
                                {allHeaders.map(header => (
                                    <td key={`${component.id}-${header}`} className="px-6 py-4 whitespace-nowrap">
                                        {String(component[header] ?? component.specifications[header] ?? 'N/A')}
                                    </td>
                                ))}
                                <td className="sticky right-0 px-6 py-4 text-right bg-primary group-hover:bg-secondary/20 transition-colors">
                                    <button onClick={() => handleSelect(component)} className="bg-accent hover:bg-pink-500 text-white font-bold py-1 px-4 rounded-md transition-all duration-200 ease-in-out transform hover:scale-105">
                                        Выбрать
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};