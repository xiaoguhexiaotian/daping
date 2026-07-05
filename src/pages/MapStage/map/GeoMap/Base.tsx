import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import {
  AdditiveBlending,
  DoubleSide,
  ShapeGeometry,
  type ShaderMaterial,
} from "three";
import ShapeBox from "@/pages/Demo2/map/shape";
import ShiftMaterial from "@/pages/Demo2/map/shaderMaterial";
import scNormalMap from "@/assets/sc_normal_map1.png";
import { useMapStore } from "../../stores";
import type { MapModel, MapRegion } from "./geo";

interface BaseProps {
  depth: number;
  model: MapModel;
}

export default function Base({ depth, model }: BaseProps) {
  const hoveredRegionKey = useMapStore((state) => state.hoveredRegionKey);
  const setHoveredRegionKey = useMapStore((state) => state.setHoveredRegionKey);

  return (
    <group>
      {model.regions.map((region) => (
        <Region
          depth={depth}
          hovered={hoveredRegionKey === region.key}
          key={region.key}
          model={model}
          region={region}
          setHoveredRegionKey={setHoveredRegionKey}
        />
      ))}
    </group>
  );
}

function Region({
  depth,
  region,
  model,
  hovered,
  setHoveredRegionKey,
}: {
  depth: number;
  hovered: boolean;
  region: MapRegion;
  model: MapModel;
  setHoveredRegionKey: (key: string | null) => void;
}) {
  const sideMaterialRef = useRef<ShaderMaterial>(null!);
  const texture = useTexture(scNormalMap);
  const edgeGeometry = useMemo(
    () => new ShapeGeometry(region.shapes),
    [region.shapes]
  );

  useFrame((_, delta) => {
    sideMaterialRef.current.uniforms.time.value += delta / 3;
  });

  return (
    <group scale={[1, 1, hovered ? 1.16 : 1]}>
      <ShapeBox
        bbox={model.bbox}
        args={[region.shapes, { depth, bevelEnabled: false }]}
        onPointerOut={() => {
          setHoveredRegionKey(null);
          document.body.style.cursor = "auto";
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHoveredRegionKey(region.key);
          document.body.style.cursor = "pointer";
        }}>
        <meshStandardMaterial
          attach="material-0"
          color={hovered ? "#1aa7ff" : "#1262c4"}
          emissive={hovered ? "#3ff7ff" : "#0b79f7"}
          emissiveIntensity={hovered ? 0.62 : 0.34}
          metalness={0.42}
          normalMap={texture}
          opacity={hovered ? 0.98 : 0.96}
          roughness={0.46}
          side={DoubleSide}
          transparent
        />
        <ShiftMaterial
          attach="material-1"
          baseBottomColor={hovered ? "#1f1b2d" : "#052f70"}
          baseTopColor={hovered ? "#ff8a3d" : "#49e5ff"}
          blending={AdditiveBlending}
          depth={depth}
          opacity={hovered ? 1 : 0.96}
          ref={sideMaterialRef}
          scanColor={hovered ? "#ffd8a8" : "#e7ffff"}
          transparent
        />
      </ShapeBox>
      {hovered && (
        <mesh position={[0, 0, depth + 0.1]} renderOrder={35}>
          <shapeGeometry args={[region.shapes]} />
          <meshBasicMaterial
            color="#ff7430"
            depthWrite={false}
            opacity={0.36}
            side={DoubleSide}
            transparent
          />
        </mesh>
      )}
      <lineSegments position={[0, 0, depth + 0.05]} raycast={() => null}>
        <edgesGeometry args={[edgeGeometry]} />
        <lineBasicMaterial
          color={hovered ? "#ff9b4a" : "#7cf6ff"}
          transparent
          opacity={hovered ? 1 : 0.72}
          depthTest={false}
        />
      </lineSegments>
    </group>
  );
}
