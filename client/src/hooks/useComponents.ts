import { useQuery } from '@tanstack/react-query';
import { ComponentType, Component } from '@shared/schema';

export function useComponents(type?: ComponentType) {
  const queryKey = type ? [`/api/components?type=${type}`] : ['/api/components'];
  
  return useQuery<Component[]>({
    queryKey,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useComponent(id: string) {
  return useQuery<Component>({
    queryKey: [`/api/components/${id}`],
    enabled: !!id,
  });
}
