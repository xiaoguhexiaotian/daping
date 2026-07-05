import { useEffect, useMemo, useRef, useState } from "react";
import { Html, useTexture } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import styled from "styled-components";
import {
  AdditiveBlending,
  BackSide,
  DoubleSide,
  FrontSide,
  type Group,
  type Mesh,
  type Points,
} from "three";
import worldCountries from "@/assets/world_countries_110m.json";
import { getGlobeCountryMetric } from "../../data/globe.mock";
import {
  createCountryBorderGeometry,
  createCountrySurfaceGeometry,
  findCountryAtCoord,
  getCountryFeaturesByKey,
  getCountryCenter,
  getCountryDisplayName,
  getCountryKey,
  lonLatToVector3,
  vector3ToLonLat,
  type WorldCountryCollection,
  type WorldCountryFeature,
} from "./globeGeo";

const EARTH_RADIUS = 5.2;
const BORDER_RADIUS = EARTH_RADIUS + 0.05;
const HOVER_RADIUS = EARTH_RADIUS + 0.09;
const PICK_RADIUS = EARTH_RADIUS + 0.18;
const LABEL_RADIUS = EARTH_RADIUS + 1.12;
const texturePath = `${import.meta.env.BASE_URL}textures/earth_daymap.jpg`;

const InfoTag = styled.div`
  pointer-events: none;
  min-width: 122px;
  color: #edfbff;
  font-family:
    "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "pmzd", sans-serif;
  letter-spacing: 0;
  background: linear-gradient(
    120deg,
    rgba(1, 13, 34, 0.78),
    rgba(2, 76, 112, 0.46)
  );
  border: 1px solid rgba(117, 237, 255, 0.44);
  border-radius: 2px;
  box-shadow:
    inset 0 0 16px rgba(66, 222, 255, 0.14),
    0 0 18px rgba(0, 213, 255, 0.28),
    0 8px 22px rgba(0, 4, 18, 0.58);
  padding: 8px 11px;
  transform: translateY(14px);
  white-space: nowrap;

  &::after {
    content: "";
    position: absolute;
    left: 50%;
    bottom: -9px;
    width: 1px;
    height: 9px;
    transform: translateX(-50%);
    background: linear-gradient(
      180deg,
      rgba(119, 239, 255, 0.88),
      rgba(119, 239, 255, 0)
    );
  }
`;

const InfoName = styled.div`
  font-size: 15px;
  font-weight: 700;
  line-height: 1;
  text-shadow:
    0 1px 2px rgba(0, 6, 18, 0.96),
    0 0 8px rgba(76, 229, 255, 0.7);
`;

const InfoMetric = styled.div`
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-top: 7px;
  color: rgba(185, 246, 255, 0.82);
  font-size: 12px;
  line-height: 1;

  strong {
    color: #ffd9a1;
    font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
    font-size: 19px;
    font-weight: 800;
    text-shadow: 0 0 10px rgba(255, 144, 52, 0.7);
  }
`;

export default function Earth() {
  const globeRef = useRef<Group>(null!);
  const haloRef = useRef<Mesh>(null!);
  const scanRef = useRef<Mesh>(null!);
  const orbitRef = useRef<Points>(null!);
  const earthTexture = useTexture(texturePath);
  const countries = useMemo(
    () =>
      (worldCountries as WorldCountryCollection).features.filter(
        (feature) =>
          feature.properties.name &&
          (feature.geometry.type === "Polygon" ||
            feature.geometry.type === "MultiPolygon")
      ),
    []
  );
  const borderGeometry = useMemo(
    () => createCountryBorderGeometry(countries, BORDER_RADIUS),
    [countries]
  );
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const hoveredCountries = useMemo(
    () => (hoveredKey ? getCountryFeaturesByKey(countries, hoveredKey) : []),
    [countries, hoveredKey]
  );
  const hoveredCountry = hoveredCountries[0] ?? null;
  const hoveredBorderGeometry = useMemo(
    () =>
      hoveredCountries.length
        ? createCountryBorderGeometry(hoveredCountries, HOVER_RADIUS + 0.03)
        : null,
    [hoveredCountries]
  );
  const hoveredSurfaceGeometry = useMemo(
    () =>
      hoveredCountries.length
        ? createCountrySurfaceGeometry(hoveredCountries, HOVER_RADIUS)
        : null,
    [hoveredCountries]
  );
  const hoveredLabel = useMemo(
    () => (hoveredCountry ? createHoveredLabel(hoveredCountry) : null),
    [hoveredCountry]
  );

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  useFrame((_, delta) => {
    if (!hoveredCountry) {
      globeRef.current.rotation.y += delta * 0.1;
    }

    haloRef.current.rotation.y -= delta * 0.045;
    scanRef.current.rotation.z += delta * 0.18;
    orbitRef.current.rotation.z += delta * 0.08;
  });

  const setHoveredCountry = (country: WorldCountryFeature | null) => {
    const nextKey = country ? getCountryKey(country) : null;
    document.body.style.cursor = country ? "pointer" : "auto";
    setHoveredKey((currentKey) => (currentKey === nextKey ? currentKey : nextKey));
  };

  const handlePointerMove = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();

    const localPoint = event.object.worldToLocal(event.point.clone());
    const coord = vector3ToLonLat(localPoint);
    const country = findCountryAtCoord(countries, coord) ?? null;
    setHoveredCountry(country);
  };

  const clearHover = () => setHoveredCountry(null);

  return (
    <group>
      <group ref={globeRef}>
        <mesh>
          <sphereGeometry args={[EARTH_RADIUS, 128, 128]} />
          <meshStandardMaterial
            color="#7beeff"
            emissive="#05306a"
            emissiveIntensity={0.34}
            map={earthTexture}
            metalness={0.24}
            roughness={0.68}
          />
        </mesh>

        <mesh scale={1.003}>
          <sphereGeometry args={[EARTH_RADIUS, 96, 96]} />
          <meshBasicMaterial
            blending={AdditiveBlending}
            color="#1fbfff"
            opacity={0.08}
            side={FrontSide}
            transparent
          />
        </mesh>

        <lineSegments geometry={borderGeometry} renderOrder={8}>
          <lineBasicMaterial
            color="#74f4ff"
            opacity={0.48}
            transparent
          />
        </lineSegments>

        {hoveredSurfaceGeometry && (
          <mesh geometry={hoveredSurfaceGeometry} renderOrder={12}>
            <meshBasicMaterial
              blending={AdditiveBlending}
              color="#ff9b3d"
              depthWrite={false}
              opacity={0.32}
              side={DoubleSide}
              transparent
            />
          </mesh>
        )}

        {hoveredBorderGeometry && (
          <lineSegments geometry={hoveredBorderGeometry} renderOrder={14}>
            <lineBasicMaterial
              color="#ffd38b"
              depthWrite={false}
              opacity={0.96}
              transparent
            />
          </lineSegments>
        )}

        {hoveredLabel && (
          <Html
            center
            position={hoveredLabel.position.toArray()}
            style={{ pointerEvents: "none" }}
            zIndexRange={[8, 0]}>
            <InfoTag>
              <InfoName>{hoveredLabel.name}</InfoName>
              <InfoMetric>
                活跃节点
                <strong>{hoveredLabel.metric.activeNodes}</strong>
              </InfoMetric>
            </InfoTag>
          </Html>
        )}

        <mesh
          onPointerMove={handlePointerMove}
          onPointerOut={clearHover}
          renderOrder={20}>
          <sphereGeometry args={[PICK_RADIUS, 96, 96]} />
          <meshBasicMaterial
            color="#ffffff"
            depthWrite={false}
            opacity={0}
            transparent
          />
        </mesh>
      </group>

      <mesh ref={haloRef} scale={1.1}>
        <sphereGeometry args={[EARTH_RADIUS, 96, 96]} />
        <meshBasicMaterial
          blending={AdditiveBlending}
          color="#4bdcff"
          opacity={0.18}
          side={BackSide}
          transparent
        />
      </mesh>

      <mesh ref={scanRef} rotation-x={Math.PI / 2}>
        <torusGeometry args={[EARTH_RADIUS * 1.12, 0.015, 8, 220]} />
        <meshBasicMaterial
          blending={AdditiveBlending}
          color="#5bf1ff"
          opacity={0.5}
          side={DoubleSide}
          transparent
        />
      </mesh>

      <points ref={orbitRef} rotation-x={Math.PI / 2}>
        <torusGeometry args={[EARTH_RADIUS * 1.24, 0.012, 8, 220]} />
        <pointsMaterial
          blending={AdditiveBlending}
          color="#8af4ff"
          opacity={0.68}
          size={0.038}
          transparent
        />
      </points>

      <mesh rotation-x={Math.PI / 2.65} rotation-y={-Math.PI / 8}>
        <torusGeometry args={[EARTH_RADIUS * 1.38, 0.01, 6, 220]} />
        <meshBasicMaterial
          blending={AdditiveBlending}
          color="#1f75b8"
          opacity={0.26}
          side={DoubleSide}
          transparent
        />
      </mesh>
    </group>
  );
}

function createHoveredLabel(country: WorldCountryFeature) {
  const name = getCountryDisplayName(country);
  const key = getCountryKey(country);
  const metric = getGlobeCountryMetric(key, name);
  const position = lonLatToVector3(getCountryCenter(country), LABEL_RADIUS);
  position.y = Math.min(position.y, 2.25);

  return { metric, name, position };
}
