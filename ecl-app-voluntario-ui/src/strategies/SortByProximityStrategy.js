import { SortStrategy } from './SortStrategy';
import { MapConfig } from '../config/MapConfig.js';
import logger from '../utils/logger.js';

export class SortByProximityStrategy extends SortStrategy {
  sortPoints(userLocation, points) {
    if (!userLocation) {
      console.warn('Ubicación del usuario no disponible. Retornando puntos sin ordenar por proximidad.');
      return points;
    }

    return points.sort((a, b) => {
      const coordinatesA = { lat: a.coordinates[0], lng: a.coordinates[1] };
      const coordinatesB = { lat: b.coordinates[0], lng: b.coordinates[1] };

      const distanceA = this.calculateDistance(userLocation, coordinatesA);
      const distanceB = this.calculateDistance(userLocation, coordinatesB);

      // console.log(`Distancia de ${a.name}: ${distanceA} metros`);
      // console.log(`Distancia de ${b.name}: ${distanceB} metros`);

      return distanceA - distanceB;
    });
  }

  calculateDistance(location1, location2) {
    const R = MapConfig.EARTH_RADIUS_METERS; // Radio de la Tierra en metros
    const lat1 = location1.lat * Math.PI / 180;
    const lat2 = location2.lat * Math.PI / 180;
    const deltaLat = (location2.lat - location1.lat) * Math.PI / 180;
    const deltaLng = (location2.lng - location1.lng) * Math.PI / 180;

    const a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) *
      Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distancia en metros
  }
}
