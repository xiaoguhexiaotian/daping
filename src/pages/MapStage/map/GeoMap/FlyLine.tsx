import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import {
  AdditiveBlending,
  QuadraticBezierCurve3,
  RepeatWrapping,
  Vector3,
} from "three";
import flyLineTexture from "@/assets/fly_line.png";
import type { FlyLineItem } from "../../stores";
import type { ProjectCoord } from "./geo";

interface FlyLineProps {
  data: FlyLineItem[];
  depth: number;
  project: ProjectCoord;
}

export default function FlyLine({ data, depth, project }: FlyLineProps) {
  const texture = useTexture(flyLineTexture, (loadedTexture) => {
    loadedTexture.wrapS = loadedTexture.wrapT = RepeatWrapping;
    loadedTexture.repeat.set(0.5, 2);
  });

  const curves = useMemo(
    () =>
      data.map(({ from, to }) => {
        const [fx, fy] = project(from);
        const [tx, ty] = project(to);
        const fromPoint = new Vector3(fx, fy, depth + 0.7);
        const toPoint = new Vector3(tx, ty, depth + 0.7);
        const distance = fromPoint.distanceTo(toPoint);
        const middle = new Vector3()
          .addVectors(fromPoint, toPoint)
          .multiplyScalar(0.5)
          .setZ(depth + Math.min(16, Math.max(6, distance * 0.22)));
        return new QuadraticBezierCurve3(fromPoint, middle, toPoint);
      }),
    [data, depth, project]
  );

  useFrame((_, delta) => {
    texture.offset.x -= delta / 4;
  });

  return (
    <group renderOrder={20}>
      {curves.map((curve, index) => (
        <group key={index}>
          <mesh>
            <tubeGeometry args={[curve, 64, 0.28, 8, false]} />
            <meshBasicMaterial
              blending={AdditiveBlending}
              color="#bff8ff"
              depthTest={false}
              fog={false}
              map={texture}
              opacity={0.96}
              transparent
            />
          </mesh>
          <mesh>
            <tubeGeometry args={[curve, 64, 0.07, 8, false]} />
            <meshBasicMaterial
              blending={AdditiveBlending}
              color="#ffffff"
              depthTest={false}
              fog={false}
              opacity={0.6}
              transparent
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
