
import { describe, it, expect, vi, afterEach } from 'vitest';
import { mount } from '@vue/test-utils';
import Login from '../views/Login.vue';
import * as notificationUtils from '../utils/notification.js';

// Mock del router para simular la navegación
const mockRouter = {
  push: vi.fn(),
};

// Mock de la ruta para evitar acceso a this.$route en el componente
const mockRoute = {
  path: '/login',
};

// Mock de los servicios que el componente inyecta
const mockApiService = {
  api: {
    post: vi.fn(),
  },
};

const mockAuthService = {
  saveUser: vi.fn(),
};

// Mock de showNotification
vi.mock('../utils/notification.js', () => ({
  showNotification: vi.fn(),
}));

// Función para montar el componente con los mocks
const mountComponent = () => {
  return mount(Login, {
    global: {
      mocks: {
        $router: mockRouter,
        $route: mockRoute,
      },
      provide: {
        apiService: mockApiService,
        authService: mockAuthService,
      },
      stubs: {
        PublicNavbar: true, // Stub PublicNavbar to avoid rendering issues
        'router-link': true
      }
    },
  });
};

describe('Login.vue', () => {
  // Limpiar mocks después de cada prueba
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('debe renderizar el formulario de inicio de sesión', () => {
    const wrapper = mountComponent();
    expect(wrapper.find('h2').text()).toBe('Iniciar Sesión');
    expect(wrapper.find('form').exists()).toBe(true);
  });

  it('debe permitir al usuario rellenar el formulario', async () => {
    const wrapper = mountComponent();
    await wrapper.find('input[name="email"]').setValue('test@example.com');
    await wrapper.find('input[name="password"]').setValue('password123');

    expect(wrapper.vm.email).toBe('test@example.com');
    expect(wrapper.vm.password).toBe('password123');
  });

  it('debe gestionar un inicio de sesión exitoso', async () => {
    // Simular una respuesta exitosa de la API
    const mockResponse = {
      data: {
        token: 'fake-token',
        role: 'user',
        name: 'Test User',
      },
    };
    mockApiService.api.post.mockResolvedValue(mockResponse);

    const wrapper = mountComponent();

    // Rellenar y enviar el formulario
    await wrapper.find('input[name="email"]').setValue('test@example.com');
    await wrapper.find('input[name="password"]').setValue('password123');
    await wrapper.find('form').trigger('submit.prevent');
    await wrapper.vm.$nextTick();

    // Verificar que se llamó a la API con los datos correctos
    expect(mockApiService.api.post).toHaveBeenCalledWith('/api/auth/login', {
      email: 'test@example.com',
      password: 'password123',
    });

    // Verificar que se guardaron los datos del usuario
    expect(mockAuthService.saveUser).toHaveBeenCalledWith(mockResponse.data);

    // Verificar que se redirigió a la página de inicio
    expect(mockRouter.push).toHaveBeenCalledWith('/home');
    
    // Verificar que no se muestra ningún mensaje de error (showNotification no debe ser llamado con error)
    expect(notificationUtils.showNotification).not.toHaveBeenCalledWith(expect.stringContaining('Error'), 'error');
  });

  it('debe mostrar un error de credenciales incorrectas (401)', async () => {
    // Simular un error 401 de la API con mensaje específico
    const error = new Error('Unauthorized');
    error.response = { status: 401, data: { message: 'Invalid credentials' } };
    mockApiService.api.post.mockRejectedValue(error);

    const wrapper = mountComponent();

    // Rellenar y enviar el formulario
    await wrapper.find('input[name="email"]').setValue('wrong@example.com');
    await wrapper.find('input[name="password"]').setValue('wrongpassword');
    await wrapper.find('form').trigger('submit.prevent');

    // Esperar a que el DOM se actualice
    await wrapper.vm.$nextTick();

    // Verificar que se muestra la alerta de error
    const alert = wrapper.find('[role="alert"]');
    expect(alert.exists()).toBe(true);
    expect(alert.text()).toContain('Correo electrónico o contraseña incorrectos.');

    // Verificar que no se redirigió ni se guardaron datos
    expect(mockRouter.push).not.toHaveBeenCalled();
    expect(mockAuthService.saveUser).not.toHaveBeenCalled();
  });

  it('debe mostrar un error genérico si falla el servidor', async () => {
    // Simular un error genérico de la API (sin status 401)
    const error = new Error('Network Error');
    mockApiService.api.post.mockRejectedValue(error);

    const wrapper = mountComponent();

    // Rellenar y enviar el formulario
    await wrapper.find('form').trigger('submit.prevent');

    // Esperar a que el DOM se actualice
    await wrapper.vm.$nextTick();

    // Verificar que se muestra la alerta de error
    const alert = wrapper.find('[role="alert"]');
    expect(alert.exists()).toBe(true);
    expect(alert.text()).toContain("Network Error");
  });

  it('debe mostrar un error si la respuesta de la API es exitosa pero inválida', async () => {
    // Simular una respuesta 200 OK pero sin el token esperado
    const mockResponse = { data: { message: 'Formato incorrecto' } };
    mockApiService.api.post.mockResolvedValue(mockResponse);

    const wrapper = mountComponent();

    // Rellenar y enviar el formulario
    await wrapper.find('form').trigger('submit.prevent');

    // Esperar a que el DOM se actualice
    await wrapper.vm.$nextTick();

    // Verificar que se muestra la alerta de error
    const alert = wrapper.find('[role="alert"]');
    expect(alert.exists()).toBe(true);
    expect(alert.text()).toContain('Respuesta inválida del servidor.');

    // Verificar que no se redirigió
    expect(mockRouter.push).not.toHaveBeenCalled();
  });
});
