<template>
    <div class="bg-gray-100">
        <Navbar />
        <div class="w-8/12 mx-auto bg-white rounded-lg mt-6">
            <p class="text-3xl font-bold py-4 mx-6">Detalle de punto</p>

            <div class="grid grid-cols-1 md:grid-cols-6 p-2 mt-6 mx-4 rounded-lg">
                <!-- Column for main image and additional info -->
                <div class="col-span-1 relative border border-gray-300 rounded-lg">
                    <div class="relative">
                        <img :src="smallImage" alt="Main Image" class="w-full h-full object-cover rounded-lg">
                        <div class=" px-1 py-3">
                            <h3 class="text-lg font-semibold">
                                Lugar:
                                <br>{{ title }}
                            </h3>
                            <p class="text-sm text-gray-600 overflow-hidden overflow-ellipsis mt-14">
                                {{ description }}
                            </p>
                            <div class="mt-14">
                                <button class="btn-warning text-sm mx-auto block" @click="toggleMapView">
                                    {{ showMap ? 'Ver imagen' : 'Visualizar mapa' }}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- Column for information container and map -->
                <div class="col-span-5 pl-2 relative ">
                    <div v-if="showMap">
                        <!-- Aquí se renderizará el mapa -->
                        <div ref="map" class="w-full h-96 bg-gray-200 rounded-lg"></div>
                    </div>
                    <div v-else>
                        <img :src="getImageUrl(bigImage)" alt="Big Image" class="w-full h-96 object-cover rounded-lg">
                    </div>
                </div>
            </div>

            <!-- Nuevo título y contenedores fuera del grid -->
            <div class="w-11/12 mx-auto mt-6 pb-6">
                <h2 class="text-xl font-semibold mb-2">Puedes ayudar con</h2>
                <div class="grid grid-cols-3 gap-4">
                    <div class="bg-white p-4 shadow-md rounded-md">Ropa</div>
                    <div class="bg-white p-4 shadow-md rounded-md">Alimentos</div>
                    <div class="bg-white p-4 shadow-md rounded-md">Material de construcción</div>
                </div>
            </div>
        </div>

        <!-- Sección adicional -->
        <div class="w-full bg-gray-200 p-12">
            <h2 class="text-3xl font-bold text-center mb-4">Sección de Información</h2>
            <p class="text-lg text-center">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et
                dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip
                ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu
                fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia
                deserunt mollit anim id est laborum.
            </p>
        </div>
    </div>
</template>

<script>
import axios from 'axios';
import L from 'leaflet';
import markerIconUrl from '../assets/marker-icon.png';
import Navbar from '../components/navbar/Navbar.vue';

export default {
    name: 'Gallery',
    components: {
        Navbar
    },
    data() {
        return {
            smallImage: 'https://www.cruzroja.cl/wp-content/uploads/2021/05/10-new.jpg',
            bigImage: '', // Ahora se inicializará con la imagen del servidor
            title: 'Título del punto de acopío',
            description: 'Descripción del punto de acopío',
            mapCenter: [-38.73965, -72.59842],
            mapZoom: 13,
            mapInstance: null,
            showMap: false // Variable para controlar la visibilidad del mapa
        };
    },
    props: ['id'],
    mounted() {
        if (this.id) {
            this.fetchPointDetails();
        }
        window.addEventListener('resize', this.handleResize);
    },
    beforeDestroy() {
        window.removeEventListener('resize', this.handleResize);
    },
    methods: {
        fetchPointDetails() {
            axios.get(`http://200.13.4.195:3000/api/maps/${this.id}`)
                .then(response => {
                    const { name, description, coordinates, image } = response.data;
                    this.title = name;
                    this.description = description;
                    this.mapCenter = coordinates;
                    this.bigImage = image; // Asignar la URL de la imagen del servidor
                    this.initMap();
                })
                .catch(error => {
                    console.error('Error fetching point details:', error);
                });
        },
        initMap() {
            setTimeout(() => {
                // Crear una instancia del mapa en this.$refs.map
                this.mapInstance = L.map(this.$refs.map).setView(this.mapCenter, this.mapZoom);

                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: ''
                }).addTo(this.mapInstance);
                const customIcon = L.icon({
                    iconUrl: markerIconUrl,
                    iconSize: [22, 32],
                    iconAnchor: [16, 32],
                    popupAnchor: [0, -32]
                });
                L.marker(this.mapCenter, { icon: customIcon }).addTo(this.mapInstance)
                    .bindPopup('Punto de acopio.')
                    .openPopup();
                this.handleResize();
            }, 0); // Ajusta el timeout según sea necesario
        },

        handleResize() {
            // Recalcular tamaño del mapa cuando se redimensiona la ventana
            if (this.mapInstance) {
                this.mapInstance.invalidateSize();
            }
        },
        toggleMapView() {
            this.showMap = !this.showMap; // Cambiar entre mostrar el mapa y la imagen grande

            // Inicializar el mapa si showMap es true al cambiar
            if (this.showMap) {
                this.initMap();
            }
        },
        getImageUrl(filename) {
            return `http://200.13.4.195:3000/uploads/${filename}`; // Construir la URL completa de la imagen
        }
    }
};
</script>

<style scoped></style>
