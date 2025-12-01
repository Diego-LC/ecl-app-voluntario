import L from 'leaflet';
import { MapConfig } from '../config/MapConfig.js';
import markerIconUrl from '../assets/marker-icon.png';
import logger from '../utils/logger.js';

export class MapService {
  createMap(elementId, coordinates, zoom) {
    const mapElement = document.getElementById(elementId);
    if (mapElement) {
      return L.map(elementId).setView(coordinates, zoom);
    }
    logger.error(`Map element not found for ID ${elementId}`);
    return null;
  }

  addTileLayer(mapInstance) {
    L.tileLayer(MapConfig.TILE_LAYER_URL, { attribution: MapConfig.TILE_LAYER_ATTRIBUTION }).addTo(mapInstance);
  }

  createCustomIcon(iconSize) {
    return L.icon({
      iconUrl: markerIconUrl,
      iconSize: iconSize,
      iconAnchor: MapConfig.CUSTOM_ICON_ANCHOR,
      popupAnchor: MapConfig.CUSTOM_POPUP_ANCHOR
    });
  }

  addMarkerToMap(mapInstance, coordinates, icon, popupText) {
    L.marker(coordinates, { icon: icon }).addTo(mapInstance).bindPopup(popupText).openPopup();
  }
}
