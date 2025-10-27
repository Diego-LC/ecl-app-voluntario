import { mount } from '@vue/test-utils';
import Point from '../views/Point.vue';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { ApiService } from '../services/ApiService';
import { MapService } from '../services/MapService';

vi.mock('../services/ApiService.js', () => {
    const getMock = vi.fn(() => Promise.resolve([]));
    const ApiService = vi.fn().mockImplementation(function() {
        return { get: getMock };
    });
    return { ApiService };
});

vi.mock('../services/MapService.js', () => {
    const MapService = vi.fn().mockImplementation(function() {
        return {
            createMap: vi.fn(),
            addTileLayer: vi.fn(),
            createCustomIcon: vi.fn(),
            addMarkerToMap: vi.fn(),
        };
    });
    return { MapService };
});

describe('Point.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders without crashing', () => {
    const wrapper = mount(Point, {
      global: {
        stubs: {
          'router-link': true,
        },
      },
    });
    expect(wrapper.exists()).toBe(true);
  });

  it('calls fetchData on mount', () => {
    const wrapper = mount(Point, {
      global: {
        stubs: {
          'router-link': true,
        },
      },
    });
    const mockedApiService = vi.mocked(ApiService).mock.instances[0];
    expect(mockedApiService.get).toHaveBeenCalledWith('/api/maps');
  });

  it('sets view mode to map', async () => {
    const wrapper = mount(Point, {
      global: {
        stubs: {
          'router-link': true,
        },
      },
    });
    await wrapper.find('button[aria-label="map-view"]').trigger('click');
    expect(wrapper.vm.viewMode).toBe('map');
  });
});