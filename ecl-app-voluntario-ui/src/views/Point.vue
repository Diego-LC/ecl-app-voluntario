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
            <div v-if="viewMode === 'list'"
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
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Navbar from '../components/navbar/Navbar.vue';
import { PointsContext } from '../contexts/PointsContext';
import { SortByProximityStrategy } from '../strategies/SortByProximityStrategy';
import { MapConfig } from '../config/MapConfig.js';
import { ApiService } from '../services/ApiService.js';
import { MapService } from '../services/MapService.js';

export default {
    components: {
        Navbar,
    },
    data() {
        return {
            maps: [],
            sortedMaps: [],
            userLocation: null,
            editingIndex: -1,
            viewMode: 'list', // Modo de vista inicial
            mainMapInstance: null, // Instancia del mapa grande
            editForm: {
                _id: '',
                name: '',
                description: '',
                latlng: [],
                resources: []
            },
            mapInstances: [], // Array para almacenar las instancias de mapa
            pointsContext: new PointsContext(new SortByProximityStrategy()), // Contexto con la estrategia de proximidad
            mapService: null,
            apiService: null
        };
    },
    created() {
        this.mapService = new MapService();
        this.apiService = new ApiService();
    },
    methods: {
        async fetchData() {
            try {
                this.maps = await this.apiService.get('/api/maps');
                this.$nextTick(() => {
                    this.initMaps();
                    this.sortPoints();
                });
            } catch (error) {
                console.error('Error al obtener los puntos de acopio:', error);
            }
        },

        initMaps() {
            this.maps.forEach((map, index) => {
                const mapInstance = this.mapService.createMap(`map-${index}`, map.coordinates, MapConfig.DEFAULT_MAP_ZOOM);
                if (mapInstance) {
                    this.mapService.addTileLayer(mapInstance);
                    const customIcon = this.mapService.createCustomIcon(MapConfig.CUSTOM_ICON_SIZE);
                    this.mapService.addMarkerToMap(mapInstance, map.coordinates, customIcon, map.name);
                    this.mapInstances.push(mapInstance);
                }
            });
        },

        initMainMap() {
            if (this.mainMapInstance) {
                this.mainMapInstance.remove();
            }
            this.mainMapInstance = this.mapService.createMap('main-map', MapConfig.DEFAULT_CENTER_COORDINATES, MapConfig.MAIN_MAP_ZOOM);
            if (this.mainMapInstance) {
                this.mapService.addTileLayer(this.mainMapInstance);
                const customIcon = this.mapService.createCustomIcon(MapConfig.MAIN_CUSTOM_ICON_SIZE);
                this.maps.forEach(map => {
                    this.mapService.addMarkerToMap(this.mainMapInstance, map.coordinates, customIcon, map.name);
                });
            }
        },

        destroyMaps() {
            this.mapInstances.forEach(mapInstance => {
                mapInstance.remove(); // Destruir cada instancia de mapa
            });
            this.mapInstances = []; // Limpiar el array de instancias de mapa
        },

        sortPoints() {
            this.sortedMaps = this.pointsContext.sortPoints(this.userLocation, this.maps);
        },

        updateLatLng(newLatLng) {
            this.editForm.latlng = newLatLng;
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
                console.log('Geolocalización soportada por este navegador.');
                navigator.geolocation.getCurrentPosition(position => {
                    const { latitude, longitude } = position.coords;
                    console.log('Ubicación del usuario obtenida:', latitude, longitude);
                    this.userLocation = { lat: latitude, lng: longitude };
                    this.sortPoints(); // Llamar a sortPoints cuando se obtenga la ubicación del usuario
                }, error => {
                    console.error('Error al obtener la ubicación del usuario:', error);
                });
            } else {
                console.error('Geolocalización no soportada por este navegador.');
            }
        },
    },
    mounted() {
        this.getUserLocation(); // Obtener la ubicación del usuario al montar el componente
        this.fetchData(); // Obtener los puntos de acopio
    },
    watch: {
        maps() {
            this.sortPoints(); // Volver a ordenar los puntos si cambian
        }
    }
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
