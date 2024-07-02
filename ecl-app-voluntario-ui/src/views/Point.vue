<template>
    <div class="bg-gray-100">
        <Navbar />
        <div class="container mx-auto border rounded-lg w-5/6 px-6 py-8 bg-white mt-3">
            <h1 class="text-3xl font-bold mb-4">Puntos de Acopio</h1>
            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                <div v-for="(map, index) in sortedMaps" :key="index" class="rounded-lg overflow-hidden shadow-md relative">
                    <div :id="'map-' + index" class="w-full h-200 rounded-lg relative z-10" 
                        :style="{ 'pointer-events': editingIndex !== -1 ? 'none' : 'auto' }">
                    </div>
                    <router-link :to="{ name: 'detail-point', params: { id: map._id } }" 
                        class="btn-primary flex justify-center mt-2 space-x-2" v-if="editingIndex === -1">
                        Ver punto
                    </router-link>
                    <p class="text-center mt-2">{{ map.name }}</p>
                </div>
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
            editForm: {
                _id: '',
                name: '',
                description: '',
                latlng: [],
                resources: []
            },
            mapInstances: [], // Array para almacenar las instancias de mapa
            pointsContext: new PointsContext(new SortByProximityStrategy()) // Contexto con la estrategia de proximidad
        };
    },
    methods: {
        async fetchData() {
            try {
                const response = await axios.get('http://200.13.4.195:3000/api/maps');
                this.maps = response.data;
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
        sortPoints() {
            if (this.userLocation && this.maps.length > 0) {
                this.sortedMaps = this.pointsContext.sortPoints(this.userLocation, this.maps);
            } else {
                this.sortedMaps = this.maps; // Si no hay ubicación del usuario, mostrar los puntos sin ordenar
            }
        },
        updateLatLng(newLatLng) {
            this.editForm.latlng = newLatLng;
        },
        getUserLocation() {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(position => {
                    this.userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    this.sortPoints(); // Llamar a sortPoints cuando se obtenga la ubicación del usuario
                }, error => {
                    console.error('Error al obtener la ubicación del usuario:', error);
                });
            } else {
                console.error('Geolocalización no soportada por este navegador.');
            }
        }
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
.h-200 {
    height: 300px;
    width: 100%;
}

.z-10 {
    z-index: 10;
    /* Ajusta el z-index del mapa para que esté delante */
}
</style>

