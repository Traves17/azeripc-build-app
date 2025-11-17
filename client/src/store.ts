import { create } from 'zustand';

export interface Component {
    id: string;
    type: string;
    name: string;
    minPrice: number;
    specifications: Record<string, any>;
}

interface BuildState {
    components: Record<string, Component>;
    addComponent: (component: Component) => void;
    resetBuild: () => void;
}

export const useBuildStore = create<BuildState>((set) => ({
    components: {},
    addComponent: (component) => set((state) => ({
        components: {
            ...state.components,
            [component.type]: component,
        }
    })),
    resetBuild: () => set({ components: {} }),
}));