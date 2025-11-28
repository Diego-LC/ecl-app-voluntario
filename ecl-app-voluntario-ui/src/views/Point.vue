<template>
    <div class="bg-gray-100 min-h-screen overflow-hidden" style="background-image: url('/fondo1.avif');">
        <Navbar />
        <div class="container mx-auto border rounded-lg w-full sm:w-5/6 px-4 sm:px-6 py-6 sm:py-8 bg-white mt-3">
            <h1 class="text-2xl sm:text-3xl font-bold mb-4">Puntos de Acopio</h1>

            <div class="flex justify-between items-center mb-4">
                <div class="flex items-center">
                    <label for="comuna-select" class="mr-2 font-semibold">Filtrar por comuna:</label>
                    <select id="comuna-select" v-model="selectedComuna" class="border rounded px-2 py-1">
                        <option value="">Todas</option>
                        <option v-for="comuna in comunas" :key="comuna" :value="comuna">{{ comuna }}</option>
                    </select>
                </div>
                <div>
                    <button @click="setViewMode('list')" aria-label="list-view"
                        :class="viewMode === 'list' ? 'bg-blue-500 text-white px-4 py-2 ml-2 rounded' : 'bg-blue-300 text-white px-4 py-2 ml-2 rounded'">Lista</button>
                    <button @click="setViewMode('map')" aria-label="map-view"
                        :class="viewMode === 'map' ? 'bg-blue-500 text-white px-4 py-2 ml-2 rounded' : 'bg-blue-300 text-white px-4 py-2 ml-2 rounded'">Mapa</button>
                </div>
            </div>
            <div v-if="viewMode === 'list' && filteredMaps.length > 0"
                class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                <div v-for="(map, index) in filteredMaps" :key="index" class="rounded-lg overflow-hidden shadow-md relative">
                    <div :id="'map-' + index" class="w-full h-52 sm:h-64 rounded-lg relative z-10 map-placeholder"
                        :class="editingIndex !== -1 ? 'pointer-events-none' : 'pointer-events-auto'"
                        :data-index="index">
                        <!-- Placeholder content (spinner or skeleton) -->
                        <div v-if="!mapLoaded[index]" class="absolute inset-0 flex items-center justify-center bg-gray-200">
                            <span class="text-gray-500">Cargando mapa...</span>
                        </div>
                    </div>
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
            // sortedMaps: [], // Removed sortedMaps
            // userLocation: null, // Removed userLocation
            selectedComuna: '',
            comunas: ['Temuco', 'Padre Las Casas'],
            editingIndex: -1,
            viewMode: 'list',
            mainMapInstance: null,
            mapInstances: {}, // Changed to object for index-based access
            // pointsContext: new PointsContext(new SortByProximityStrategy()), // Removed strategy
            mapsLoaded: false,
            // locationAcquired: false, // Removed locationAcquired
            mapLoaded: {}, // Track loaded state for each map
            observer: null, // IntersectionObserver instance
        };
    },
    computed: {
        filteredMaps() {
            if (!this.selectedComuna) {
                return this.maps;
            }
            const term = this.selectedComuna.toLowerCase();
            return this.maps.filter(map => 
                (map.name && map.name.toLowerCase().includes(term)) ||
                (map.description && map.description.toLowerCase().includes(term))
            );
        }
    },
    beforeUnmount() {
        if (this.observer) {
            this.observer.disconnect();
        }
        this.destroyMaps();
    },
    methods: {
        async fetchData() {
            try {
                this.maps = await this.apiService.get('/api/maps');
                this.mapsLoaded = true;
                this.tryInitialize();
            } catch (error) {
                logger.error('Error al obtener los puntos de acopio:', error);
                if (error.response) {
                    logger.error('Detalles del error:', error.response.data);
                    logger.error('Status:', error.response.status);
                } else if (error.request) {
                    logger.error('No se recibió respuesta del servidor (posible error de red/CORS).');
                } else {
                    logger.error('Error de configuración:', error.message);
                }
            }
        },
        tryInitialize() {
            if (this.mapsLoaded) {
                this.initListOrMap();
            }
        },
        initListOrMap() {
             if (this.viewMode === 'list') {
                this.$nextTick(() => {
                    this.initMaps();
                });
            } else if (this.viewMode === 'map') {
                 this.$nextTick(() => {
                    this.initMainMap();
                });
            }
        },
        // sortPoints removed
        initMaps() {
            // Setup IntersectionObserver
            if (this.observer) {
                this.observer.disconnect();
            }

            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const index = entry.target.getAttribute('data-index');
                        if (index !== null && !this.mapLoaded[index]) {
                            this.initMap(parseInt(index));
                            this.observer.unobserve(entry.target);
                        }
                    }
                });
            }, {
                root: null, // viewport
                rootMargin: '0px',
                threshold: 0.1 // 10% visible
            });

            // Observe all map placeholders
            this.$nextTick(() => {
                const placeholders = document.querySelectorAll('.map-placeholder');
                placeholders.forEach(placeholder => {
                    this.observer.observe(placeholder);
                });
            });
        },
        initMap(index) {
            const map = this.filteredMaps[index];
            if (!map) return;

            // Check if map instance already exists
            if (this.mapInstances[index]) return;

            const mapInstance = this.mapService.createMap(`map-${index}`, map.coordinates, MapConfig.DEFAULT_MAP_ZOOM);
            if (mapInstance) {
                this.mapService.addTileLayer(mapInstance);
                const customIcon = this.mapService.createCustomIcon(MapConfig.CUSTOM_ICON_SIZE);
                this.mapService.addMarkerToMap(mapInstance, map.coordinates, customIcon, map.name);
                this.mapInstances[index] = mapInstance; // Store by index
                this.mapLoaded[index] = true;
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
            // Destroy all map instances
            Object.values(this.mapInstances).forEach(instance => {
                if (instance) {
                    instance.remove();
                }
            });
            this.mapInstances = {}; // Reset to object
            this.mapLoaded = {};
        },
        setViewMode(mode) {
            this.viewMode = mode;
            this.initListOrMap();
        },
        // getUserLocation removed

    },
    mounted() {
        // this.getUserLocation(); // Removed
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
