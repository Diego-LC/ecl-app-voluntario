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
      createMap: vi.fn(() => ({ remove: vi.fn() })), // Return a mock map object with a remove method
      addTileLayer: vi.fn(),
      createCustomIcon: vi.fn(),
      addMarkerToMap: vi.fn(),
    };
    authService = {
      getUser: vi.fn(() => ({ name: 'Test User' })),
    };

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

  it('initMaps calls mapService for each map, regardless of order', async () => {
    const maps = [
      { _id: '1', coordinates: [1, 2], name: 'Map 1' },
      { _id: '2', coordinates: [3, 4], name: 'Map 2' },
    ];
    apiService.get.mockResolvedValue(maps);

    const wrapper = mountComponent();
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    expect(mapService.createMap).toHaveBeenCalledTimes(2);
    // Check that it was called with the data for Map 1, regardless of position
    expect(mapService.createMap).toHaveBeenCalledWith(expect.stringContaining('map-'), [1, 2], MapConfig.DEFAULT_MAP_ZOOM);
    // Check that it was called with the data for Map 2, regardless of position
    expect(mapService.createMap).toHaveBeenCalledWith(expect.stringContaining('map-'), [3, 4], MapConfig.DEFAULT_MAP_ZOOM);
  });
});