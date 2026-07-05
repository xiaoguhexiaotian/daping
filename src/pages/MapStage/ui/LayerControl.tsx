import { useMapStore, type LayerKey } from "../stores";

const controls: { key: LayerKey; label: string }[] = [
  { key: "flyline", label: "飞线" },
  { key: "label", label: "标签" },
  { key: "point", label: "点位" },
  { key: "heatmap", label: "热力图" },
  { key: "scatter", label: "散点图" },
];

export function LayerControl() {
  const layers = useMapStore((state) => state.layers);
  const toggleLayer = useMapStore((state) => state.toggleLayer);

  return (
    <div className="map-stage__layer-panel" aria-label="图层控制">
      {controls.map((control) => (
        <button
          aria-pressed={layers[control.key]}
          className="map-stage__control-button"
          key={control.key}
          onClick={() => toggleLayer(control.key)}
          title={`${control.label}图层`}
          type="button">
          <span className="map-stage__control-light" />
          {control.label}
        </button>
      ))}
    </div>
  );
}
