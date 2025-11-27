<template>
  <div class="min-h-screen flex flex-col">
    <PublicNavbar />
    <div class="flex flex-1">
      <!-- Left side with chromed background -->
      <div class="hidden w-1/2 bg-gradient-to-r from-blue-300  to-blue-600 lg:flex items-center justify-center">
        <div class="text-center">
          <h1 class="text-white text-3xl md:text-4xl font-bold mb-4">Bienvenid@!</h1>
          <p class="text-white text-base md:text-lg">Emergencias Chile.
          </p>
        </div>
      </div>

      <!-- Right side with login form -->
      <div class="flex items-center justify-center w-full lg:w-1/2 bg-gray-100 p-8">
        <div class="w-full max-w-md space-y-8">
          <div>
            <h2 class="text-2xl font-extrabold text-center text-gray-900">Iniciar Sesión</h2>
            <p class="mt-2 text-sm text-center text-gray-600">Bienvenido de nuevo, por favor ingresa tus credenciales.</p>
          </div>
          <form @submit.prevent="login" class="space-y-6">
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700">Correo Electrónico</label>
              <input v-model="email" id="email" name="email" type="email" autocomplete="email" required
                class="block w-full px-3 py-2 mt-1 text-gray-900 placeholder-gray-500 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div>
              <label for="password" class="block text-sm font-medium text-gray-700">Contraseña</label>
              <input v-model="password" id="password" name="password" type="password" autocomplete="current-password"
                required
                class="block w-full px-3 py-2 mt-1 text-gray-900 placeholder-gray-500 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div>
              <button type="submit" class="btn-primary w-full">
                Iniciar Sesión
              </button>
            </div>
          </form>
          <div class="text-sm text-center">
            <router-link to="/password-recovery" class="font-medium text-indigo-600 hover:text-indigo-500">¿Olvidaste tu
              contraseña?</router-link>
          </div>
          <div class="text-sm text-center">
            <router-link to="/register" class="font-medium text-indigo-600 hover:text-indigo-500">¿No tienes una cuenta?
              Regístrate</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { inject } from 'vue';
import logger from '../utils/logger.js';
import PublicNavbar from '../components/navbar/PublicNavbar.vue';
import { showNotification } from '../utils/notification.js';

export default {
  components: {
    PublicNavbar
  },
  setup() {
    const apiService = inject('apiService');
    const authService = inject('authService');
    return { apiService, authService };
  },
  data() {
    return {
      email: '',
      password: ''
    };
  },
  methods: {
    async login() {
      try {
        const response = await this.apiService.post('/api/auth/login', {
          email: this.email,
          password: this.password
        });

        if (response.data && response.data.token) {
          const userData = {
            token: response.data.token,
            role: response.data.role,
            name: response.data.name
          };
          this.authService.saveUser(userData);
          this.$router.push('/home');
        } else {
          showNotification(response.message || 'Respuesta inválida del servidor.', 'error');
        }
      } catch (error) {
        logger.error('Error durante el inicio de sesión:', error);
        if (error.response && error.response.status === 401) {
          showNotification('Credenciales incorrectas. Por favor, verifique su correo y contraseña.', 'error');
        } else {
          showNotification('No se pudo conectar con el servidor. Por favor, intente más tarde.', 'error');
        }
      }
    }
  }

};
</script>

<style scoped>
/* Ajusta los estilos según sea necesario */
.no-scroll {
  overflow: hidden;
}
</style>
