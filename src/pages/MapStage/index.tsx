import { useEffect } from "react";
import GlobeMap from "./map/GlobeMap";
import GeoMap from "./map/GeoMap";
import { LayerControl } from "./ui/LayerControl";
import { MapTabBar } from "./ui/MapTabBar";
import { ViewControl } from "./ui/ViewControl";
import { useMapStore } from "./stores";
import { Wrapper } from "./index.styled";

export default function MapStage() {
  const activeTab = useMapStore((state) => state.activeTab);
  const isGlobe = activeTab === "globe";

  useEffect(() => {
    return () => useMapStore.getState().reset();
  }, []);

  return (
    <Wrapper>
      <div className="map-stage__title">
        <h1>3D 地图交互舞台</h1>
        <p>全球地球 / 全国地图 / 山东省市级地图</p>
      </div>
      <MapTabBar />
      {!isGlobe && <LayerControl />}
      {!isGlobe && <ViewControl />}
      {activeTab === "globe" && <GlobeMap />}
      {activeTab === "china" && <GeoMap mapType="china" />}
      {activeTab === "shandong" && <GeoMap mapType="shandong" />}
    </Wrapper>
  );
}
