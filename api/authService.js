import AsyncStorage from '@react-native-async-storage/async-storage';
import httpClient from '../services/httpClient';

const API_BASE_URL = 'http://localhost:8090/api';

class AuthService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.tokenKey = '@fastcut_token';
    this.refreshTokenKey = '@fastcut_refresh_token';
    this.userKey = '@fastcut_user';
  }

  // Métodos para gerenciar tokens
  async getToken() {
    try {
      return await AsyncStorage.getItem(this.tokenKey);
    } catch (error) {
      console.error('Erro ao recuperar token:', error);
      return null;
    }
  }

  async getRefreshToken() {
    try {
      return await AsyncStorage.getItem(this.refreshTokenKey);
    } catch (error) {
      console.error('Erro ao recuperar refresh token:', error);
      return null;
    }
  }

  async setTokens(token, refreshToken) {
    try {
      await AsyncStorage.setItem(this.tokenKey, token);
      await AsyncStorage.setItem(this.refreshTokenKey, refreshToken);
    } catch (error) {
      console.error('Erro ao salvar tokens:', error);
    }
  }

  async setUser(user) {
    try {
      await AsyncStorage.setItem(this.userKey, JSON.stringify(user));
    } catch (error) {
      console.error('Erro ao salvar usuário:', error);
    }
  }

  async getUser() {
    try {
      const userData = await AsyncStorage.getItem(this.userKey);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Erro ao recuperar usuário:', error);
      return null;
    }
  }

  async clearStorage() {
    try {
      await AsyncStorage.multiRemove([this.tokenKey, this.refreshTokenKey, this.userKey]);
    } catch (error) {
      console.error('Erro ao limpar storage:', error);
    }
  }

  // Headers com autenticação
  async getAuthHeaders() {
    const token = await this.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  async login(...args) {
    try {
      console.log('🔍 [AuthService] Argumentos recebidos:', arguments);
      console.log('🔍 [AuthService] Args recebidos:', args);
      console.log('🔍 [AuthService] Número de argumentos:', arguments.length);
      
      // Tentar diferentes formas de extrair os parâmetros
      let email, senha;
      
      if (args.length === 1 && typeof args[0] === 'object') {
        // Se foi passado um objeto
        ({ email, senha } = args[0]);
        console.log('🔍 [AuthService] Extraído de objeto:', { email, senha });
      } else if (args.length === 2) {
        // Se foram passados dois parâmetros separados
        [email, senha] = args;
        console.log('🔍 [AuthService] Extraído de parâmetros separados:', { email, senha });
      }
      
      console.log('🔍 [AuthService] Parâmetros finais:');
      console.log('📧 Email:', email);
      console.log('🔐 Senha:', senha);
      console.log('📏 Email length:', email?.length);
      console.log('📏 Senha length:', senha?.length);
      console.log('🔍 Email type:', typeof email);
      console.log('🔍 Senha type:', typeof senha);
      
      const payload = { email, senha };
      console.log('📦 [AuthService] Payload completo:', payload);
      console.log('📦 [AuthService] Payload JSON:', JSON.stringify(payload));
      
      console.log('🔐 Iniciando login para:', email);
      
      const response = await httpClient.post('/auth/login', payload);

      console.log('✅ Resposta do login recebida:', response.data);

      const { token, refreshToken, usuarioId, nome, email: emailResponse, tipoUsuario } = response.data;

      // Criar objeto do usuário
      const usuario = {
        id: usuarioId,
        nome: nome,
        email: emailResponse,
        tipoUsuario: tipoUsuario
      };

      // Salvar dados no AsyncStorage usando as chaves corretas
      await AsyncStorage.setItem(this.tokenKey, token);
      await AsyncStorage.setItem(this.userKey, JSON.stringify(usuario));
      
      console.log('💾 Token salvo no AsyncStorage:', token ? 'SIM' : 'NÃO');
      console.log('👤 Usuário salvo no AsyncStorage:', usuario ? 'SIM' : 'NÃO');
      
      if (refreshToken) {
        await AsyncStorage.setItem(this.refreshTokenKey, refreshToken);
        console.log('🔄 RefreshToken salvo no AsyncStorage:', refreshToken ? 'SIM' : 'NÃO');
      }

      return {
        success: true,
        data: {
          token,
          refreshToken,
          usuarioId: usuarioId,
          nome: nome,
          email: email,
          tipoUsuario: tipoUsuario
        }
      };
    } catch (error) {
      console.error('❌ Erro no login:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro de conexão com o servidor'
      };
    }
  }

  async register(userData) {
    try {
      const response = await httpClient.post('/usuarios', userData);

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      let errorMessage = 'Erro de conexão com o servidor';
      
      if (error.response?.status === 409) {
        errorMessage = 'Email já cadastrado';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      return {
        success: false,
        error: errorMessage
      };
    }
  }

  async refreshToken() {
    try {
      const refreshToken = await this.getRefreshToken();
      
      if (!refreshToken) {
        throw new Error('Refresh token não encontrado');
      }

      const response = await httpClient.post('/auth/refresh', {
        refreshToken
      });

      const data = response.data;

      // Atualizar tokens
      await this.setTokens(data.token, data.refreshToken);

      return {
        success: true,
        data: data
      };
    } catch (error) {
      // Se refresh falhar, limpar storage
      await this.clearStorage();
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Token expirado'
      };
    }
  }

  async logout() {
    try {
      await this.clearStorage();
      return {
        success: true
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Erro ao fazer logout'
      };
    }
  }

  async isAuthenticated() {
    try {
      const token = await this.getToken();
      const user = await this.getUser();
      
      if (!token || !user) {
        return false;
      }

      // Verificar se o token ainda é válido
      // Se expirado, tentar refresh
      const refreshResult = await this.refreshToken();
      return refreshResult.success;
    } catch (error) {
      return false;
    }
  }

  // Método para fazer requisições autenticadas (usa httpClient automaticamente)
  getHttpClient() {
    return httpClient;
  }
}

export default new AuthService();