<template>
    <div class="bg-gray-100">
        <Navbar />
        <div class="w-11/12 mx-auto bg-white rounded-lg mt-6">
            <p class="text-3xl font-bold py-4 mx-6 "> Detalle de punto</p>

            <div class="grid grid-cols-6 p-2 mt-6 mx-4 brounded-lg gap-3 ">

                <!-- Column for small images -->
                <div class="col-span-1 flex flex-col p-2 space-y-6">
                    <img v-for="(image, index) in smallImages" :key="index" :src="image" alt="Small Image"
                        class="w-full h-full object-cover">
                </div>

                <!-- Column for main image -->
                <div class="col-span-2 p-2">
                    <img :src="mainImage" alt="Main Image" class=" w-full h-full object-cover">
                </div>

                <!-- Column for information container -->
                <div class="col-span-3 p-2">
                    <h1 class="text-2xl font-bold mb-4">{{ title }}</h1>
                    <p class="mb-4">{{ description }}</p>
                    <div id="map" class="w-full h-96 bg-gray-200"></div>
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
        <div class=" ">
            <!-- Sección adicional -->
            <div class="w-full  bg-gray-200 p-12">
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
    </div>
</template>

<script>
import L from 'leaflet';
import Navbar from '../components/navbar/Navbar.vue';

export default {
    name: 'Gallery',
    components: {
        Navbar
    },
    data() {
        return {
            smallImages: [
                'https://www.cruzroja.cl/wp-content/uploads/2021/05/10-new.jpg',
                'https://www.cruzroja.cl/wp-content/uploads/2021/05/10-new.jpg',
                'https://www.cruzroja.cl/wp-content/uploads/2021/05/10-new.jpg'
            ],
            mainImage: 'https://www.cruzroja.cl/wp-content/uploads/2021/05/10-new.jpg',
            title: 'Título',
            description: 'Descripción del punto de acopio',
            mapCenter: [-38.73965, -72.59842],
            mapZoom: 13
        };
    },
    mounted() {
        const map = L.map('map').setView(this.mapCenter, this.mapZoom);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);

        L.marker(this.mapCenter).addTo(map)
            .bindPopup('Punto de acopio.')
            .openPopup();
    }
};
</script>

<style scoped>
/* Aquí puedes agregar estilos adicionales si es necesario */
</style>
