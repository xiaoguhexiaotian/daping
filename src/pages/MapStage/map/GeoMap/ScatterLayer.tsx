import { useMemo } from "react";
import { AdditiveBlending } from "three";
import type { PointItem } from "../../stores";
import type { ProjectCoord } from "./geo";

interface ScatterLayerProps {
  data: PointItem[];
  depth: number;
  project: ProjectCoord;
}

export default function ScatterLayer({
  data,
  depth,
  project,
}: ScatterLayerProps) {
  const positions = useMemo(() => {
    const buffer = new Float32Array(data.length * 3);
    data.forEach((item, index) => {
      const [x, y] = project(item.coord);
      buffer[index * 3] = x;
      buffer[index * 3 + 1] = y;
      buffer[index * 3 + 2] = depth + 0.62 + item.value / 180;
    });
    return buffer;
  }, [data, depth, project]);

  return (
    <points renderOrder={28}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={positions.length / 3}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        blending={AdditiveBlending}
        color="#fff27a"
        depthTest={false}
        opacity={0.86}
        size={1.8}
        sizeAttenuation
        transparent
      />
    </points>
  );
}
