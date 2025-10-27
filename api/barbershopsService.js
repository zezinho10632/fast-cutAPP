const API_BASE_URL = 'http://192.168.100.15:3000/api';

class BarbershopsService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async getBarbershops() {
    try {
      const response = await fetch(`${this.baseURL}/barbershops`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao buscar barbearias');
      }

      // Extract the barbershops array from the response
      const barbershops = data.barbershops || [];

      return {
        success: true,
        barbershops: barbershops
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Erro de conexão com o servidor'
      };
    }
  }

  async getBarbershopById(id) {
    try {
      const response = await fetch(`${this.baseURL}/barbershops/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao buscar barbearia');
      }

      return {
        success: true,
        data: data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Erro de conexão com o servidor'
      };
    }
  }

  async searchBarbershops(query) {
    try {
      const response = await fetch(`${this.baseURL}/barbershops/search?q=${encodeURIComponent(query)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao buscar barbearias');
      }

      return {
        success: true,
        data: data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Erro de conexão com o servidor'
      };
    }
  }

  async getBarbershopServices(id) {
    try {
      const response = await fetch(`${this.baseURL}/barbershops/${id}/services`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao buscar serviços');
      }

      return {
        success: true,
        data: data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Erro de conexão com o servidor'
      };
    }
  }

  async getBarbershopBarbers(id) {
    try {
      const response = await fetch(`${this.baseURL}/barbershops/${id}/barbers`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao buscar barbeiros');
      }

      return {
        success: true,
        data: data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Erro de conexão com o servidor'
      };
    }
  }

  async getBarbershopAvailableTimes(id) {
    try {
      const response = await fetch(`${this.baseURL}/barbershops/${id}/available-times`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro ao buscar horários');
      }

      return {
        success: true,
        data: data
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Erro de conexão com o servidor'
      };
    }
  }
}

export default new BarbershopsService();