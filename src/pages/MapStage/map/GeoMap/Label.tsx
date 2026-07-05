import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import styled from "styled-components";
import { useMapStore } from "../../stores";
import type { MapModel, MapRegion } from "./geo";

const Tag = styled.div`
  pointer-events: none;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  color: rgba(223, 250, 255, 0.95);
  font-family:
    "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "pmzd", sans-serif;
  font-size: var(--map-label-font-size);
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0;
  -webkit-text-stroke: var(--map-label-stroke) rgba(0, 10, 26, 0.92);
  text-shadow:
    0 1px 2px rgba(0, 7, 18, 1),
    0 0 6px rgba(70, 218, 255, 0.6);
  background: rgba(1, 12, 29, 0.12);
  border: 1px solid transparent;
  border-radius: 2px;
  box-shadow: none;
  padding: var(--map-label-padding);
  opacity: 0.88;
  transform: translateY(-5px);
  transition:
    opacity 180ms ease,
    color 180ms ease,
    background 180ms ease,
    border-color 180ms ease,
    box-shadow 180ms ease;

  &::after {
    content: "";
    position: absolute;
    left: 50%;
    bottom: -5px;
    width: 12px;
    height: 1px;
    transform: translateX(-50%);
    background: linear-gradient(
      90deg,
      transparent,
      rgba(117, 237, 255, 0.5),
      transparent
    );
    opacity: 0.42;
  }

  &[data-visible="false"] {
    opacity: 0;
  }

  &[data-hovered="true"] {
    color: #fff6eb;
    -webkit-text-stroke-color: rgba(52, 17, 0, 0.82);
    background: linear-gradient(
      90deg,
      rgba(71, 27, 5, 0.78),
      rgba(245, 111, 35, 0.42)
    );
    border-color: rgba(255, 172, 95, 0.76);
    box-shadow:
      inset 0 0 12px rgba(255, 137, 58, 0.2),
      0 0 14px rgba(255, 117, 38, 0.55),
      0 4px 12px rgba(0, 5, 18, 0.52);
    opacity: 1;
    text-shadow:
      0 1px 2px rgba(42, 12, 0, 0.96),
      0 0 8px rgba(255, 178, 91, 0.76);

    &::after {
      background: linear-gradient(
        90deg,
        transparent,
        rgba(255, 178, 91, 0.9),
        transparent
      );
      opacity: 0.9;
    }
  }

  @media (max-width: 720px) {
    font-size: var(--map-label-mobile-font-size);
    padding: var(--map-label-mobile-padding);
  }
`;

interface LabelProps {
  depth: number;
  model: MapModel;
  mapType: "china" | "shandong";
}

const LABEL_STYLE = {
  china: {
    anchorNames: [
      "新疆维吾尔自治区",
      "西藏自治区",
      "青海省",
      "内蒙古自治区",
      "黑龙江省",
      "四川省",
      "云南省",
      "广东省",
      "山东省",
    ],
    collisionPadding: 9,
    disableCollision: false,
    fontSize: "14px",
    mobileFontSize: "12px",
    mobilePadding: "2px 3px",
    padding: "2px 4px",
    stroke: "0.4px",
  },
  shandong: {
    anchorNames: [],
    collisionPadding: 0,
    disableCollision: true,
    fontSize: "14px",
    mobileFontSize: "12px",
    mobilePadding: "2px 3px",
    padding: "2px 4px",
    stroke: "0.4px",
  },
} satisfies Record<
  LabelProps["mapType"],
  {
    anchorNames: string[];
    collisionPadding: number;
    disableCollision: boolean;
    fontSize: string;
    mobileFontSize: string;
    mobilePadding: string;
    padding: string;
    stroke: string;
  }
>;

export default function Label({ depth, mapType, model }: LabelProps) {
  const hoveredRegionKey = useMapStore((state) => state.hoveredRegionKey);
  const labelRefs = useRef(new Map<string, HTMLDivElement>());
  const measureFrame = useRef(0);
  const [visibleKeys, setVisibleKeys] = useState(
    () => new Set(model.regions.map((region) => region.key))
  );
  const priorities = useMemo(
    () => createLabelPriorities(model, mapType),
    [mapType, model]
  );
  const anchorNames = useMemo(
    () => new Set(LABEL_STYLE[mapType].anchorNames),
    [mapType]
  );
  const visibleKeysRef = useRef(visibleKeys);
  const style = {
    "--map-label-font-size": LABEL_STYLE[mapType].fontSize,
    "--map-label-mobile-font-size": LABEL_STYLE[mapType].mobileFontSize,
    "--map-label-mobile-padding": LABEL_STYLE[mapType].mobilePadding,
    "--map-label-padding": LABEL_STYLE[mapType].padding,
    "--map-label-stroke": LABEL_STYLE[mapType].stroke,
  } as CSSProperties;

  useEffect(() => {
    setVisibleKeys(new Set(model.regions.map((region) => region.key)));
  }, [model]);

  useEffect(() => {
    visibleKeysRef.current = visibleKeys;
  }, [visibleKeys]);

  useFrame(() => {
    measureFrame.current = (measureFrame.current + 1) % 8;
    if (measureFrame.current === 0) {
      updateVisibleLabels({
        hoveredRegionKey,
        labelRefs: labelRefs.current,
        mapType,
        model,
        priorities,
        setVisibleKeys,
        visibleKeys: visibleKeysRef.current,
      });
    }
  });

  return (
    <group renderOrder={30}>
      {model.regions.map((region) => {
        const isHovered = hoveredRegionKey === region.key;
        const isPinned =
          LABEL_STYLE[mapType].disableCollision || anchorNames.has(region.name);
        const isVisible = isPinned || isHovered || visibleKeys.has(region.key);

        return (
          <Html
            center
            key={region.key}
            position={[region.center.x, region.center.y, depth + 1.2]}
            style={{ pointerEvents: "none" }}
            zIndexRange={[120, 0]}>
            <Tag
              data-hovered={isHovered ? "true" : "false"}
              data-visible={isVisible ? "true" : "false"}
              ref={(node) => {
                if (node) {
                  labelRefs.current.set(region.key, node);
                } else {
                  labelRefs.current.delete(region.key);
                }
              }}
              style={style}>
              {region.name}
            </Tag>
          </Html>
        );
      })}
    </group>
  );
}

interface Rect {
  bottom: number;
  left: number;
  right: number;
  top: number;
}

function updateVisibleLabels({
  hoveredRegionKey,
  labelRefs,
  mapType,
  model,
  priorities,
  setVisibleKeys,
  visibleKeys,
}: {
  hoveredRegionKey: string | null;
  labelRefs: Map<string, HTMLDivElement>;
  mapType: LabelProps["mapType"];
  model: MapModel;
  priorities: Map<string, number>;
  setVisibleKeys: React.Dispatch<React.SetStateAction<Set<string>>>;
  visibleKeys: Set<string>;
}) {
  if (LABEL_STYLE[mapType].disableCollision) {
    const allKeys = new Set(model.regions.map((region) => region.key));
    if (!areSetsEqual(visibleKeys, allKeys)) {
      setVisibleKeys(allKeys);
    }

    return;
  }

  const occupied: Rect[] = [];
  const nextVisible = new Set<string>();
  const anchorNames = new Set(LABEL_STYLE[mapType].anchorNames);
  const padding = LABEL_STYLE[mapType].collisionPadding;
  const orderedRegions = [...model.regions].sort((left, right) => {
    if (left.key === hoveredRegionKey) return -1;
    if (right.key === hoveredRegionKey) return 1;
    if (anchorNames.has(left.name) && !anchorNames.has(right.name)) return -1;
    if (!anchorNames.has(left.name) && anchorNames.has(right.name)) return 1;
    return (priorities.get(right.key) ?? 0) - (priorities.get(left.key) ?? 0);
  });

  orderedRegions.forEach((region) => {
    const element = labelRefs.get(region.key);
    if (!element) return;

    const rect = element.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;

    const nextRect = expandRect(rect, padding);
    const isAnchored = anchorNames.has(region.name);
    const isHovered = region.key === hoveredRegionKey;
    const isOffscreen =
      nextRect.right < 0 ||
      nextRect.bottom < 0 ||
      nextRect.left > window.innerWidth ||
      nextRect.top > window.innerHeight;

    if (isOffscreen) return;

    if (
      !isHovered &&
      !isAnchored &&
      occupied.some((current) => intersects(current, nextRect))
    ) {
      return;
    }

    nextVisible.add(region.key);
    occupied.push(nextRect);
  });

  if (!areSetsEqual(visibleKeys, nextVisible)) {
    setVisibleKeys(nextVisible);
  }
}

function createLabelPriorities(
  model: MapModel,
  mapType: LabelProps["mapType"]
) {
  const preferredNames =
    mapType === "china"
      ? [
          "新疆维吾尔自治区",
          "内蒙古自治区",
          "西藏自治区",
          "黑龙江省",
          "青海省",
          "四川省",
          "云南省",
          "甘肃省",
          "广东省",
          "山东省",
          "河南省",
          "江苏省",
          "河北省",
          "辽宁省",
          "陕西省",
          "湖北省",
        ]
      : [
          "济南市",
          "青岛市",
          "烟台市",
          "潍坊市",
          "临沂市",
          "济宁市",
          "威海市",
          "淄博市",
          "东营市",
          "德州市",
          "泰安市",
          "日照市",
          "聊城市",
          "菏泽市",
          "滨州市",
          "枣庄市",
        ];
  const footprintUnit = model.width * model.height * 0.03;

  return new Map(
    model.regions.map((region) => {
      const preferredIndex = preferredNames.indexOf(region.name);
      const preferredBonus =
        preferredIndex >= 0
          ? (preferredNames.length - preferredIndex) * footprintUnit
          : 0;

      return [region.key, getRegionFootprint(region) + preferredBonus];
    })
  );
}

function getRegionFootprint(region: MapRegion) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  region.shapes.forEach((shape) => {
    shape.getPoints(12).forEach((point) => {
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    });
  });

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) return 0;

  return (maxX - minX) * (maxY - minY);
}

function expandRect(rect: DOMRect, padding: number): Rect {
  return {
    bottom: rect.bottom + padding,
    left: rect.left - padding,
    right: rect.right + padding,
    top: rect.top - padding,
  };
}

function intersects(left: Rect, right: Rect) {
  return !(
    left.right < right.left ||
    left.left > right.right ||
    left.bottom < right.top ||
    left.top > right.bottom
  );
}

function areSetsEqual(left: Set<string>, right: Set<string>) {
  if (left.size !== right.size) return false;

  for (const key of left) {
    if (!right.has(key)) return false;
  }

  return true;
}
