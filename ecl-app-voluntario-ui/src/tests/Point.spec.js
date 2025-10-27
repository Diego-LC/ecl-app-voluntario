import { mount } from '@vue/test-utils';
import Point from '../views/Point.vue';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { MapConfig } from '../config/MapConfig.js';

describe('Point.vue', () => {
  let apiService;
  let mapService;
  let authService;

  beforeEach(() => {
    vi.resetAllMocks();

    apiService = {
      get: vi.fn(() => Promise.resolve([])),
    };
    mapService = {
      createMap: vi.fn(() => ({})), // Return a mock map object
      addTileLayer: vi.fn(),
      createCustomIcon: vi.fn(),
      addMarkerToMap: vi.fn(),
    };
    authService = {
      getUser: vi.fn(() => ({ name: 'Test User' })),
    };

    // Mock navigator.geolocation
    const mockGeolocation = {
      getCurrentPosition: vi.fn().mockImplementationOnce((success) =>
        Promise.resolve(
          success({
            coords: {
              latitude: 10,
              longitude: 20,
            },
          })
        )
      ),
    };
    vi.stubGlobal('navigator', { geolocation: mockGeolocation });
  });

  const mountComponent = () => {
    return mount(Point, {
      global: {
        stubs: {
          'router-link': true,
        },
        provide: {
          apiService,
          mapService,
          authService,
        },
      },
    });
  };

  it('renders without crashing', () => {
    const wrapper = mountComponent();
    expect(wrapper.exists()).toBe(true);
  });

  it('calls fetchData on mount and fetches maps', () => {
    mountComponent();
    expect(apiService.get).toHaveBeenCalledWith('/api/maps');
  });

  it('should change view mode when buttons are clicked', async () => {
    const wrapper = mountComponent();

    const mapButton = wrapper.find('button[aria-label="map-view"]');
    await mapButton.trigger('click');
    expect(wrapper.vm.viewMode).toBe('map');

    const listButton = wrapper.find('button[aria-label="list-view"]');
    await listButton.trigger('click');
    expect(wrapper.vm.viewMode).toBe('list');
  });

  it('initMaps calls mapService with correct parameters for each map', async () => {
    const maps = [
      { coordinates: [1, 2], name: 'Map 1' },
      { coordinates: [3, 4], name: 'Map 2' },
    ];
    apiService.get.mockResolvedValue(maps);

    const wrapper = mountComponent();
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    expect(mapService.createMap).toHaveBeenCalledTimes(2);
    expect(mapService.createMap).toHaveBeenCalledWith('map-0', [1, 2], MapConfig.DEFAULT_MAP_ZOOM);
    expect(mapService.createMap).toHaveBeenCalledWith('map-1', [3, 4], MapConfig.DEFAULT_MAP_ZOOM);
    expect(mapService.addTileLayer).toHaveBeenCalledTimes(2);
    expect(mapService.addMarkerToMap).toHaveBeenCalledTimes(2);
  });

  it('initMainMap calls mapService with correct parameters', async () => {
    const wrapper = mountComponent();
    await wrapper.find('button[aria-label="map-view"]').trigger('click');
    await wrapper.vm.$nextTick();

    expect(mapService.createMap).toHaveBeenCalledWith('main-map', MapConfig.DEFAULT_CENTER_COORDINATES, MapConfig.MAIN_MAP_ZOOM);
    expect(mapService.addTileLayer).toHaveBeenCalled();
  });
});
