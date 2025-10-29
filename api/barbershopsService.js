import httpClient from '../services/httpClient';

class BarbershopsService {
  constructor() {
    // httpClient já tem a baseURL configurada
  }

  async getBarbershops() {
    try {
      console.log('🏪 Carregando lista de barbearias...')
      
      const response = await httpClient.get('/barbearias');
      
      console.log('✅ Resposta da API recebida:', response.status)
      console.log('📊 Dados recebidos:', response.data)
      
      // Extract the barbershops array from the response
      const barbershops = response.data.barbershops || response.data || [];
      
      console.log('🏪 Total de barbearias encontradas:', barbershops.length)

      return {
        success: true,
        barbershops: barbershops
      };
    } catch (error) {
      console.error('❌ Erro ao carregar barbearias:', error.response?.data || error.message)
      console.error('🔍 Status do erro:', error.response?.status)
      
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro de conexão com o servidor'
      };
    }
  }

  async getBarbershopById(id) {
    try {
      const response = await httpClient.get(`/barbershops/${id}`);

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro de conexão com o servidor'
      };
    }
  }

  async searchBarbershops(query) {
    try {
      const response = await httpClient.get(`/barbershops/search`, {
        params: { q: query }
      });

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro de conexão com o servidor'
      };
    }
  }

  async getBarbershopServices(id) {
    try {
      const response = await httpClient.get(`/barbershops/${id}/services`);

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro de conexão com o servidor'
      };
    }
  }

  async getBarbershopBarbers(id) {
    try {
      const response = await httpClient.get(`/barbershops/${id}/barbers`);

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro de conexão com o servidor'
      };
    }
  }

  async getBarbershopAvailableTimes(id) {
    try {
      const response = await httpClient.get(`/barbershops/${id}/available-times`);

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro de conexão com o servidor'
      };
    }
  }

  // CRUD Operations for Barbershops Management
  async createBarbershop(barbershopData) {
    try {
      const response = await httpClient.post('/barbearias', barbershopData);

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro ao criar barbearia'
      };
    }
  }

  async updateBarbershop(id, barbershopData) {
    try {
      const response = await httpClient.put(`/barbearias/${id}`, barbershopData);

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro ao atualizar barbearia'
      };
    }
  }

  async deleteBarbershop(id) {
    try {
      const response = await httpClient.delete(`/barbearias/${id}`);

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro ao deletar barbearia'
      };
    }
  }

  async uploadBarbershopPhoto(id, photoData) {
    try {
      console.log('📸 Iniciando upload de foto para barbearia:', id);
      console.log('📄 Dados da foto:', {
        uri: photoData.file.uri,
        name: photoData.file.name,
        type: photoData.file.type,
        descricao: photoData.descricao
      });
      console.log('📋 Detalhes do arquivo:', {
        file: photoData.file,
        hasFile: !!photoData.file,
        fileType: typeof photoData.file,
        fileKeys: photoData.file ? Object.keys(photoData.file) : 'N/A'
      });

      const formData = new FormData();
      
      // Log detalhado do arquivo antes de adicionar ao FormData
      if (photoData.file) {
        console.log('📎 Arquivo a ser enviado:', {
          uri: photoData.file.uri,
          name: photoData.file.name,
          type: photoData.file.type
        });
        
        // Para web, precisamos criar um objeto File correto
        if (photoData.file.uri && photoData.file.name && photoData.file.type) {
          // Se é web e temos uma URI blob, vamos buscar o arquivo
          if (photoData.file.uri.startsWith('blob:')) {
            console.log('🌐 Detectado arquivo blob para web');
            const response = await fetch(photoData.file.uri);
            const blob = await response.blob();
            const resolvedType = blob.type || photoData.file.type || 'image/jpeg';
            const ext = (resolvedType.split('/')[1] || 'jpg').toLowerCase();
            const baseName = photoData.file.name || 'photo';
            const nameWithExt = baseName.includes('.') ? baseName : `${baseName}.${ext}`;
            console.log('🧪 MIME e nome resolvidos para web:', { resolvedType, nameWithExt });
            const file = new File([blob], nameWithExt, { type: resolvedType });
            formData.append('file', file);
            console.log('📁 Arquivo File criado:', { name: file.name, size: file.size, type: file.type });
          } else {
            // Para React Native
            const hasSlash = photoData.file.type && photoData.file.type.includes('/');
            const rnType = hasSlash
              ? photoData.file.type
              : (() => {
                  const n = (photoData.file.name || '').toLowerCase();
                  if (n.endsWith('.png')) return 'image/png';
                  if (n.endsWith('.jpg') || n.endsWith('.jpeg')) return 'image/jpeg';
                  if (n.endsWith('.gif')) return 'image/gif';
                  if (n.endsWith('.webp')) return 'image/webp';
                  return 'image/jpeg';
                })();
            const rnExt = (rnType.split('/')[1] || 'jpg').toLowerCase();
            const rnName = (photoData.file.name || 'photo').includes('.')
              ? photoData.file.name
              : `${photoData.file.name || 'photo'}.${rnExt}`;
            formData.append('file', {
              uri: photoData.file.uri,
              name: rnName,
              type: rnType,
            });
            console.log('📱 Arquivo para React Native adicionado');
          }
        } else {
          console.error('❌ Dados do arquivo incompletos:', photoData.file);
          throw new Error('Dados do arquivo incompletos');
        }
      } else {
        console.error('❌ Nenhum arquivo fornecido');
        throw new Error('Nenhum arquivo fornecido');
      }
      
      if (photoData.descricao) {
        formData.append('descricao', photoData.descricao);
        console.log('📝 Descrição adicionada:', photoData.descricao);
      }

      // Log do FormData (limitado pois não podemos iterar diretamente)
      console.log('📦 FormData preparado para envio');

      // Não definir Content-Type manualmente - deixar o FormData definir automaticamente
      const response = await httpClient.post(`/barbearias/${id}/fotos`, formData);

      console.log('✅ Upload realizado com sucesso:', response.data);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('❌ Erro no upload da foto:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro ao fazer upload da foto'
      };
    }
  }

  async getBarbershopPhotos(id) {
    try {
      const response = await httpClient.get(`/barbearias/${id}/fotos`);

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro ao buscar fotos da barbearia'
      };
    }
  }

  async deleteBarbershopPhoto(barbershopId, photoId) {
    try {
      const response = await httpClient.delete(`/barbearias/${barbershopId}/fotos/${photoId}`);

      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'Erro ao deletar foto'
      };
    }
  }

  // Validation helper
  validateBarbershopData(data) {
    const errors = [];

    // Required fields
    if (!data.nome || data.nome.trim().length === 0) {
      errors.push('Nome é obrigatório');
    } else if (data.nome.length > 200) {
      errors.push('Nome deve ter no máximo 200 caracteres');
    }

    if (!data.endereco || data.endereco.trim().length === 0) {
      errors.push('Endereço é obrigatório');
    }

    if (!data.cidade || data.cidade.trim().length === 0) {
      errors.push('Cidade é obrigatória');
    } else if (data.cidade.length > 100) {
      errors.push('Cidade deve ter no máximo 100 caracteres');
    }

    if (!data.estado || data.estado.trim().length !== 2) {
      errors.push('Estado deve ter exatamente 2 caracteres');
    }

    if (!data.cep || data.cep.trim().length === 0) {
      errors.push('CEP é obrigatório');
    } else {
      const cepRegex = /^\d{5}-?\d{3}$/;
      if (!cepRegex.test(data.cep)) {
        errors.push('CEP deve estar no formato 12345-678 ou 12345678');
      }
    }

    if (!data.telefone || data.telefone.trim().length === 0) {
      errors.push('Telefone é obrigatório');
    } else if (data.telefone.length > 20) {
      errors.push('Telefone deve ter no máximo 20 caracteres');
    }

    // Optional fields validation
    if (data.latitude !== undefined && data.latitude !== null) {
      if (data.latitude < -90 || data.latitude > 90) {
        errors.push('Latitude deve estar entre -90 e 90');
      }
    }

    if (data.longitude !== undefined && data.longitude !== null) {
      if (data.longitude < -180 || data.longitude > 180) {
        errors.push('Longitude deve estar entre -180 e 180');
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export default new BarbershopsService();