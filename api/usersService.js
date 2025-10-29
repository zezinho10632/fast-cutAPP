import httpClient from "../services/httpClient";

// Service for managing users of type BARBEIRO
const USERS_BASE = "/usuarios";

const usersService = {
  // List barbers (users with tipoUsuario=BARBEIRO)
  async getBarbers() {
    const response = await httpClient.get(`${USERS_BASE}?tipoUsuario=BARBEIRO`);
    // Backend may return { usuarios: [...] } or a plain array
    const data = response?.data ?? [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.usuarios)) return data.usuarios;
    return [];
  },

  // Create a new barber
  async createBarber(payload) {
    const body = {
      nome: payload?.nome ?? "",
      sobrenome: payload?.sobrenome ?? "",
      telefone: payload?.telefone ?? "",
      email: payload?.email ?? "",
      senha: payload?.senha ?? "",
      fotoPerfil: payload?.fotoPerfil ?? null,
      tipoUsuario: "BARBEIRO",
    };
    const response = await httpClient.post(USERS_BASE, body);
    return response?.data;
  },

  // Update an existing barber
  async updateBarber(id, payload) {
    const body = {
      nome: payload?.nome,
      sobrenome: payload?.sobrenome,
      telefone: payload?.telefone,
      email: payload?.email,
      // senha optional in update
      senha: payload?.senha,
      fotoPerfil: payload?.fotoPerfil,
      tipoUsuario: "BARBEIRO",
    };
    const response = await httpClient.put(`${USERS_BASE}/${id}`, body);
    return response?.data;
  },

  // Delete a barber
  async deleteBarber(id) {
    const response = await httpClient.delete(`${USERS_BASE}/${id}`);
    return response?.data;
  },

  // List clients (users with tipoUsuario=CLIENTE)
  async getClients() {
    const response = await httpClient.get(`${USERS_BASE}?tipoUsuario=CLIENTE`);
    const data = response?.data ?? [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.usuarios)) return data.usuarios;
    return [];
  },

  // Create a new client
  async createClient(payload) {
    const body = {
      nome: payload?.nome ?? "",
      sobrenome: payload?.sobrenome ?? "",
      telefone: payload?.telefone ?? "",
      email: payload?.email ?? "",
      senha: payload?.senha ?? "",
      fotoPerfil: payload?.fotoPerfil ?? null,
      tipoUsuario: "CLIENTE",
    };
    const response = await httpClient.post(USERS_BASE, body);
    return response?.data;
  },

  // Update an existing client
  async updateClient(id, payload) {
    const body = {
      nome: payload?.nome,
      sobrenome: payload?.sobrenome,
      telefone: payload?.telefone,
      email: payload?.email,
      senha: payload?.senha,
      fotoPerfil: payload?.fotoPerfil,
      tipoUsuario: "CLIENTE",
    };
    const response = await httpClient.put(`${USERS_BASE}/${id}`, body);
    return response?.data;
  },

  // Delete a client
  async deleteClient(id) {
    const response = await httpClient.delete(`${USERS_BASE}/${id}`);
    return response?.data;
  },
};

export default usersService;