import { mount } from '@vue/test-utils';
import Point from '../views/Point.vue';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MapConfig } from '../config/MapConfig.js';
import logger from '../utils/logger.js';

// Mock logger
vi.mock('../utils/logger.js', () => ({
  default: {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock de los servicios y APIs globales
describe('Point.vue', () => {
  let apiService;
  let mapService;
  let authService;
  let mockGeolocation;

  // Función para montar el componente con una configuración limpia
  const mountComponent = () => {
    return mount(Point, {
      global: {
        stubs: {
          'router-link': true, // Evita errores de renderizado del router-link
          Navbar: true, // Evita renderizar el componente Navbar
        },
        provide: {
          apiService,
          mapService,
          authService,
        },
      },
    });
  };

  beforeEach(() => {
    // Reiniciar todos los mocks antes de cada prueba
    apiService = {
      get: vi.fn().mockResolvedValue([]),
    };
    mapService = {
      createMap: vi.fn(() => ({ remove: vi.fn() })), // Devuelve un objeto mapa simulado
      addTileLayer: vi.fn(),
      createCustomIcon: vi.fn(),
      addMarkerToMap: vi.fn(),
    };
    authService = {
      getUser: vi.fn(() => ({ name: 'Test User' })),
    };

    // Mockear la geolocalización por defecto con una posición exitosa
    mockGeolocation = {
      getCurrentPosition: vi.fn((success) => {
        success({ coords: { latitude: 10, longitude: 20 } });
      }),
    };
    vi.stubGlobal('navigator', { geolocation: mockGeolocation });
    vi.spyOn(console, 'error').mockImplementation(() => {}); // Suprimir console.error en las pruebas
    // Mock IntersectionObserver
    global.IntersectionObserver = class {
      constructor() {
        this.observe = vi.fn();
        this.unobserve = vi.fn();
        this.disconnect = vi.fn();
      }
    };
  });

  afterEach(() => {
    vi.restoreAllMocks(); // Limpiar stubs globales y spies
  });

  it('maneja correctamente un error al obtener los puntos de acopio', async () => {
    apiService.get.mockRejectedValue(new Error('API Error'));
    const wrapper = mountComponent();
    await wrapper.vm.$nextTick();
    expect(logger.error).toHaveBeenCalledWith('Error al obtener los puntos de acopio:', expect.any(Error));
  });

  it('maneja el caso en que la geolocalización no es soportada', async () => {
    vi.stubGlobal('navigator', { geolocation: undefined }); // Simular navegador sin geolocalización
    const wrapper = mountComponent();
    await wrapper.vm.$nextTick();
    expect(logger.error).toHaveBeenCalledWith('Geolocalización no soportada.');
    expect(wrapper.vm.locationAcquired).toBe(true); // El flujo debe continuar
  });

  it('maneja el caso en que el usuario deniega la geolocalización', async () => {
    mockGeolocation.getCurrentPosition.mockImplementation((success, error) => {
      error(new Error('Permission denied'));
    });
    const wrapper = mountComponent();
    await wrapper.vm.$nextTick();
    expect(logger.error).toHaveBeenCalledWith('Error al obtener la ubicación del usuario.');
    expect(wrapper.vm.locationAcquired).toBe(true); // El flujo debe continuar
  });

  it('cambia a la vista de mapa e inicializa el mapa principal', async () => {
    const maps = [{ _id: '1', coordinates: [1, 2], name: 'Map 1' }];
    apiService.get.mockResolvedValue(maps);
    const wrapper = mountComponent();
    await wrapper.vm.$nextTick(); // Esperar a que se resuelvan los datos y la ubicación
    await wrapper.vm.$nextTick();

    wrapper.vm.setViewMode('map');
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.viewMode).toBe('map');
    expect(mapService.createMap).toHaveBeenCalledWith('main-map', MapConfig.DEFAULT_CENTER_COORDINATES, MapConfig.MAIN_MAP_ZOOM);
    expect(mapService.addMarkerToMap).toHaveBeenCalledWith(expect.any(Object), [1, 2], undefined, 'Map 1');
  });

  it('no intenta añadir capas o marcadores si la creación del mapa falla', async () => {
    const maps = [{ _id: '1', coordinates: [1, 2], name: 'Map 1' }];
    apiService.get.mockResolvedValue(maps);
    mapService.createMap.mockReturnValue(null); // Simular fallo en la creación del mapa

    const wrapper = mountComponent();
    await wrapper.vm.$nextTick(); 
    await wrapper.vm.$nextTick(); 
    await wrapper.vm.$nextTick(); 

    // Note: createMap might be called for lazy loading if IntersectionObserver triggers, 
    // but in this test environment without triggering intersection, it might not be called for list maps.
    // However, the test checks main map logic or list map logic depending on implementation.
    // The original test checked createMap was called. With lazy loading, it won't be called immediately.
    // We should update this test to check main map initialization or simulate intersection.
    // For now, let's assume we are testing main map initialization failure which is triggered manually.
    
    wrapper.vm.setViewMode('map');
    await wrapper.vm.$nextTick();

    expect(mapService.createMap).toHaveBeenCalled();
    expect(mapService.addTileLayer).not.toHaveBeenCalled();
    expect(mapService.addMarkerToMap).not.toHaveBeenCalled();
  });

  it('destruye los mapas existentes antes de inicializar nuevos', async () => {
    const wrapper = mountComponent();
    const mockMapInstance = { remove: vi.fn() };
    wrapper.vm.mapInstances = { 0: mockMapInstance, 1: mockMapInstance };

    wrapper.vm.destroyMaps();

    expect(mockMapInstance.remove).toHaveBeenCalledTimes(2);
    expect(Object.keys(wrapper.vm.mapInstances).length).toBe(0);
  });
});