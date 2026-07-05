import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, DoubleSide, type Group } from "three";

interface BeamFieldProps {
  range: number;
}

export default function BeamField({ range }: BeamFieldProps) {
  const groupRef = useRef<Group>(null!);
  const beams = useMemo(
    () =>
      Array.from({ length: 16 }, (_, index) => ({
        key: index,
        scale: 2 + Math.random() * 4,
        speed: 1.4 + Math.random() * 1.8,
        x: (Math.random() - 0.5) * range,
        y: Math.random() * 6,
        z: (Math.random() - 0.5) * range,
      })),
    [range]
  );

  useFrame((_, delta) => {
    groupRef.current.children.forEach((beam) => {
      beam.position.y += (beam.userData.speed as number) * delta;
      if (beam.position.y > 22) {
        beam.position.x = (Math.random() - 0.5) * range;
        beam.position.y = -2;
        beam.position.z = (Math.random() - 0.5) * range;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {beams.map((beam) => (
        <mesh
          key={beam.key}
          position={[beam.x, beam.y, beam.z]}
          scale={[1, beam.scale, 1]}
          userData={{ speed: beam.speed }}>
          <cylinderGeometry args={[0.025, 0.025, 1, 6, 1, true]} />
          <meshBasicMaterial
            blending={AdditiveBlending}
            color="#78e9ff"
            opacity={0.26}
            side={DoubleSide}
            transparent
          />
        </mesh>
      ))}
    </group>
  );
}
