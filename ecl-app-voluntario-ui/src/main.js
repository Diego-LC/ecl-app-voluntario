import './assets/main.css';

import 'leaflet/dist/leaflet.css';
import { createPinia } from 'pinia';
import { createApp } from 'vue';


import App from './App.vue';
import router from './router';
import { ApiService } from './services/ApiService';
import { MapService } from './services/MapService';
import { AuthService } from './services/AuthService';

const app = createApp(App)

app.provide('apiService', new ApiService());
app.provide('mapService', new MapService());
app.provide('authService', new AuthService());

app.use(createPinia())
app.use(router)

app.mount('#app')
