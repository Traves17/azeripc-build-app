import { useQuery } from '@tanstack/react-query';
import { Zap, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface PowerCalculatorProps {
  componentIds: string[];
}

interface PowerConsumption {
  cpu: number;
  gpu: number;
  ram: number;
  motherboard: number;
  storage: number;
  cooler: number;
  total: number;
  recommended: number;
}

export default function PowerCalculator({ componentIds }: PowerCalculatorProps) {
  const { data: powerData, isLoading } = useQuery<PowerConsumption>({
    queryKey: [`/api/build/power`, { componentIds }],
    enabled: componentIds.length > 0,
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Zap className="w-5 h-5 mr-2 text-blue-600" />
            Калькулятор мощности
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-slate-200 rounded"></div>
            <div className="h-4 bg-slate-200 rounded"></div>
            <div className="h-4 bg-slate-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!powerData) {
    return null;
  }

  const isHighPower = powerData.total > 500;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Zap className="w-5 h-5 mr-2 text-blue-600" />
          Калькулятор мощности
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Процессор:</span>
            <span data-testid="power-cpu">{powerData.cpu}W</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Видеокарта:</span>
            <span data-testid="power-gpu">{powerData.gpu}W</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">ОЗУ:</span>
            <span data-testid="power-ram">{powerData.ram}W</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Материнская плата:</span>
            <span data-testid="power-motherboard">{powerData.motherboard}W</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Накопители:</span>
            <span data-testid="power-storage">{powerData.storage}W</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Кулер:</span>
            <span data-testid="power-cooler">{powerData.cooler}W</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Прочее:</span>
            <span>20W</span>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-3 mt-3">
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium text-slate-900">Общее потребление:</span>
            <span className="font-bold text-blue-600" data-testid="power-total">
              {powerData.total}W
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-medium text-slate-900">Рекомендуемый БП:</span>
            <span className="font-bold text-green-600" data-testid="power-recommended">
              {powerData.recommended}W
            </span>
          </div>
        </div>

        {isHighPower && (
          <Alert className="mt-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Высокое энергопотребление. Рекомендуется качественный блок питания с сертификатом 80+ Gold или выше.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
