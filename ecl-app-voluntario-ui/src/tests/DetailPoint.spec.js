import { mount } from '@vue/test-utils';
import DetailPoint from '../views/DetailPoint.vue';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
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

// Mock Leaflet
vi.mock('leaflet', () => ({
  default: {
    map: vi.fn(() => ({
      setView: vi.fn().mockReturnThis(),
      invalidateSize: vi.fn(),
    })),
    tileLayer: vi.fn(() => ({
      addTo: vi.fn(),
    })),
    icon: vi.fn(),
    marker: vi.fn(() => ({
      addTo: vi.fn().mockReturnThis(),
      bindPopup: vi.fn().mockReturnThis(),
      openPopup: vi.fn(),
    })),
  },
}));

describe('DetailPoint.vue', () => {
  let apiService;

  const mountComponent = (props = {}) => {
    return mount(DetailPoint, {
      props: {
        id: '123',
        ...props
      },
      global: {
        stubs: {
          Navbar: true,
        },
        provide: {
          apiService,
        },
      },
    });
  };

  beforeEach(() => {
    apiService = {
      get: vi.fn(),
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches and displays resources correctly', async () => {
    const mockPoint = {
      name: 'Test Point',
      description: 'Test Description',
      coordinates: [10, 20],
      image: 'test.jpg',
      resources: ['comida', 'agua', 'ropa']
    };

    apiService.get.mockResolvedValue(mockPoint);

    const wrapper = mountComponent();
    
    // Wait for fetchPointDetails to complete
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    // Check if resources are displayed
    const resourceElements = wrapper.findAll('.capitalize');
    expect(resourceElements.length).toBe(3);
    expect(resourceElements[0].text()).toBe('comida');
    expect(resourceElements[1].text()).toBe('agua');
    expect(resourceElements[2].text()).toBe('ropa');
  });

  it('hides the resources section when no resources are provided', async () => {
    const mockPoint = {
      name: 'Test Point',
      description: 'Test Description',
      coordinates: [10, 20],
      image: 'test.jpg',
      resources: []
    };

    apiService.get.mockResolvedValue(mockPoint);

    const wrapper = mountComponent();
    
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    // Check if resources section is hidden
    const resourcesSection = wrapper.find('.w-11\\/12.mx-auto.mt-6.pb-6');
    expect(resourcesSection.exists()).toBe(false);
  });

  it('handles API errors gracefully', async () => {
    apiService.get.mockRejectedValue(new Error('API Error'));

    const wrapper = mountComponent();
    
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();

    expect(logger.error).toHaveBeenCalledWith('Error fetching point details:', expect.any(Error));
  });
});
