export class MapConfig {
    static DEFAULT_CENTER_COORDINATES = [-38.74551518488264, -72.60383605957033];
    static DEFAULT_MAP_ZOOM = 13;
    static MAIN_MAP_ZOOM = 12;
    static TILE_LAYER_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    static TILE_LAYER_ATTRIBUTION = '';
    static CUSTOM_ICON_URL = '../assets/marker-icon.png';
    static CUSTOM_ICON_SIZE = [23, 32];
    static CUSTOM_ICON_ANCHOR = [16, 32];
    static CUSTOM_POPUP_ANCHOR = [0, -32];
    static MAIN_CUSTOM_ICON_SIZE = [22, 32];
    static EARTH_RADIUS_METERS = 6371e3;
}
