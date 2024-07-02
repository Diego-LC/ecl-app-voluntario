<template>
    <div class="bg-gray-100 min-h-screen">
        <Navbar />
        <div class="container mx-auto border rounded-lg w-full sm:w-5/6 px-4 sm:px-6 py-6 sm:py-8 bg-white mt-3">
            <h1 class="text-2xl sm:text-3xl font-bold mb-4">Puntos de Acopio</h1>
            <div class="flex justify-end mb-4">
                <button @click="setViewMode('list')"
                    :class="viewMode === 'list' ? 'bg-blue-500 text-white px-4 py-2 ml-2 rounded' : 'bg-blue-300 text-white px-4 py-2 ml-2 rounded'">Lista</button>
                <button @click="setViewMode('map')"
                    :class="viewMode === 'map' ? 'bg-blue-500 text-white px-4 py-2 ml-2 rounded' : 'bg-blue-300 text-white px-4 py-2 ml-2 rounded'">Mapa</button>
            </div>
            <div v-if="viewMode === 'list'"
                class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                <div v-for="(map, index) in maps" :key="index" class="rounded-lg overflow-hidden shadow-md relative">
                    <div :id="'map-' + index" class="w-full h-52 sm:h-64 rounded-lg relative z-10"
                        :class="editingIndex !== -1 ? 'pointer-events-none' : 'pointer-events-auto'"></div>
                    <router-link :to="{ name: 'detail-point', params: { id: map._id } }"
                        class="btn-primary  mt-2 block text-center" v-if="editingIndex === -1">Ver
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
import axios from 'axios';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Navbar from '../components/navbar/Navbar.vue';
import { PointsContext } from '../contexts/PointsContext';
import { SortByProximityStrategy } from '../strategies/SortByProximityStrategy';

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
            mapInstances: [], // Array para almacenar las instancias de mapa
            mainMapInstance: null // Instancia del mapa grande
        };
    },
    methods: {
        async fetchData() {
            try {
                const response = await axios.get('http://200.13.4.195:3000/api/maps');
                this.maps = response.data;
                this.$nextTick(() => {
                    if (this.viewMode === 'list') {
                        this.initMaps();
                    } else {
                        this.initMainMap();
                    }
                });
            } catch (error) {
                console.error('Error al obtener los puntos de acopio:', error);
            }
        },
        initMaps() {
            this.destroyMaps(); // Destruir mapas previamente creados
            this.maps.forEach((map, index) => {
                const mapElement = document.getElementById(`map-${index}`);
                if (mapElement) {
                    const mapInstance = L.map(mapElement).setView(map.coordinates, 13);
                    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                        attribution: ''
                    }).addTo(mapInstance);
                    L.marker(map.coordinates).addTo(mapInstance)
                        .bindPopup(map.name)
                        .openPopup();
                    this.mapInstances.push(mapInstance); // Agregar la instancia de mapa al array
                } else {
                    console.error(`Elemento de mapa no encontrado para el índice ${index}`);
                }
            });
        },
        initMainMap() {
            if (this.mainMapInstance) {
                this.mainMapInstance.remove(); // Destruir el mapa grande previamente creado
            }
            this.mainMapInstance = L.map('main-map').setView([-38.74551518488264, -72.60383605957033], 12); // Inicializa con una vista global
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: ''
            }).addTo(this.mainMapInstance);
            this.maps.forEach(map => {
                L.marker(map.coordinates).addTo(this.mainMapInstance)
                    .bindPopup(map.name);
            });
        },
        destroyMaps() {
            this.mapInstances.forEach(mapInstance => {
                mapInstance.remove(); // Destruir cada instancia de mapa
            });
            this.mapInstances = []; // Limpiar el array de instancias de mapa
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
        }
    },
    mounted() {
        // Obtener ubicación del usuario
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(position => {
                this.userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                this.sortPoints();
            });
        }
        this.fetchData();
    },
    watch: {
        maps() {
            this.sortPoints();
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
</style>
