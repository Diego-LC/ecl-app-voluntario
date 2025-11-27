import axios from 'axios';
import { API_BASE_URL } from '../constants/config.js';
import logger from '../utils/logger.js';

export class ApiService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL
    });
  }

  async get(endpoint, config = {}) {
    try {
      const response = await this.api.get(endpoint, config);
      return response.data;
    } catch (error) {
      logger.error(`Error fetching data from ${endpoint}:`, error);
      throw error;
    }
  }

  async post(endpoint, data, config = {}) {
    try {
      const response = await this.api.post(endpoint, data, config);
      return response.data;
    } catch (error) {
      logger.error(`Error posting data to ${endpoint}:`, error);
      throw error;
    }
  }
}
