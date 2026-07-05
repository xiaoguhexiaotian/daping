import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Vector3 } from "three";
import { geoMercator } from "d3-geo";
import styled from "styled-components";
import chinaGeo from "@/assets/china_full.json";
import shandongGeo from "@/assets/shandong_full.json";
import type { GeoJSONFeatureCollection } from "@/types/map";
import { chinaMock } from "../../data/china.mock";
import { shandongMock } from "../../data/shandong.mock";
import { useMapStore } from "../../stores";
import Base from "./Base";
import BeamField from "./BeamField";
import FlyLine from "./FlyLine";
import Heatmap from "./Heatmap";
import Label from "./Label";
import PointLayer from "./PointLayer";
import ScatterLayer from "./ScatterLayer";
import TechBase from "./TechBase";
import { buildMapModel, createProjector } from "./geo";

const CanvasWrapper = styled.div`
  position: absolute;
  inset: 0;
`;

type MapType = "china" | "shandong";
type OrbitControlsHandle = ComponentRef<typeof OrbitControls>;

const DEFAULT_TARGET = new Vector3(0, 0, 0);

const MAP_CONFIG = {
  china: {
    baseSize: 132,
    camera: new Vector3(0, 74, 128),
    center: [104, 36] as [number, number],
    depth: 3.2,
    far: 1200,
    maxDistance: 210,
    minDistance: 55,
    scale: 82,
  },
  shandong: {
    baseSize: 96,
    camera: new Vector3(0, 56, 92),
    center: [118.5, 36.5] as [number, number],
    depth: 2.6,
    far: 800,
    maxDistance: 155,
    minDistance: 36,
    scale: 510,
  },
};

const GEO_DATA: Record<MapType, GeoJSONFeatureCollection> = {
  china: chinaGeo as GeoJSONFeatureCollection,
  shandong: shandongGeo as GeoJSONFeatureCollection,
};

const MOCK_DATA = {
  china: chinaMock,
  shandong: shandongMock,
};

export default function GeoMap({ mapType }: { mapType: MapType }) {
  const controlsRef = useRef<OrbitControlsHandle | null>(null);
  const isNarrow = useIsNarrowViewport();
  const layers = useMapStore((state) => state.layers);
  const zoomInCount = useMapStore((state) => state.zoomInCount);
  const zoomOutCount = useMapStore((state) => state.zoomOutCount);
  const topViewCount = useMapStore((state) => state.topViewCount);
  const resetCount = useMapStore((state) => state.resetCount);
  const config = MAP_CONFIG[mapType];
  const cameraPosition = useMemo(
    () => config.camera.clone().multiplyScalar(isNarrow ? 1.55 : 1),
    [config.camera, isNarrow]
  );
  const maxDistance = config.maxDistance * (isNarrow ? 1.7 : 1);
  const minDistance = config.minDistance * (isNarrow ? 1.2 : 1);
  const fov = isNarrow ? 62 : 45;

  const projection = useMemo(
    () =>
      geoMercator()
        .center(config.center)
        .scale(config.scale)
        .translate([0, 0]),
    [config.center, config.scale]
  );
  const model = useMemo(
    () => buildMapModel(GEO_DATA[mapType], projection),
    [mapType, projection]
  );
  const project = useMemo(() => createProjector(projection), [projection]);
  const mock = MOCK_DATA[mapType];

  useEffect(() => {
    zoomCamera(controlsRef.current, 0.84);
  }, [zoomInCount]);

  useEffect(() => {
    zoomCamera(controlsRef.current, 1.18);
  }, [zoomOutCount]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const distance = controls.object.position.distanceTo(controls.target);
    controls.object.position.set(
      controls.target.x,
      controls.target.y + distance,
      controls.target.z + 0.01
    );
    controls.update();
  }, [topViewCount]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.object.position.copy(cameraPosition);
    controls.target.copy(DEFAULT_TARGET);
    controls.update();
  }, [cameraPosition, resetCount]);

  return (
    <CanvasWrapper>
      <Canvas
        camera={{
          far: config.far,
          fov,
          near: 0.5,
          position: cameraPosition.toArray(),
        }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false }}
        shadows>
        <fog attach="fog" args={["#03102a", 96, 284]} />
        <color attach="background" args={["#03102a"]} />
        <ambientLight color="#c4f5ff" intensity={1.38} />
        <directionalLight
          color="#ffffff"
          intensity={4.25}
          position={[20, 80, 60]}
        />
        <pointLight color="#26e9ff" intensity={115} position={[0, 22, 0]} />

        <Suspense fallback={null}>
          <TechBase size={config.baseSize} />
          <BeamField range={config.baseSize * 0.85} />
          <group rotation={[-Math.PI / 2, 0, 0]}>
            <Base depth={config.depth} model={model} />
            {layers.heatmap && (
              <Heatmap
                data={mock.points}
                depth={config.depth}
                model={model}
                project={project}
              />
            )}
            {layers.flyline && (
              <FlyLine
                data={mock.flylines}
                depth={config.depth}
                project={project}
              />
            )}
            {layers.point && (
              <PointLayer
                data={mock.points}
                depth={config.depth}
                project={project}
              />
            )}
            {layers.scatter && (
              <ScatterLayer
                data={mock.scatter}
                depth={config.depth}
                project={project}
              />
            )}
            {layers.label && (
              <Label depth={config.depth} mapType={mapType} model={model} />
            )}
          </group>
        </Suspense>

        <OrbitControls
          enableDamping
          enablePan
          enableRotate
          enableZoom
          maxDistance={maxDistance}
          maxPolarAngle={Math.PI / 2.05}
          minDistance={minDistance}
          ref={controlsRef}
          rotateSpeed={0.42}
          target={DEFAULT_TARGET.toArray()}
          zoomSpeed={0.45}
        />
      </Canvas>
    </CanvasWrapper>
  );
}

function zoomCamera(controls: OrbitControlsHandle | null, factor: number) {
  if (!controls) return;
  const offset = controls.object.position
    .clone()
    .sub(controls.target)
    .multiplyScalar(factor);
  controls.object.position.copy(controls.target).add(offset);
  controls.update();
}

function useIsNarrowViewport() {
  const [isNarrow, setIsNarrow] = useState(() => window.innerWidth < 720);

  useEffect(() => {
    const update = () => setIsNarrow(window.innerWidth < 720);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return isNarrow;
}
