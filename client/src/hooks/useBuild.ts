import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Component, ComponentType } from '@shared/schema';

interface BuildState {
  components: Record<string, Component>;
  addComponent: (component: Component) => void;
  removeComponent: (type: ComponentType) => void;
  clearBuild: () => void;
  getTotalPrice: () => number;
}

export const useBuild = create<BuildState>()(
  persist(
    (set, get) => ({
      components: {},
      
      addComponent: (component: Component) => {
        set(state => ({
          components: {
            ...state.components,
            [component.type]: component
          }
        }));
      },
      
      removeComponent: (type: ComponentType) => {
        set(state => {
          const newComponents = { ...state.components };
          delete newComponents[type];
          return { components: newComponents };
        });
      },
      
      clearBuild: () => {
        set({ components: {} });
      },
      
      getTotalPrice: () => {
        const components = get().components;
        return Object.values(components).reduce((total, component) => {
          return total + component.minPrice;
        }, 0);
      }
    }),
    {
      name: 'pc-build-storage',
    }
  )
);
