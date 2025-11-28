<template>
    <div class="bg-gray-100 min-h-screen overflow-hidden" style="background-image: url('/fondo1.avif');">
        <Navbar />
        <div class="container mx-auto border rounded-lg w-full sm:w-5/6 px-4 sm:px-6 py-6 sm:py-8 bg-white mt-3">
            <h1 class="text-2xl sm:text-3xl font-bold mb-4">Puntos de Acopio</h1>

            <div class="flex justify-end mb-4">
                <button @click="setViewMode('list')" aria-label="list-view"
                    :class="viewMode === 'list' ? 'bg-blue-500 text-white px-4 py-2 ml-2 rounded' : 'bg-blue-300 text-white px-4 py-2 ml-2 rounded'">Lista</button>
                <button @click="setViewMode('map')" aria-label="map-view"
                    :class="viewMode === 'map' ? 'bg-blue-500 text-white px-4 py-2 ml-2 rounded' : 'bg-blue-300 text-white px-4 py-2 ml-2 rounded'">Mapa</button>
            </div>
            <div v-if="viewMode === 'list' && sortedMaps.length > 0"
                class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                <div v-for="(map, index) in sortedMaps" :key="index" class="rounded-lg overflow-hidden shadow-md relative">
                    <div :id="'map-' + index" class="w-full h-52 sm:h-64 rounded-lg relative z-10"
                        :class="editingIndex !== -1 ? 'pointer-events-none' : 'pointer-events-auto'"></div>
                    <router-link :to="{ name: 'detail-point', params: { id: map._id } }"
                        class="btn-primary mt-2 block text-center" v-if="editingIndex === -1">Ver
                        punto</router-link>
                    <p class="text-center mt-2">{{ map.name }}</p>
                </div>
            </div>
            <div v-if="viewMode === 'map'" class="w-full h-64 sm:h-96">
                <div id="main-map" class="w-full h-full"></div>
            </div>
        </div>
    </div>
</template>

<script>
import 'leaflet/dist/leaflet.css';
import Navbar from '../components/navbar/Navbar.vue';
import { PointsContext } from '../contexts/PointsContext';
import { SortByProximityStrategy } from '../strategies/SortByProximityStrategy';
import { MapConfig } from '../config/MapConfig.js';
import { inject } from 'vue';
import logger from '../utils/logger.js';

export default {
    components: {
        Navbar,
    },
    setup() {
        const apiService = inject('apiService');
        const mapService = inject('mapService');
        return { apiService, mapService };
    },
    data() {
        return {
            maps: [],
            sortedMaps: [],
            userLocation: null,
            editingIndex: -1,
            viewMode: 'list',
            mainMapInstance: null,
            mapInstances: [],
            pointsContext: new PointsContext(new SortByProximityStrategy()),
            mapsLoaded: false,
            locationAcquired: false,
        };
    },
    methods: {
        async fetchData() {
            try {
                this.maps = await this.apiService.get('/api/maps');
                this.mapsLoaded = true;
                this.tryInitialize();
            } catch (error) {
                logger.error('Error al obtener los puntos de acopio:', error);
            }
        },
        tryInitialize() {
            if (this.mapsLoaded && this.locationAcquired) {
                this.sortPoints();
            }
        },
        sortPoints() {
            this.sortedMaps = this.pointsContext.sortPoints(this.userLocation, this.maps);
            if (this.viewMode === 'list') {
                this.$nextTick(() => {
                    this.initMaps();
                });
            }
        },
        initMaps() {
            this.destroyMaps();
            for (const [index, map] of this.sortedMaps.entries()) {
                const mapInstance = this.mapService.createMap(`map-${index}`, map.coordinates, MapConfig.DEFAULT_MAP_ZOOM);
                if (mapInstance) {
                    this.mapService.addTileLayer(mapInstance);
                    const customIcon = this.mapService.createCustomIcon(MapConfig.CUSTOM_ICON_SIZE);
                    this.mapService.addMarkerToMap(mapInstance, map.coordinates, customIcon, map.name);
                    this.mapInstances.push(mapInstance);
                }
            }
        },
        initMainMap() {
            if (this.mainMapInstance) {
                this.mainMapInstance.remove();
            }
            this.mainMapInstance = this.mapService.createMap('main-map', MapConfig.DEFAULT_CENTER_COORDINATES, MapConfig.MAIN_MAP_ZOOM);
            if (this.mainMapInstance) {
                this.mapService.addTileLayer(this.mainMapInstance);
                const customIcon = this.mapService.createCustomIcon(MapConfig.MAIN_CUSTOM_ICON_SIZE);
                for (const map of this.maps) {
                    this.mapService.addMarkerToMap(this.mainMapInstance, map.coordinates, customIcon, map.name);
                }
            }
        },
        destroyMaps() {
            for (const instance of this.mapInstances) {
                if (instance) {
                    instance.remove();
                }
            }
            this.mapInstances = [];
        },
        setViewMode(mode) {
            this.viewMode = mode;
            this.$nextTick(() => {
                if (this.viewMode === 'list') {
                    this.initMaps();
                } else if (this.viewMode === 'map') {
                    this.initMainMap();
                }
            });
        },
        getUserLocation() {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(position => {
                    this.userLocation = { lat: position.coords.latitude, lng: position.coords.longitude };
                    this.locationAcquired = true;
                    this.tryInitialize();
                }, () => {
                    logger.error('Error al obtener la ubicación del usuario.');
                    this.locationAcquired = true; // Still resolve to not block the flow
                    this.tryInitialize();
                });
            } else {
                logger.error('Geolocalización no soportada.');
                this.locationAcquired = true; // Still resolve to not block the flow
                this.tryInitialize();
            }
        },
    },
    mounted() {
        this.getUserLocation();
        this.fetchData();
    },
};
</script>

<style scoped>
.pointer-events-none {
    pointer-events: none;
}

.pointer-events-auto {
    pointer-events: auto;
}

.bg-cover-fixed {
    position: fixed;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    z-index: -1;
}
</style>
