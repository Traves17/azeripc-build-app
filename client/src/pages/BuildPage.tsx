import { Link } from 'wouter';
import { ArrowLeft, MessageCircle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import BuildSummary from '@/components/BuildSummary';
import PowerCalculator from '@/components/PowerCalculator';
import { useBuild } from '@/hooks/useBuild';
import { openWhatsApp } from '@/lib/whatsapp';
import { ComponentType } from '@shared/schema';

const componentTypeNames: Record<ComponentType, string> = {
  [ComponentType.CPU]: 'Процессор',
  [ComponentType.GPU]: 'Видеокарта', 
  [ComponentType.MOTHERBOARD]: 'Материнская плата',
  [ComponentType.RAM]: 'Оперативная память',
  [ComponentType.STORAGE]: 'Накопитель',
  [ComponentType.PSU]: 'Блок питания',
  [ComponentType.CASE]: 'Корпус',
  [ComponentType.COOLER]: 'Охлаждение'
};

export default function BuildPage() {
  const { components, removeComponent, getTotalPrice, clearBuild } = useBuild();
  const componentIds = Object.values(components).map(c => c.id);

  const handleWhatsAppOrder = () => {
    if (Object.keys(components).length === 0) {
      alert('Пожалуйста, добавьте компоненты в сборку');
      return;
    }

    let message = 'Здравствуйте! Хочу заказать следующую сборку ПК:\n\n';
    
    Object.entries(components).forEach(([type, component]) => {
      const typeName = componentTypeNames[type as ComponentType];
      message += `${typeName}: ${component.name} - ${component.minPrice}₼\n`;
    });
    
    message += `\nОбщая стоимость: ${getTotalPrice()}₼`;
    
    openWhatsApp(message);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <Link href="/">
              <Button variant="outline" className="mr-4" data-testid="button-back">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Назад
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-slate-900">Моя сборка</h1>
          </div>
          {Object.keys(components).length > 0 && (
            <Button 
              variant="outline" 
              onClick={clearBuild}
              className="text-red-600 border-red-600 hover:bg-red-50"
              data-testid="button-clear-build"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Очистить
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Selected Components */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  Выбранные компоненты
                </CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(components).length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    <p className="text-lg mb-4">Сборка пуста</p>
                    <p>Добавьте компоненты, чтобы начать сборку</p>
                    <Link href="/">
                      <Button className="mt-4" data-testid="button-add-components">
                        Добавить компоненты
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(components).map(([type, component]) => (
                      <div key={type} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-medium text-slate-900">{componentTypeNames[type as ComponentType]}</h3>
                            <span className="text-green-600 font-semibold">{component.minPrice}₼ - {component.maxPrice}₼</span>
                          </div>
                          <p className="text-slate-600">{component.name}</p>
                          <p className="text-sm text-slate-500">{component.brand}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeComponent(type as ComponentType)}
                          className="ml-4 text-red-600 hover:text-red-700 hover:bg-red-50"
                          data-testid={`button-remove-${type}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Build Summary & Power Calculator */}
          <div className="space-y-6">
            <BuildSummary />
            
            {componentIds.length > 0 && (
              <PowerCalculator componentIds={componentIds} />
            )}

            {/* Order Button */}
            <Button 
              className="w-full bg-green-500 hover:bg-green-600 text-white py-3"
              onClick={handleWhatsAppOrder}
              disabled={Object.keys(components).length === 0}
              data-testid="button-whatsapp-order"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Оформить заказ
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
