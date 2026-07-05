import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { AdditiveBlending, RepeatWrapping, type Mesh } from "three";
import gridTexture from "@/assets/grid.png";
import ringTexture from "@/assets/quan1.png";

interface TechBaseProps {
  size: number;
}

export default function TechBase({ size }: TechBaseProps) {
  const ringRef = useRef<Mesh>(null!);
  const grid = useTexture(gridTexture);
  const ring = useTexture(ringTexture);

  grid.wrapS = grid.wrapT = RepeatWrapping;
  grid.repeat.set(8, 8);

  useFrame((_, delta) => {
    ringRef.current.rotation.z += delta / 8;
  });

  return (
    <group position-y={-0.08} rotation-x={-Math.PI / 2}>
      <mesh>
        <planeGeometry args={[size, size]} />
        <meshBasicMaterial
          blending={AdditiveBlending}
          color="#15a7ff"
          map={grid}
          opacity={0.2}
          transparent
        />
      </mesh>
      <mesh ref={ringRef} position-z={0.02}>
        <planeGeometry args={[size * 0.82, size * 0.82]} />
        <meshBasicMaterial
          blending={AdditiveBlending}
          color="#72f4ff"
          depthWrite={false}
          map={ring}
          opacity={0.56}
          transparent
        />
      </mesh>
    </group>
  );
}
