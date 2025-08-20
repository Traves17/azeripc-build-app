import { useParams, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { ComponentType, Component } from '@shared/schema';
import { ArrowLeft, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const componentNames: Record<ComponentType, string> = {
  [ComponentType.CPU]: 'Процессоры',
  [ComponentType.GPU]: 'Видеокарты', 
  [ComponentType.MOTHERBOARD]: 'Материнские платы',
  [ComponentType.RAM]: 'Оперативная память',
  [ComponentType.STORAGE]: 'Накопители',
  [ComponentType.PSU]: 'Блоки питания',
  [ComponentType.CASE]: 'Корпуса',
  [ComponentType.COOLER]: 'Охлаждение'
};

export default function ComponentPage() {
  const { type } = useParams();
  const componentType = type as ComponentType;
  
  const { data: components, isLoading } = useQuery({
    queryKey: [`/api/components?type=${componentType}`],
    enabled: !!componentType
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Загружаю актуальные цены...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link href="/">
            <Button variant="outline" className="mr-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Назад
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {componentNames[componentType]}
          </h1>
        </div>

        {/* Components Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {components?.map((component: Component) => (
            <Card key={component.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                  <CardTitle className="text-lg line-clamp-2">{component.name}</CardTitle>
                  {component.availability && (
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      <Check className="w-3 h-3 mr-1" />
                      В наличии
                    </Badge>
                  )}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {component.brand}
                </div>
              </CardHeader>
              
              <CardContent>
                {/* Price Range */}
                <div className="mb-4">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    {component.minPrice} - {component.maxPrice} ₼
                  </div>
                  <div className="text-sm text-gray-500">
                    Цена: от {component.minPrice} до {component.maxPrice} манат
                  </div>
                </div>

                {/* Specifications */}
                <div className="mb-4 space-y-1">
                  {Object.entries(component.specifications).slice(0, 4).map(([key, value]) => (
                    <div key={key} className="text-sm">
                      <span className="text-gray-600 dark:text-gray-400 capitalize">
                        {key}:
                      </span>
                      <span className="ml-2 font-medium">{value}</span>
                    </div>
                  ))}
                </div>

                <Button 
                  className="w-full"
                  data-testid={`button-add-component-${component.id}`}
                >
                  Добавить в сборку
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {(!components || components.length === 0) && (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Компоненты загружаются... Обновляем актуальные цены.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}