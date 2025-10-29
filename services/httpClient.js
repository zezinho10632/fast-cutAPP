import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getApiBaseUrl } from '../config/api'

const API_BASE_URL = getApiBaseUrl()

// Log para debug
console.log(`[HttpClient] Usando API Base URL: ${API_BASE_URL}`)

// Criar instância do axios
const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor de requisição para adicionar token automaticamente
httpClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('@fastcut_token')
      console.log('🔍 Token encontrado no AsyncStorage:', token ? 'SIM' : 'NÃO')
      console.log('📡 Fazendo requisição para:', config.url)
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
        console.log('🔑 Token adicionado ao header da requisição')
      } else {
        console.log('⚠️ Nenhum token encontrado - requisição sem autenticação')
      }

      // Se for FormData, remover Content-Type para deixar o browser definir automaticamente
      if (config.data instanceof FormData) {
        console.log('📎 FormData detectado - removendo Content-Type manual')
        delete config.headers['Content-Type']
      }
    } catch (error) {
      console.error('❌ Erro ao obter token:', error)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptador de resposta - trata refresh token automaticamente
httpClient.interceptors.response.use(
  (response) => {
    return response
  },
  async (error) => {
    // Log detalhado do erro para debug
    console.error('[HttpClient] Erro na requisição:', {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      url: error.config?.url,
      method: error.config?.method,
      baseURL: error.config?.baseURL
    })

    const originalRequest = error.config

    // Se erro 401 e não é uma tentativa de refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = await AsyncStorage.getItem('@fastcut_refresh_token')
        
        if (refreshToken) {
          // Tentar renovar o token
          const refreshResponse = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken: refreshToken
          })

          const { token, refreshToken: newRefreshToken } = refreshResponse.data

          // Salvar novos tokens
          await AsyncStorage.setItem('@fastcut_token', token)
          if (newRefreshToken) {
            await AsyncStorage.setItem('@fastcut_refresh_token', newRefreshToken)
          }

          // Atualizar header da requisição original
          originalRequest.headers.Authorization = `Bearer ${token}`

          // Repetir requisição original
          return httpClient(originalRequest)
        }
      } catch (refreshError) {
        // Se refresh falhou, limpar tokens e redirecionar para login
        await AsyncStorage.multiRemove(['@fastcut_token', '@fastcut_refresh_token', '@fastcut_user'])
        
        // Aqui você pode adicionar lógica para redirecionar para login
        // Por exemplo, usando navigation ou um evento global
        console.error('Refresh token expirado, redirecionando para login')
        
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default httpClient