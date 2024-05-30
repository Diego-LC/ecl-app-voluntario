<template>
  <div class="relative">
    <div id="map" class="map-container h-screen">
      <l-map :zoom="zoom" :center="center" style="height: 100%;">
        <l-tile-layer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <l-marker v-for="(point, index) in points" :key="index" :lat-lng="[point.lat, point.lng]">
          <l-popup>
            <div>
              <h3>{{ point.name }}</h3>
              <p>{{ point.description }}</p>
            </div>
          </l-popup>
        </l-marker>
      </l-map>
    </div>
    <div class="absolute top-5 left-5 bg-white p-4 rounded-lg shadow-md">
      <h2 class="text-xl font-semibold mb-2">Crear Punto de Acopio</h2>
      <form @submit.prevent="addPoint">
        <div class="mb-4">
          <label for="name" class="block font-semibold mb-1">Nombre:</label>
          <input type="text" v-model="newPoint.name" required class="w-full px-3 py-2 border border-gray-300 rounded-md">
        </div>
        <div class="mb-4">
          <label for="description" class="block font-semibold mb-1">Descripción:</label>
          <input type="text" v-model="newPoint.description" required
            class="w-full px-3 py-2 border border-gray-300 rounded-md">
        </div>
        <div class="mb-4">
          <label for="latitude" class="block font-semibold mb-1">Latitud:</label>
          <input type="number" v-model="newPoint.lat" required step="any"
            class="w-full px-3 py-2 border border-gray-300 rounded-md">
        </div>
        <div class="mb-4">
          <label for="longitude" class="block font-semibold mb-1">Longitud:</label>
          <input type="number" v-model="newPoint.lng" required step="any"
            class="w-full px-3 py-2 border border-gray-300 rounded-md">
        </div>
        <button type="submit" class="w-full bg-blue-500 text-white px-4 py-2 rounded-md">Agregar Punto</button>
      </form>
    </div>
  </div>
</template>

<script>
import 'leaflet/dist/leaflet.css';
import { ref } from 'vue';
import { LMap, LMarker, LPopup, LTileLayer } from 'vue3-leaflet';

export default {
  components: { LMap, LTileLayer, LMarker, LPopup },
  setup() {
    const zoom = ref(13);
    const center = ref([-33.4489, -70.6693]); // Coordenadas de Santiago, Chile
    const points = ref([]);
    const newPoint = ref({ name: '', description: '', lat: '', lng: '' });

    const addPoint = () => {
      const point = {
        name: newPoint.value.name,
        description: newPoint.value.description,
        lat: parseFloat(newPoint.value.lat),
        lng: parseFloat(newPoint.value.lng),
      };
      points.value.push(point);
      newPoint.value = { name: '', description: '', lat: '', lng: '' };
    };

    return { zoom, center, points, newPoint, addPoint };
  },
};
</script>

<style scoped>
.map-container {
  position: relative;
}

input,
button {
  font-size: 1rem;
}
</style>
