import { useParams, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { ComponentType } from '@shared/schema';
import { ArrowLeft, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import ComponentCard from '@/components/ComponentCard';
import { useBuild } from '@/hooks/useBuild';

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
  const { addComponent } = useBuild();
  
  const { data: components, isLoading, error } = useQuery({
    queryKey: [`/api/components?type=${componentType}`],
    enabled: !!componentType
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Загружаю актуальные цены...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Ошибка загрузки</h2>
            <p className="text-slate-600 mb-4">Не удалось загрузить компоненты</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Попробовать снова
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link href="/">
            <Button variant="outline" className="mr-4" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Назад
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">
            {componentNames[componentType]}
          </h1>
        </div>

        {/* Components Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {components?.map((component: any) => (
            <ComponentCard
              key={component.id}
              component={component}
              onAddToBuild={() => addComponent(component)}
            />
          ))}
        </div>

        {(!components || components.length === 0) && (
          <div className="text-center py-12">
            <p className="text-slate-600 text-lg">
              Компоненты загружаются... Обновляем актуальные цены.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
