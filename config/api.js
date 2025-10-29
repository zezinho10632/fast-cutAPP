import { Platform } from 'react-native'

// Configuração da API
const API_CONFIG = {
  // IP local da máquina (atualize conforme necessário)
  // Este IP deve corresponder ao mostrado no Expo (exp://IP:8082)
  LOCAL_IP: '192.168.100.15',
  
  // Porta do backend
  BACKEND_PORT: 8080,
  // Porta para servir arquivos de uploads (estático) — alinhada ao backend
  UPLOADS_PORT: 8080,
  
  // Timeout para requisições (em ms)
  TIMEOUT: 10000
}

// Função para obter a URL base da API baseada no ambiente
export const getApiBaseUrl = () => {
  if (Platform.OS === 'web') {
    // No web, usar localhost
    return `http://localhost:${API_CONFIG.BACKEND_PORT}/api`
  } else {
    // No mobile, usar o IP da máquina local
    return `http://${API_CONFIG.LOCAL_IP}:${API_CONFIG.BACKEND_PORT}/api`
  }
}

// Função para obter a URL base para arquivos de upload (imagens)
export const getUploadsBaseUrl = () => {
  if (Platform.OS === 'web') {
    return `http://localhost:${API_CONFIG.UPLOADS_PORT}`
  } else {
    return `http://${API_CONFIG.LOCAL_IP}:${API_CONFIG.UPLOADS_PORT}`
  }
}

export default API_CONFIG