import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type MapTab = "globe" | "china" | "shandong";
export type LayerKey = "flyline" | "label" | "point" | "heatmap" | "scatter";
export type Coord = [number, number];

export interface FlyLineItem {
  from: Coord;
  to: Coord;
}

export interface PointItem {
  name: string;
  coord: Coord;
  value: number;
}

export interface MockData {
  flylines: FlyLineItem[];
  points: PointItem[];
  scatter: PointItem[];
}

interface MapStore {
  activeTab: MapTab;
  setActiveTab: (tab: MapTab) => void;
  layers: Record<LayerKey, boolean>;
  toggleLayer: (key: LayerKey) => void;
  zoomInCount: number;
  zoomOutCount: number;
  topViewCount: number;
  resetCount: number;
  hoveredRegionKey: string | null;
  zoomIn: () => void;
  zoomOut: () => void;
  setTopView: () => void;
  resetView: () => void;
  setHoveredRegionKey: (key: string | null) => void;
  reset: () => void;
}

const initialState = {
  activeTab: "china" as MapTab,
  layers: {
    flyline: true,
    label: true,
    point: true,
    heatmap: false,
    scatter: false,
  },
  zoomInCount: 0,
  zoomOutCount: 0,
  topViewCount: 0,
  resetCount: 0,
  hoveredRegionKey: null,
};

export const useMapStore = create<MapStore>()(
  subscribeWithSelector((set) => ({
    ...initialState,
    setActiveTab: (tab) => set({ activeTab: tab }),
    toggleLayer: (key) =>
      set((state) => ({
        layers: { ...state.layers, [key]: !state.layers[key] },
      })),
    zoomIn: () => set((state) => ({ zoomInCount: state.zoomInCount + 1 })),
    zoomOut: () => set((state) => ({ zoomOutCount: state.zoomOutCount + 1 })),
    setTopView: () =>
      set((state) => ({ topViewCount: state.topViewCount + 1 })),
    resetView: () => set((state) => ({ resetCount: state.resetCount + 1 })),
    setHoveredRegionKey: (key) => set({ hoveredRegionKey: key }),
    reset: () => set(initialState),
  }))
);
