import React from 'react';
import useSWR from 'swr';
import { Link } from 'wouter';
import { Component } from '../store';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export const SharePage: React.FC<{ params: { id: string } }> = ({ params }) => {
    const { data: components, error } = useSWR<Component[]>(`/api/builds/${params.id}`, fetcher);

    if (error) return (
        <div className="text-center p-10 text-red-400">
            <h1 className="text-4xl font-bold">Ошибка: Сборка не найдена</h1>
            <p className="mt-4 text-text-muted">Возможно, ссылка устарела или была введена неверно.</p>
            <Link href="/builder">
                <a className="inline-block mt-6 px-6 py-3 bg-accent rounded-lg hover:bg-pink-500 transition-colors font-bold text-white">
                    Создать новую сборку
                </a>
            </Link>
        </div>
    );
    
    if (!components) return (
        <div className="text-center p-10 text-text-muted">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
            <h1 className="text-4xl font-bold">Загрузка сборки...</h1>
        </div>
    );

    const totalPrice = components.reduce((sum, comp) => sum + (comp.minPrice || 0), 0);

    return (
        <div className="container mx-auto p-4 text-text-main max-w-4xl">
            <h1 className="text-4xl font-bold mb-6">Сохраненная сборка</h1>
            <div className="bg-primary p-6 rounded-lg shadow-lg border border-secondary/50">
                <ul className="space-y-3">
                    {components.map((component) => (
                        <li key={component.id} className="flex justify-between items-center p-4 bg-background rounded-md border border-secondary/30">
                            <span className="font-bold text-lg capitalize text-text-muted">{component.type}</span>
                            <div className="text-right">
                                <p className="font-semibold text-text-main">{component.name}</p>
                                <p className="text-sm text-accent">{component.minPrice} AZN</p>
                            </div>
                        </li>
                    ))}
                </ul>
                <div className="text-right text-3xl font-bold mt-6 pt-4 border-t-2 border-secondary/50">
                    Итого: <span className="text-accent">{totalPrice} AZN</span>
                </div>
            </div>
            <Link href="/builder">
                <a className="block text-center mt-8 px-4 py-3 bg-secondary rounded-lg hover:bg-accent transition-colors font-bold text-white">
                    Создать свою сборку в Конфигураторе
                </a>
            </Link>
        </div>
    );
};