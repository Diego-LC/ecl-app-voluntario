import L from 'leaflet';
import { TILE_LAYER_URL, CUSTOM_ICON_URL, CUSTOM_ICON_ANCHOR, CUSTOM_POPUP_ANCHOR } from '../constants/config.js';

export class MapService {
  createMap(elementId, coordinates, zoom) {
    const mapElement = document.getElementById(elementId);
    if (mapElement) {
      return L.map(mapElement).setView(coordinates, zoom);
    }
    console.error(`Map element not found for ID ${elementId}`);
    return null;
  }

  addTileLayer(mapInstance) {
    L.tileLayer(TILE_LAYER_URL, { attribution: '' }).addTo(mapInstance);
  }

  createCustomIcon(iconSize) {
    return L.icon({
      iconUrl: CUSTOM_ICON_URL,
      iconSize: iconSize,
      iconAnchor: CUSTOM_ICON_ANCHOR,
      popupAnchor: CUSTOM_POPUP_ANCHOR
    });
  }

  addMarkerToMap(mapInstance, coordinates, icon, popupText) {
    L.marker(coordinates, { icon: icon }).addTo(mapInstance).bindPopup(popupText);
  }
}
