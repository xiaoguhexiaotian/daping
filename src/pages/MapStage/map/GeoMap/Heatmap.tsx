import { useEffect, useState } from "react";
import {
  AdditiveBlending,
  CanvasTexture,
  DoubleSide,
  type Texture,
} from "three";
//@ts-expect-error keli-heatmap.js does not ship TypeScript declarations.
import heatmapJs from "keli-heatmap.js";
import type { PointItem } from "../../stores";
import type { MapModel, ProjectCoord } from "./geo";

interface HeatmapProps {
  data: PointItem[];
  depth: number;
  model: MapModel;
  project: ProjectCoord;
}

export default function Heatmap({
  data,
  depth,
  model,
  project,
}: HeatmapProps) {
  const [texture, setTexture] = useState<Texture | null>(null);

  useEffect(() => {
    const size = 512;
    const container = document.createElement("div");
    container.style.cssText =
      "position:absolute;left:-9999px;top:-9999px;width:512px;height:512px;";
    document.body.appendChild(container);

    const heatmap = heatmapJs.create({
      blur: 0.92,
      container,
      gradient: {
        0.35: "#1fc2e1",
        0.52: "#24d560",
        0.7: "#f1e12a",
        0.86: "#ff9f2f",
        1.0: "#ff2d1d",
      },
      height: size,
      maxOpacity: 0.92,
      radius: 34,
      width: size,
    });

    const width = Math.max(model.width, 1);
    const height = Math.max(model.height, 1);
    const points = data.map((item) => {
      const [x, y] = project(item.coord);
      return {
        x: Math.round(((x - model.bbox.min.x) / width) * size),
        y: Math.round(((model.bbox.max.y - y) / height) * size),
        value: item.value,
      };
    });

    heatmap.setData({
      data: points,
      max: Math.max(...data.map((item) => item.value), 100),
      min: 0,
    });

    const canvasTexture = new CanvasTexture(heatmap._renderer.canvas);
    canvasTexture.needsUpdate = true;
    setTexture(canvasTexture);

    return () => {
      canvasTexture.dispose();
      document.body.removeChild(container);
    };
  }, [data, model, project]);

  if (!texture) return null;

  return (
    <mesh
      position={[model.center.x, model.center.y, depth + 0.12]}
      renderOrder={18}>
      <planeGeometry args={[model.width, model.height, 1, 1]} />
      <shaderMaterial
        blending={AdditiveBlending}
        depthWrite={false}
        fragmentShader={`
          varying vec2 vUv;
          uniform sampler2D heatMap;
          uniform float uOpacity;

          void main() {
            vec4 color = texture2D(heatMap, vUv);
            gl_FragColor = vec4(color.rgb, color.a * uOpacity);
          }
        `}
        side={DoubleSide}
        transparent
        uniforms={{
          heatMap: { value: texture },
          uOpacity: { value: 0.82 },
        }}
        vertexShader={`
          varying vec2 vUv;

          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
      />
    </mesh>
  );
}
