import { Link } from 'wouter';
import { ComponentType } from '@shared/schema';
import { Cpu, HardDrive, MemoryStick, CircuitBoard, Monitor, Power, Box, Fan, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { openWhatsApp } from '@/lib/whatsapp';

const componentTypes = [
  {
    type: ComponentType.CPU,
    name: 'Процессоры',
    description: 'Intel и AMD процессоры',
    icon: Cpu,
    path: '/components/cpu'
  },
  {
    type: ComponentType.COOLER,
    name: 'Охлаждение',
    description: 'Кулеры для процессора',
    icon: Fan,
    path: '/components/cooler'
  },
  {
    type: ComponentType.MOTHERBOARD,
    name: 'Материнские платы',
    description: 'Основа вашего ПК',
    icon: CircuitBoard,
    path: '/components/motherboard'
  },
  {
    type: ComponentType.GPU,
    name: 'Видеокарты',
    description: 'NVIDIA и AMD графические карты',
    icon: Monitor,
    path: '/components/gpu'
  },
  {
    type: ComponentType.RAM,
    name: 'Оперативная память',
    description: 'DDR4 и DDR5 память',
    icon: MemoryStick,
    path: '/components/ram'
  },
  {
    type: ComponentType.PSU,
    name: 'Блоки питания',
    description: 'Источники питания',
    icon: Power,
    path: '/components/psu'
  },
  {
    type: ComponentType.CASE,
    name: 'Корпуса',
    description: 'Корпуса для ПК',
    icon: Box,
    path: '/components/case'
  },
  {
    type: ComponentType.STORAGE,
    name: 'Накопители',
    description: 'SSD и HDD диски',
    icon: HardDrive,
    path: '/components/storage'
  }
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Cpu className="text-2xl text-blue-600 mr-3" />
              <h1 className="text-xl font-bold text-slate-900">PC Builder Azerbaijan</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-600">Обновление цен каждые 15 минут</span>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            Конструктор ПК
          </h1>
          <p className="text-xl text-slate-600 mb-8">
            Соберите компьютер с актуальными ценами из Азербайджана
          </p>
          
          {/* WhatsApp Order Button */}
          <Button 
            onClick={openWhatsApp}
            className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 text-lg"
            data-testid="button-whatsapp-order"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Оформить заказ
          </Button>
        </div>

        {/* Component Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {componentTypes.map(({ type, name, description, icon: Icon, path }) => (
            <Link key={type} href={path}>
              <Card className="h-full hover:shadow-lg transition-all duration-200 cursor-pointer border-2 hover:border-blue-500 hover:scale-105">
                <CardHeader className="text-center">
                  <Icon className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                  <CardTitle className="text-lg">{name}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    variant="outline" 
                    className="w-full hover:bg-blue-50 hover:border-blue-600" 
                    data-testid={`button-select-${type}`}
                  >
                    Выбрать
                  </Button>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Build Link */}
        <div className="text-center">
          <Link href="/build">
            <Button 
              size="lg" 
              className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-4 text-lg"
              data-testid="button-my-build"
            >
              Моя сборка
            </Button>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-slate-600">&copy; 2025 PC Builder Azerbaijan. Все права защищены.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
