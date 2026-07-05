import { useMapStore } from "../stores";

const controls = [
  { action: "zoomIn", label: "放大", title: "放大地图" },
  { action: "zoomOut", label: "缩小", title: "缩小地图" },
  { action: "top", label: "俯视", title: "切换俯视视角" },
  { action: "reset", label: "复位", title: "恢复默认视角" },
] as const;

export function ViewControl() {
  const zoomIn = useMapStore((state) => state.zoomIn);
  const zoomOut = useMapStore((state) => state.zoomOut);
  const setTopView = useMapStore((state) => state.setTopView);
  const resetView = useMapStore((state) => state.resetView);

  return (
    <div className="map-stage__view-panel" aria-label="视角控制">
      {controls.map((control) => (
        <button
          className="map-stage__view-button"
          key={control.action}
          onClick={() => {
            if (control.action === "zoomIn") zoomIn();
            if (control.action === "zoomOut") zoomOut();
            if (control.action === "top") setTopView();
            if (control.action === "reset") resetView();
          }}
          title={control.title}
          type="button">
          {control.label}
        </button>
      ))}
    </div>
  );
}
