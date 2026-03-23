import { customType } from 'drizzle-orm/pg-core';
import * as wkx from 'wkx';

export const geoJsonPoint = customType<{
  data: { type: 'Point'; coordinates: [number, number] };
  driverData: string;
}>({
  dataType() {
    return 'geometry(Point, 4326)';
  },
  toDriver(value) {
    return `SRID=4326;POINT(${value.coordinates[0]} ${value.coordinates[1]})`;
  },
  fromDriver(value) {
    const buffer = Buffer.from(value, 'hex');

    const geometry: wkx.Geometry = wkx.Geometry.parse(buffer);

    return geometry.toGeoJSON() as {
      type: 'Point';
      coordinates: [number, number];
    };
  },
});
