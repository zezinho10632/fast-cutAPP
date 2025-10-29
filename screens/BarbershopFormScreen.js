import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import barbershopsService from '../api/barbershopsService';

const BarbershopFormScreen = ({ navigation, route }) => {
  const { barbershop } = route.params || {};
  const isEditing = !!barbershop;

  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    endereco: '',
    cidade: '',
    estado: '',
    cep: '',
    telefone: '',
    latitude: '',
    longitude: '',
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  // Image upload (optional)
  const [selectedImage, setSelectedImage] = useState(null);
  const [photoDescription, setPhotoDescription] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    if (isEditing && barbershop) {
      setFormData({
        nome: barbershop.nome || '',
        descricao: barbershop.descricao || '',
        endereco: barbershop.endereco || '',
        cidade: barbershop.cidade || '',
        estado: barbershop.estado || '',
        cep: barbershop.cep || '',
        telefone: barbershop.telefone || '',
        latitude: barbershop.latitude?.toString() || '',
        longitude: barbershop.longitude?.toString() || '',
      });
    }
    // Request media library permission for image picker
    (async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos de acesso às suas fotos para enviar a imagem da barbearia.');
      }
    })();
  }, [isEditing, barbershop]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const formatCEP = (value) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    // Apply mask: 12345-678
    if (digits.length <= 5) {
      return digits;
    } else {
      return `${digits.slice(0, 5)}-${digits.slice(5, 8)}`;
    }
  };

  const formatPhone = (value) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    // Apply mask: (11) 99999-9999
    if (digits.length <= 2) {
      return digits;
    } else if (digits.length <= 7) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    } else {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
    }
  };

  const validateForm = () => {
    const preparedData = {
      ...formData,
      latitude: formData.latitude ? parseFloat(formData.latitude) : null,
      longitude: formData.longitude ? parseFloat(formData.longitude) : null,
    };

    const validation = barbershopsService.validateBarbershopData(preparedData);
    
    if (!validation.isValid) {
      const errorObj = {};
      validation.errors.forEach(error => {
        if (error.includes('Nome')) errorObj.nome = error;
        else if (error.includes('Endereço')) errorObj.endereco = error;
        else if (error.includes('Cidade')) errorObj.cidade = error;
        else if (error.includes('Estado')) errorObj.estado = error;
        else if (error.includes('CEP')) errorObj.cep = error;
        else if (error.includes('Telefone')) errorObj.telefone = error;
        else if (error.includes('Latitude')) errorObj.latitude = error;
        else if (error.includes('Longitude')) errorObj.longitude = error;
      });
      setErrors(errorObj);
      return false;
    }

    setErrors({});
    return true;
  };

  // Helpers para MIME e nome
  const getMimeFromNameOrUri = (nameOrUri) => {
    if (!nameOrUri) return null;
    const lower = nameOrUri.toLowerCase();
    if (lower.endsWith('.png')) return 'image/png';
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
    if (lower.endsWith('.gif')) return 'image/gif';
    if (lower.endsWith('.webp')) return 'image/webp';
    return null;
  };

  const getExtFromMime = (mime) => {
    if (!mime) return 'jpg';
    if (mime.includes('png')) return 'png';
    if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg';
    if (mime.includes('gif')) return 'gif';
    if (mime.includes('webp')) return 'webp';
    return 'jpg';
  };

  const getMimeFromAsset = (asset) => {
    return asset.mimeType
      || getMimeFromNameOrUri(asset.fileName)
      || getMimeFromNameOrUri(asset.uri)
      || 'image/jpeg';
  };

  // Image picker handlers
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaType.IMAGE,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        const asset = result.assets?.[0];
        if (asset) {
          const mime = getMimeFromAsset(asset);
          const baseName = asset.fileName || asset.uri?.split('/').pop() || 'photo';
          const name = baseName.includes('.') ? baseName : `photo.${getExtFromMime(mime)}`;
          setSelectedImage({
            uri: asset.uri,
            type: mime,
            name,
          });
        }
      }
    } catch (error) {
      Alert.alert('Erro', 'Falha ao selecionar imagem');
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Erro de Validação', 'Por favor, corrija os erros no formulário');
      return;
    }

    setLoading(true);

    try {
      const preparedData = {
        ...formData,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
      };

      let result;
      if (isEditing) {
        result = await barbershopsService.updateBarbershop(barbershop.id, preparedData);
      } else {
        result = await barbershopsService.createBarbershop(preparedData);
      }

      if (result.success) {
        // If created and an image was selected, upload it immediately
        if (!isEditing && selectedImage) {
          try {
            setUploadingPhoto(true);

            console.log('🖼️ Preparando upload da imagem:', selectedImage);

            const file = {
              uri: selectedImage.uri,
              name: selectedImage.name,
              type: selectedImage.type || 'image/jpeg',
            };

            console.log('📄 Objeto file criado:', file);

            const photoData = {
              file,
              descricao: photoDescription.trim() || undefined,
            };

            console.log('📦 PhotoData preparado:', photoData);

            const newBarbershopId = result.data?.id || result.data?.barbershop?.id || result.data?.barbearia?.id;

            if (newBarbershopId) {
              const uploadResult = await barbershopsService.uploadBarbershopPhoto(newBarbershopId, photoData);
              if (uploadResult.success) {
                Alert.alert('Sucesso', 'Barbearia criada e foto enviada com sucesso!');
                // Navigate to photos management screen
                navigation.navigate('BarbershopPhotos', { barbershopId: newBarbershopId, barbershopName: formData.nome });
                return;
              } else {
                Alert.alert('Atenção', `Barbearia criada, mas falha ao enviar foto: ${uploadResult.error}`);
              }
            } else {
              Alert.alert('Sucesso', 'Barbearia criada. ID não encontrado para upload de foto.');
            }
          } catch (uploadErr) {
            Alert.alert('Atenção', 'Barbearia criada, mas ocorreu erro ao enviar a foto.');
          } finally {
            setUploadingPhoto(false);
          }
        }

        // Default success flow when editing or no image selected
        Alert.alert(
          'Sucesso',
          `Barbearia ${isEditing ? 'atualizada' : 'criada'} com sucesso!`,
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack()
            },
            !isEditing && !selectedImage ? {
              text: 'Adicionar foto',
              onPress: () => navigation.navigate('BarbershopPhotos', { barbershopId: (result.data?.id || result.data?.barbershop?.id || result.data?.barbearia?.id), barbershopName: formData.nome })
            } : undefined
          ].filter(Boolean)
        );
      } else {
        Alert.alert('Erro', result.error);
      }
    } catch (error) {
      Alert.alert('Erro', `Erro ao ${isEditing ? 'atualizar' : 'criar'} barbearia`);
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (field, label, placeholder, options = {}) => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>
        {label}
        {options.required && <Text style={styles.required}> *</Text>}
      </Text>
      <TextInput
        style={[
          styles.textInput,
          errors[field] && styles.inputError,
          options.multiline && styles.textArea
        ]}
        placeholder={placeholder}
        value={formData[field]}
        onChangeText={(value) => {
          if (options.formatter) {
            value = options.formatter(value);
          }
          handleInputChange(field, value);
        }}
        placeholderTextColor="#999"
        multiline={options.multiline}
        numberOfLines={options.numberOfLines}
        keyboardType={options.keyboardType || 'default'}
        autoCapitalize={options.autoCapitalize || 'sentences'}
        maxLength={options.maxLength}
      />
      {errors[field] && (
        <Text style={styles.errorText}>{errors[field]}</Text>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditing ? 'Editar Barbearia' : 'Nova Barbearia'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Basic Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações Básicas</Text>
          
          {renderInput('nome', 'Nome da Barbearia', 'Ex: Barbearia do João', {
            required: true,
            maxLength: 200
          })}

          {renderInput('descricao', 'Descrição', 'Descreva sua barbearia...', {
            multiline: true,
            numberOfLines: 3
          })}

          {renderInput('telefone', 'Telefone', '(11) 99999-9999', {
            required: true,
            keyboardType: 'phone-pad',
            formatter: formatPhone,
            maxLength: 20
          })}
        </View>

        {/* Address Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Endereço</Text>
          
          {renderInput('endereco', 'Endereço', 'Rua das Flores, 123', {
            required: true
          })}

          <View style={styles.row}>
            <View style={styles.rowItem}>
              {renderInput('cidade', 'Cidade', 'São Paulo', {
                required: true,
                maxLength: 100
              })}
            </View>
            <View style={styles.rowItemSmall}>
              {renderInput('estado', 'Estado', 'SP', {
                required: true,
                autoCapitalize: 'characters',
                maxLength: 2
              })}
            </View>
          </View>

          {renderInput('cep', 'CEP', '12345-678', {
            required: true,
            keyboardType: 'numeric',
            formatter: formatCEP,
            maxLength: 9
          })}
        </View>

        {/* Location Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Localização (Opcional)</Text>
          <Text style={styles.sectionSubtitle}>
            Coordenadas para melhor localização no mapa
          </Text>
          
          <View style={styles.row}>
            <View style={styles.rowItem}>
              {renderInput('latitude', 'Latitude', '-23.5505', {
                keyboardType: 'numeric'
              })}
            </View>
            <View style={styles.rowItem}>
              {renderInput('longitude', 'Longitude', '-46.6333', {
                keyboardType: 'numeric'
              })}
            </View>
          </View>
        </View>

        {/* Image Upload Section */}
        {!isEditing && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Foto da Barbearia (Opcional)</Text>
            <Text style={styles.sectionSubtitle}>
              Adicione uma foto para destacar sua barbearia
            </Text>
            
            <TouchableOpacity
              style={styles.imagePickerButton}
              onPress={pickImage}
            >
              <Ionicons name="camera" size={24} color="#667eea" />
              <Text style={styles.imagePickerText}>
                {selectedImage ? 'Alterar Foto' : 'Selecionar Foto'}
              </Text>
            </TouchableOpacity>

            {selectedImage && (
              <View style={styles.imagePreviewContainer}>
                <Image source={{ uri: selectedImage.uri }} style={styles.imagePreview} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => setSelectedImage(null)}
                >
                  <Ionicons name="close-circle" size={24} color="#dc3545" />
                </TouchableOpacity>
              </View>
            )}

            {selectedImage && (
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Descrição da Foto (Opcional)</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Descreva a foto..."
                  value={photoDescription}
                  onChangeText={setPhotoDescription}
                  placeholderTextColor="#999"
                  maxLength={200}
                />
              </View>
            )}
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons 
                name={isEditing ? "checkmark" : "add"} 
                size={20} 
                color="#fff" 
              />
              <Text style={styles.submitButtonText}>
                {isEditing ? 'Atualizar Barbearia' : 'Criar Barbearia'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#dc3545',
  },
  textInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#dc3545',
  },
  errorText: {
    fontSize: 12,
    color: '#dc3545',
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  rowItem: {
    flex: 1,
  },
  rowItemSmall: {
    flex: 0.3,
  },
  submitButton: {
    backgroundColor: '#667eea',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 40,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 8,
  },
  imagePickerButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#667eea',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  imagePickerText: {
    fontSize: 16,
    color: '#667eea',
    marginLeft: 8,
    fontWeight: '600',
  },
  imagePreviewContainer: {
    position: 'relative',
    alignSelf: 'center',
    marginBottom: 16,
  },
  imagePreview: {
    width: 200,
    height: 150,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
});

export default BarbershopFormScreen;