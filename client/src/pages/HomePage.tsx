import { Link } from 'wouter';
import { ComponentType } from '@shared/schema';
import { Cpu, HardDrive, MemoryStick, Motherboard, Monitor, Power, Box, Fan, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const componentTypes = [
  {
    type: ComponentType.CPU,
    name: 'Процессоры',
    description: 'Intel и AMD процессоры',
    icon: Cpu,
    path: '/components/cpu'
  },
  {
    type: ComponentType.GPU,
    name: 'Видеокарты',
    description: 'NVIDIA и AMD графические карты',
    icon: Monitor,
    path: '/components/gpu'
  },
  {
    type: ComponentType.MOTHERBOARD,
    name: 'Материнские платы',
    description: 'Основа вашего ПК',
    icon: Motherboard,
    path: '/components/motherboard'
  },
  {
    type: ComponentType.RAM,
    name: 'Оперативная память',
    description: 'DDR4 и DDR5 память',
    icon: MemoryStick,
    path: '/components/ram'
  },
  {
    type: ComponentType.STORAGE,
    name: 'Накопители',
    description: 'SSD и HDD диски',
    icon: HardDrive,
    path: '/components/storage'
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
    type: ComponentType.COOLER,
    name: 'Охлаждение',
    description: 'Кулеры для процессора',
    icon: Fan,
    path: '/components/cooler'
  }
];

const openWhatsApp = () => {
  const message = encodeURIComponent('Здравствуйте! Хочу оформить заказ на сборку ПК.');
  window.open(`https://wa.me/994702877797?text=${message}`, '_blank');
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Конструктор ПК
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Соберите компьютер с актуальными ценами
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
              <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-500">
                <CardHeader className="text-center">
                  <Icon className="w-12 h-12 mx-auto mb-4 text-blue-600" />
                  <CardTitle className="text-lg">{name}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full" data-testid={`button-select-${type}`}>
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
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-4 text-lg">
              Моя сборка
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-6 mt-16">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2025 Конструктор ПК. Актуальные цены каждый день.</p>
        </div>
      </footer>
    </div>
  );
}