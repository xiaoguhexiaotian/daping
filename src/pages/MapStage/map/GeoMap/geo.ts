import { Box2, Path, Shape, Vector2, Vector3 } from "three";
import type { GeoProjection } from "d3-geo";
import type { GeoJSONFeatureCollection } from "@/types/map";
import type { Coord } from "../../stores";

type RawGeometry = {
  type: "Polygon" | "MultiPolygon";
  coordinates: number[][][] | number[][][][];
};

type RawFeature = GeoJSONFeatureCollection["features"][number] & {
  geometry: RawGeometry;
  properties: GeoJSONFeatureCollection["features"][number]["properties"] & {
    name?: string;
    adcode?: number | string;
    center?: Coord;
    centroid?: Coord;
  };
};

export interface MapRegion {
  key: string;
  name: string;
  center: Vector3;
  shapes: Shape[];
}

export interface MapModel {
  regions: MapRegion[];
  bbox: Box2;
  width: number;
  height: number;
  center: Vector2;
}

export type ProjectCoord = (coord: Coord) => [number, number];

export function buildMapModel(
  geoData: GeoJSONFeatureCollection,
  projection: GeoProjection
): MapModel {
  const bbox = new Box2();

  const project: ProjectCoord = ([lng, lat]) => {
    const [x = 0, y = 0] = projection([lng, lat]) ?? [];
    const projected: [number, number] = [x, -y];
    bbox.expandByPoint(new Vector2(projected[0], projected[1]));
    return projected;
  };

  const regions = (geoData.features as RawFeature[]).map((feature, index) => {
    const shapes: Shape[] = [];
    const polygons =
      feature.geometry.type === "Polygon"
        ? [feature.geometry.coordinates as number[][][]]
        : (feature.geometry.coordinates as number[][][][]);

    polygons.forEach((rings) => {
      const exterior = rings[0];
      if (!exterior || exterior.length < 3) return;
      const shape = createPath(exterior, project, true);
      rings.slice(1).forEach((hole) => {
        if (hole.length >= 3) {
          shape.holes.push(createPath(hole, project, false));
        }
      });
      shapes.push(shape);
    });

    const centerCoord = feature.properties.centroid ?? feature.properties.center;
    const [x, y] = centerCoord ? project(centerCoord) : [0, 0];
    const name = feature.properties.name ?? `区域${index + 1}`;
    const key = String(feature.properties.adcode ?? `${name}-${index}`);

    return {
      key,
      name,
      center: new Vector3(x, y, 0),
      shapes,
    };
  });

  const size = new Vector2();
  const center = new Vector2();
  bbox.getSize(size);
  bbox.getCenter(center);

  return {
    regions,
    bbox,
    width: size.x,
    height: size.y,
    center,
  };
}

export function createProjector(
  projection: GeoProjection,
  bbox?: Box2
): ProjectCoord {
  return ([lng, lat]) => {
    const [x = 0, y = 0] = projection([lng, lat]) ?? [];
    const projected: [number, number] = [x, -y];
    bbox?.expandByPoint(new Vector2(projected[0], projected[1]));
    return projected;
  };
}

function createPath(
  ring: number[][],
  project: ProjectCoord,
  closedShape: true
): Shape;
function createPath(
  ring: number[][],
  project: ProjectCoord,
  closedShape: false
): Path;
function createPath(
  ring: number[][],
  project: ProjectCoord,
  closedShape: boolean
) {
  const path = closedShape ? new Shape() : new Path();
  ring.forEach((coord, index) => {
    const [x, y] = project(coord as Coord);
    if (index === 0) {
      path.moveTo(x, y);
    } else {
      path.lineTo(x, y);
    }
  });
  path.closePath();
  return path;
}
