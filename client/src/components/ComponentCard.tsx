import { Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Component } from '@shared/schema';

interface ComponentCardProps {
  component: Component;
  onAddToBuild: () => void;
}

export default function ComponentCard({ component, onAddToBuild }: ComponentCardProps) {
  return (
    <Card className="h-full hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start mb-2">
          <CardTitle className="text-lg line-clamp-2">{component.name}</CardTitle>
          {component.availability ? (
            <Badge variant="outline" className="text-green-600 border-green-600">
              <Check className="w-3 h-3 mr-1" />
              В наличии
            </Badge>
          ) : (
            <Badge variant="outline" className="text-yellow-600 border-yellow-600">
              <AlertCircle className="w-3 h-3 mr-1" />
              Ограниченно
            </Badge>
          )}
        </div>
        <div className="text-sm text-slate-600">
          {component.brand}
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Price Range */}
        <div className="mb-4">
          <div className="text-2xl font-bold text-green-600 mb-1">
            {component.minPrice}₼ - {component.maxPrice}₼
          </div>
          <div className="text-sm text-slate-500">
            Цена: от {component.minPrice} до {component.maxPrice} манат
          </div>
        </div>

        {/* Specifications */}
        <div className="mb-4 space-y-1">
          {Object.entries(component.specifications).slice(0, 4).map(([key, value]) => (
            <div key={key} className="text-sm">
              <span className="text-slate-600 capitalize">
                {key}:
              </span>
              <span className="ml-2 font-medium">{value}</span>
            </div>
          ))}
        </div>

        <Button 
          className="w-full"
          onClick={onAddToBuild}
          data-testid={`button-add-component-${component.id}`}
        >
          Добавить в сборку
        </Button>
      </CardContent>
    </Card>
  );
}
