import { geoCentroid, geoContains, type GeoPermissibleObjects } from "d3-geo";
import {
  BufferGeometry,
  Float32BufferAttribute,
  Vector3,
} from "three";
import type { GeoJSONFeature, GeoJSONFeatureCollection } from "@/types/map";
import type { Coord } from "../../stores";

type CountryGeometry =
  | { type: "Polygon"; coordinates: Coord[][] }
  | { type: "MultiPolygon"; coordinates: Coord[][][] };

export interface WorldCountryProperties {
  adm0_a3?: string;
  admin?: string;
  continent?: string;
  iso_a3?: string;
  name?: string;
}

export type WorldCountryFeature = GeoJSONFeature<
  WorldCountryProperties,
  CountryGeometry
>;

export type WorldCountryCollection = GeoJSONFeatureCollection<
  WorldCountryProperties,
  CountryGeometry
>;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const TARGET_SURFACE_CELL_COUNT = 9000;
const MIN_SURFACE_STEP = 0.16;
const MAX_SURFACE_STEP = 1.2;

const countryKeyAliases: Record<string, string> = {
  TWN: "CHN",
};

const countryNameMap: Record<string, string> = {
  AFG: "阿富汗",
  AGO: "安哥拉",
  ALB: "阿尔巴尼亚",
  ARE: "阿联酋",
  ARG: "阿根廷",
  ARM: "亚美尼亚",
  ATA: "南极洲",
  ATF: "法属南部和南极领地",
  AUS: "澳大利亚",
  AUT: "奥地利",
  AZE: "阿塞拜疆",
  BDI: "布隆迪",
  BEL: "比利时",
  BEN: "贝宁",
  BFA: "布基纳法索",
  BGD: "孟加拉国",
  BGR: "保加利亚",
  BHS: "巴哈马",
  BIH: "波黑",
  BLR: "白俄罗斯",
  BLZ: "伯利兹",
  BOL: "玻利维亚",
  BRA: "巴西",
  BRN: "文莱",
  BTN: "不丹",
  BWA: "博茨瓦纳",
  CAF: "中非",
  CAN: "加拿大",
  CHE: "瑞士",
  CHL: "智利",
  CHN: "中国",
  CIV: "科特迪瓦",
  CMR: "喀麦隆",
  COD: "刚果（金）",
  COG: "刚果（布）",
  COL: "哥伦比亚",
  CRI: "哥斯达黎加",
  CUB: "古巴",
  CYN: "北塞浦路斯",
  CYP: "塞浦路斯",
  CZE: "捷克",
  DEU: "德国",
  DJI: "吉布提",
  DNK: "丹麦",
  DOM: "多米尼加",
  DZA: "阿尔及利亚",
  ECU: "厄瓜多尔",
  EGY: "埃及",
  ERI: "厄立特里亚",
  ESH: "西撒哈拉",
  ESP: "西班牙",
  EST: "爱沙尼亚",
  ETH: "埃塞俄比亚",
  FIN: "芬兰",
  FJI: "斐济",
  FLK: "福克兰群岛",
  FRA: "法国",
  GAB: "加蓬",
  GBR: "英国",
  GEO: "格鲁吉亚",
  GHA: "加纳",
  GIN: "几内亚",
  GMB: "冈比亚",
  GNB: "几内亚比绍",
  GNQ: "赤道几内亚",
  GRC: "希腊",
  GRL: "格陵兰",
  GTM: "危地马拉",
  GUY: "圭亚那",
  HND: "洪都拉斯",
  HRV: "克罗地亚",
  HTI: "海地",
  HUN: "匈牙利",
  IDN: "印度尼西亚",
  IND: "印度",
  IRL: "爱尔兰",
  IRN: "伊朗",
  IRQ: "伊拉克",
  ISL: "冰岛",
  ISR: "以色列",
  ITA: "意大利",
  JAM: "牙买加",
  JOR: "约旦",
  JPN: "日本",
  KAZ: "哈萨克斯坦",
  KEN: "肯尼亚",
  KGZ: "吉尔吉斯斯坦",
  KHM: "柬埔寨",
  KOR: "韩国",
  KOS: "科索沃",
  KWT: "科威特",
  LAO: "老挝",
  LBN: "黎巴嫩",
  LBR: "利比里亚",
  LBY: "利比亚",
  LKA: "斯里兰卡",
  LSO: "莱索托",
  LTU: "立陶宛",
  LUX: "卢森堡",
  LVA: "拉脱维亚",
  MAR: "摩洛哥",
  MDA: "摩尔多瓦",
  MDG: "马达加斯加",
  MEX: "墨西哥",
  MKD: "北马其顿",
  MLI: "马里",
  MMR: "缅甸",
  MNE: "黑山",
  MNG: "蒙古",
  MOZ: "莫桑比克",
  MRT: "毛里塔尼亚",
  MWI: "马拉维",
  MYS: "马来西亚",
  NAM: "纳米比亚",
  NCL: "新喀里多尼亚",
  NER: "尼日尔",
  NGA: "尼日利亚",
  NIC: "尼加拉瓜",
  NLD: "荷兰",
  NOR: "挪威",
  NPL: "尼泊尔",
  NZL: "新西兰",
  OMN: "阿曼",
  PAK: "巴基斯坦",
  PAN: "巴拿马",
  PER: "秘鲁",
  PHL: "菲律宾",
  PNG: "巴布亚新几内亚",
  POL: "波兰",
  PRI: "波多黎各",
  PRK: "朝鲜",
  PRT: "葡萄牙",
  PRY: "巴拉圭",
  PSE: "巴勒斯坦",
  QAT: "卡塔尔",
  ROU: "罗马尼亚",
  RUS: "俄罗斯",
  RWA: "卢旺达",
  SAU: "沙特阿拉伯",
  SDN: "苏丹",
  SEN: "塞内加尔",
  SLB: "所罗门群岛",
  SLE: "塞拉利昂",
  SLV: "萨尔瓦多",
  SOM: "索马里",
  SOL: "索马里兰",
  SRB: "塞尔维亚",
  SSD: "南苏丹",
  SUR: "苏里南",
  SVK: "斯洛伐克",
  SVN: "斯洛文尼亚",
  SWE: "瑞典",
  SWZ: "斯威士兰",
  SYR: "叙利亚",
  TCD: "乍得",
  TGO: "多哥",
  THA: "泰国",
  TJK: "塔吉克斯坦",
  TKM: "土库曼斯坦",
  TLS: "东帝汶",
  TTO: "特立尼达和多巴哥",
  TUN: "突尼斯",
  TUR: "土耳其",
  TWN: "中国",
  TZA: "坦桑尼亚",
  UGA: "乌干达",
  UKR: "乌克兰",
  URY: "乌拉圭",
  USA: "美国",
  UZB: "乌兹别克斯坦",
  VEN: "委内瑞拉",
  VNM: "越南",
  VUT: "瓦努阿图",
  YEM: "也门",
  ZAF: "南非",
  ZMB: "赞比亚",
  ZWE: "津巴布韦",
};

export function getCountryKey(feature: WorldCountryFeature) {
  return normalizeCountryKey(getRawCountryKey(feature));
}

export function getRawCountryKey(feature: WorldCountryFeature) {
  const { adm0_a3, iso_a3, name } = feature.properties;
  if (iso_a3 && iso_a3 !== "-99") return iso_a3;
  if (adm0_a3 && adm0_a3 !== "-99") return adm0_a3;
  return name ?? "UNKNOWN";
}

export function normalizeCountryKey(key: string) {
  return countryKeyAliases[key] ?? key;
}

export function getCountryDisplayName(feature: WorldCountryFeature) {
  const key = getCountryKey(feature);
  return (
    countryNameMap[key] ??
    feature.properties.admin ??
    feature.properties.name ??
    key
  );
}

export function getCountryFeaturesByKey(
  countries: WorldCountryFeature[],
  key: string
) {
  return countries.filter((feature) => getCountryKey(feature) === key);
}

export function getCountryCenter(feature: WorldCountryFeature): Coord {
  const [lng, lat] = geoCentroid(feature as GeoPermissibleObjects);
  return [normalizeLongitude(lng), lat];
}

export function findCountryAtCoord(
  countries: WorldCountryFeature[],
  coord: Coord
) {
  return countries.find((feature) =>
    geoContains(feature as GeoPermissibleObjects, coord)
  );
}

export function lonLatToVector3([lng, lat]: Coord, radius: number) {
  const phi = (90 - lat) * DEG_TO_RAD;
  const theta = (lng + 180) * DEG_TO_RAD;
  const sinPhi = Math.sin(phi);

  return new Vector3(
    -radius * sinPhi * Math.cos(theta),
    radius * Math.cos(phi),
    radius * sinPhi * Math.sin(theta)
  );
}

export function vector3ToLonLat(point: Vector3): Coord {
  const normalized = point.clone().normalize();
  const lat = Math.asin(clamp(normalized.y, -1, 1)) * RAD_TO_DEG;
  const theta = Math.atan2(normalized.z, -normalized.x) * RAD_TO_DEG;

  return [normalizeLongitude(theta - 180), lat];
}

export function createCountryBorderGeometry(
  countries: WorldCountryFeature[],
  radius: number
) {
  const positions: number[] = [];

  countries.forEach((country) => {
    getPolygons(country.geometry).forEach((polygon) => {
      polygon.forEach((ring) => {
        for (let index = 1; index < ring.length; index += 1) {
          pushSegment(positions, ring[index - 1], ring[index], radius);
        }
      });
    });
  });

  return createGeometryFromPositions(positions);
}

export function createCountrySurfaceGeometry(
  countryOrCountries: WorldCountryFeature | WorldCountryFeature[],
  radius: number
) {
  const positions: number[] = [];
  const indices: number[] = [];
  const countries = Array.isArray(countryOrCountries)
    ? countryOrCountries
    : [countryOrCountries];

  countries.forEach((country) => {
    getPolygons(country.geometry).forEach((polygon) => {
      const exterior = cleanRing(polygon[0]);
      if (exterior.length < 3) return;

      pushTessellatedSurface(positions, indices, exterior, radius);
    });
  });

  const geometry = createGeometryFromPositions(positions);
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

function pushTessellatedSurface(
  positions: number[],
  indices: number[],
  exterior: Coord[],
  radius: number
) {
  const [minLng, minLat, maxLng, maxLat] = getRingBounds(exterior);
  const lngSpan = Math.max(maxLng - minLng, MIN_SURFACE_STEP);
  const latSpan = Math.max(maxLat - minLat, MIN_SURFACE_STEP);
  const step = clamp(
    Math.sqrt((lngSpan * latSpan) / TARGET_SURFACE_CELL_COUNT),
    MIN_SURFACE_STEP,
    MAX_SURFACE_STEP
  );

  for (let lng = minLng; lng < maxLng; lng += step) {
    const nextLng = Math.min(lng + step, maxLng);

    for (let lat = minLat; lat < maxLat; lat += step) {
      const nextLat = Math.min(lat + step, maxLat);
      const center: Coord = [(lng + nextLng) / 2, (lat + nextLat) / 2];

      if (!isCoordInRing(center, exterior)) continue;

      pushSurfaceQuad(
        positions,
        indices,
        [
          [lng, lat],
          [nextLng, lat],
          [nextLng, nextLat],
          [lng, nextLat],
        ],
        radius
      );
    }
  }
}

function pushSurfaceQuad(
  positions: number[],
  indices: number[],
  corners: Coord[],
  radius: number
) {
  const vertexOffset = positions.length / 3;

  corners.forEach((corner) => {
    const vertex = lonLatToVector3(corner, radius);
    positions.push(vertex.x, vertex.y, vertex.z);
  });

  indices.push(
    vertexOffset,
    vertexOffset + 1,
    vertexOffset + 2,
    vertexOffset,
    vertexOffset + 2,
    vertexOffset + 3
  );
}

function getRingBounds(ring: Coord[]): [number, number, number, number] {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;

  ring.forEach(([lng, lat]) => {
    minLng = Math.min(minLng, lng);
    minLat = Math.min(minLat, lat);
    maxLng = Math.max(maxLng, lng);
    maxLat = Math.max(maxLat, lat);
  });

  return [minLng, minLat, maxLng, maxLat];
}

function isCoordInRing([lng, lat]: Coord, ring: Coord[]) {
  let inside = false;

  for (
    let index = 0, previous = ring.length - 1;
    index < ring.length;
    previous = index++
  ) {
    const [currentLng, currentLat] = ring[index];
    const [previousLng, previousLat] = ring[previous];
    const intersects =
      (currentLat > lat) !== (previousLat > lat) &&
      lng <
        ((previousLng - currentLng) * (lat - currentLat)) /
          (previousLat - currentLat) +
          currentLng;

    if (intersects) inside = !inside;
  }

  return inside;
}

function getPolygons(geometry: CountryGeometry) {
  return geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
}

function cleanRing(ring?: Coord[]) {
  if (!ring) return [];

  const cleaned = [...ring];
  const first = cleaned[0];
  const last = cleaned[cleaned.length - 1];

  if (first && last && first[0] === last[0] && first[1] === last[1]) {
    cleaned.pop();
  }

  return cleaned;
}

function pushSegment(
  positions: number[],
  from: Coord,
  to: Coord,
  radius: number
) {
  const start = lonLatToVector3(from, radius);
  const end = lonLatToVector3(to, radius);

  positions.push(start.x, start.y, start.z, end.x, end.y, end.z);
}

function createGeometryFromPositions(positions: number[]) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));

  return geometry;
}

function normalizeLongitude(lng: number) {
  let normalized = lng;
  while (normalized > 180) normalized -= 360;
  while (normalized < -180) normalized += 360;
  return normalized;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
