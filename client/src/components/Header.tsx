import React from 'react';
import { Link, useLocation } from "wouter";

export const Header: React.FC = () => {
    const [location] = useLocation();
    const getLinkClass = (path: string) => `px-4 py-2 rounded-md font-semibold transition-all duration-300 transform hover:-translate-y-0.5 ${location === path ? 'bg-accent text-white shadow-lg shadow-accent/30' : 'bg-primary text-text-muted hover:bg-secondary hover:text-white'}`;

    return (
        <header className="sticky top-0 z-50 bg-primary/80 backdrop-blur-sm border-b border-secondary/50">
            <div className="container mx-auto flex justify-between items-center p-4">
                <Link href="/">
                    <a className="cursor-pointer">
                        <h1 className="text-2xl font-bold text-accent">PC Builder Azerbaijan</h1>
                        <p className="text-sm text-text-muted">Конструктор ПК с актуальными ценами</p>
                    </a>
                </Link>
                <nav className="flex space-x-4">
                    <Link href="/"><a className={getLinkClass("/")}>Домой</a></Link>
                    <Link href="/builder"><a className={getLinkClass("/builder")}>Конфигуратор</a></Link>
                    <Link href="/ai-picker"><a className={getLinkClass("/ai-picker")}>Сборка</a></Link>
                </nav>
            </div>
        </header>
    );
};