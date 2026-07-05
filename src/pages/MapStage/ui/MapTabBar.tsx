import { useMapStore, type MapTab } from "../stores";

const tabs: { key: MapTab; label: string }[] = [
  { key: "globe", label: "全球" },
  { key: "china", label: "全国" },
  { key: "shandong", label: "山东省" },
];

export function MapTabBar() {
  const activeTab = useMapStore((state) => state.activeTab);
  const setActiveTab = useMapStore((state) => state.setActiveTab);

  return (
    <div className="map-stage__tabs" role="tablist" aria-label="地图模式">
      {tabs.map((tab) => (
        <button
          aria-selected={activeTab === tab.key}
          className="map-stage__tab"
          key={tab.key}
          onClick={() => setActiveTab(tab.key)}
          role="tab"
          type="button">
          {tab.label}
        </button>
      ))}
    </div>
  );
}
