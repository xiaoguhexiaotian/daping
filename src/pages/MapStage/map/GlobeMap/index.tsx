import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import styled from "styled-components";
import Earth from "./Earth";
import StarField from "./StarField";

const CanvasWrapper = styled.div`
  position: absolute;
  inset: 0;
`;

export default function GlobeMap() {
  return (
    <CanvasWrapper>
      <Canvas
        camera={{ position: [0, 1.2, 16], fov: 45, near: 0.1, far: 300 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false }}>
        <color attach="background" args={["#020915"]} />
        <fog attach="fog" args={["#020915", 36, 92]} />
        <ambientLight color="#b7f4ff" intensity={0.58} />
        <directionalLight color="#ffffff" intensity={2.65} position={[8, 4, 8]} />
        <pointLight color="#16ddff" intensity={18} position={[-8, 4, 6]} />
        <pointLight color="#ff9f45" intensity={3.2} position={[8, -2, 5]} />
        <Suspense fallback={null}>
          <StarField />
          <Earth />
        </Suspense>
        <OrbitControls
          enableDamping
          enablePan={false}
          enableZoom={false}
          maxPolarAngle={Math.PI * 0.78}
          minPolarAngle={Math.PI * 0.22}
          rotateSpeed={0.35}
        />
      </Canvas>
    </CanvasWrapper>
  );
}
