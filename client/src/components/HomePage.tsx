import React from 'react';
import { Link } from 'wouter';
import useSWR from 'swr';
import { Component } from '../store';

const fetcher = (url: string) => fetch(url).then(res => res.json());

const categories = [
    { name: 'Процессоры', type: 'cpu', icon: '💻' },
    { name: 'Видеокарты', type: 'gpu', icon: '🎮' },
    { name: 'Материнские платы', type: 'motherboard', icon: '🛠️' },
    { name: 'Память', type: 'ram', icon: '💾' },
    { name: 'Накопители', type: 'storage', icon: '💿' },
    { name: 'Блоки питания', type: 'psu', icon: '⚡' },
    { name: 'Корпуса', type: 'case', icon: '📦' },
    { name: 'Кулеры', type: 'cooler', icon: '❄️' },
];

const CategoryCard: React.FC<{ name: string; type: string; icon: string; allComponents: Component[] }> = ({ name, type, icon, allComponents }) => {
    const componentList = allComponents.filter(c => c.type === type).slice(0, 5);
    const totalCount = allComponents.filter(c => c.type === type).length;

    return (
        <div className="bg-primary p-6 rounded-lg shadow-lg border border-secondary/50 flex flex-col text-center transition-all duration-300 hover:border-accent">
            <div className="text-4xl mb-2">{icon}</div>
            <h3 className="text-xl font-bold text-text-main mb-3">{name}</h3>
            
            <ul className="text-left text-sm text-text-muted space-y-1 mb-4 flex-grow min-h-[120px]">
                {componentList.map(comp => (<li key={comp.id} className="truncate"> - {comp.name}</li>))}
                {componentList.length > 0 && totalCount > 5 && <li>...и еще {totalCount - 5}</li>}
            </ul>

            <Link href={`/components/${type}`}>
                <a className="mt-auto block w-full bg-accent text-white font-semibold py-2 rounded-md hover:bg-pink-500 transition-colors shadow-lg shadow-accent/20 transform hover:scale-105">
                    Посмотреть все
                </a>
            </Link>
        </div>
    );
};

export const HomePage: React.FC = () => {
    const { data: allComponents, error } = useSWR<Component[]>('/api/components', fetcher);
    const whatsappMessage = encodeURIComponent("Здравствуйте! Я хотел бы заказать сборку ПК.");
    const whatsappLink = `https://wa.me/994702877797?text=${whatsappMessage}`;
    
    if (error) return <div className="text-center text-red-400 p-8">Ошибка загрузки компонентов. Убедитесь, что сервер запущен.</div>
    if (!allComponents) return <div className="text-center text-text-muted p-8">Загрузка компонентов...</div>

    return (
        <div className="container mx-auto p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {categories.map(cat => <CategoryCard key={cat.type} {...cat} allComponents={allComponents} />)}
            </div>
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer" title="Заказать в WhatsApp"
               className="fixed bottom-6 right-6 bg-gradient-to-tr from-secondary to-accent text-white p-4 rounded-full shadow-lg animate-glow-slow transition-transform hover:scale-110">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.439-9.89-9.892-9.89-5.458 0-9.891 4.438-9.891 9.891 0 1.745.506 3.44 1.424 4.941l-1.562 5.625 5.76-1.536z"/></svg>
            </a>
        </div>
    );
}