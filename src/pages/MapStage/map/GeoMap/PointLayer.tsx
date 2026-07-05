import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, DoubleSide, type Mesh } from "three";
import type { PointItem } from "../../stores";
import type { ProjectCoord } from "./geo";

interface PointLayerProps {
  data: PointItem[];
  depth: number;
  project: ProjectCoord;
}

export default function PointLayer({ data, depth, project }: PointLayerProps) {
  return (
    <group renderOrder={24}>
      {data.map((item) => {
        const [x, y] = project(item.coord);
        return (
          <PointPillar
            key={item.name}
            depth={depth}
            item={item}
            position={[x, y]}
          />
        );
      })}
    </group>
  );
}

function PointPillar({
  depth,
  item,
  position,
}: {
  depth: number;
  item: PointItem;
  position: [number, number];
}) {
  const ringRef = useRef<Mesh>(null!);
  const phaseRef = useRef(Math.random() * Math.PI * 2);
  const height = Math.max(2.4, item.value / 12);

  useFrame((_, delta) => {
    phaseRef.current += delta * 2.2;
    const scale = 1.25 + Math.sin(phaseRef.current) * 0.28;
    ringRef.current.scale.set(scale, scale, 1);
  });

  return (
    <group position={[position[0], position[1], depth + 0.18]}>
      <mesh position={[0, 0, height / 2]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.12, 0.42, height, 18, 1, true]} />
        <meshBasicMaterial
          blending={AdditiveBlending}
          color="#4fefff"
          opacity={0.72}
          side={DoubleSide}
          transparent
        />
      </mesh>
      <mesh ref={ringRef}>
        <ringGeometry args={[0.75, 1.14, 48]} />
        <meshBasicMaterial
          blending={AdditiveBlending}
          color="#00d7ff"
          depthWrite={false}
          opacity={0.58}
          transparent
        />
      </mesh>
    </group>
  );
}
