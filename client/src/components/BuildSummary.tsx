import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useBuild } from '@/hooks/useBuild';

export default function BuildSummary() {
  const { getTotalPrice } = useBuild();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          Итоговая стоимость
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center">
          <div className="text-3xl font-bold text-blue-600" data-testid="total-price">
            {getTotalPrice()}₼
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Общая стоимость сборки
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
