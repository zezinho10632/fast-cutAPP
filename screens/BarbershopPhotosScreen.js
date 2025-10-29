import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  Modal,
  TextInput,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import barbershopsService from '../api/barbershopsService';
import BarbershopPhoto from '../components/BarbershopPhoto';
import { getUploadsBaseUrl } from '../config/api';

const BarbershopPhotosScreen = ({ navigation, route }) => {
  const { barbershopId, barbershopName } = route.params;

  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [photoDescription, setPhotoDescription] = useState('');

  useEffect(() => {
    loadPhotos();
    requestPermissions();
  }, []);

  // Helper para obter o ID da foto de forma robusta
  const getPhotoId = (photo) => {
    return (
      photo?.id ??
      photo?.idFoto ??
      photo?.fotoId ??
      photo?.idImagem ??
      photo?.uuid ??
      photo?.photoId ??
      null
    );
  };

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permissão Necessária',
        'Precisamos de permissão para acessar suas fotos.'
      );
    }
  };

  const loadPhotos = async () => {
    try {
      setLoading(true);
      const result = await barbershopsService.getBarbershopPhotos(barbershopId);
      
      if (result.success) {
        setPhotos(result.data || []);
      } else {
        Alert.alert('Erro', result.error);
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao carregar fotos');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPhotos();
    setRefreshing(false);
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaType.IMAGE,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0]);
        setModalVisible(true);
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao selecionar imagem');
    }
  };

  const uploadPhoto = async () => {
    if (!selectedImage) return;

    setUploading(true);
    try {
      // Create a file object for the upload
      const fileUri = selectedImage.uri;
      const fileName = fileUri.split('/').pop();
      const fileType = selectedImage.type || 'image/jpeg';

      const file = {
        uri: fileUri,
        name: fileName,
        type: fileType,
      };

      const photoData = {
        file: file,
        descricao: photoDescription.trim() || undefined,
      };

      const result = await barbershopsService.uploadBarbershopPhoto(barbershopId, photoData);

      if (result.success) {
        Alert.alert('Sucesso', 'Foto enviada com sucesso!');
        setModalVisible(false);
        setSelectedImage(null);
        setPhotoDescription('');
        loadPhotos();
      } else {
        Alert.alert('Erro', result.error);
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao fazer upload da foto');
    } finally {
      setUploading(false);
    }
  };

  const deletePhoto = (photo) => {
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza que deseja excluir esta foto?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: () => {
            const photoId = getPhotoId(photo);
            if (!photoId) {
              Alert.alert('Erro', 'ID da foto não encontrado');
              return;
            }
            handleDeletePhoto(photoId);
          }
        }
      ]
    );
  };

  const handleDeletePhoto = async (photoId) => {
    try {
      const result = await barbershopsService.deleteBarbershopPhoto(barbershopId, photoId);
      
      if (result.success) {
        Alert.alert('Sucesso', 'Foto excluída com sucesso');
        // Atualiza lista localmente para melhor UX
        setPhotos((prev) => prev.filter((p) => getPhotoId(p) !== photoId));
      } else {
        Alert.alert('Erro', result.error);
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao excluir foto');
    }
  };

  const renderPhotoItem = ({ item }) => {
    const baseUrl = getUploadsBaseUrl();
    const photo = { urlFoto: item.urlFoto || item.url };
    return (
    <View style={styles.photoCard}>
      <BarbershopPhoto photo={photo} style={styles.photoImage} />
      <View style={styles.photoOverlay}>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deletePhoto(item)}
        >
          <Ionicons name="trash" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
      {item.descricao && (
        <View style={styles.photoDescription}>
          <Text style={styles.photoDescriptionText} numberOfLines={2}>
            {item.descricao}
          </Text>
        </View>
      )}
    </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="images-outline" size={64} color="#ccc" />
      <Text style={styles.emptyStateTitle}>Nenhuma foto encontrada</Text>
      <Text style={styles.emptyStateSubtitle}>
        Adicione fotos para mostrar sua barbearia
      </Text>
      <TouchableOpacity style={styles.addFirstPhotoButton} onPress={pickImage}>
        <Ionicons name="camera" size={20} color="#fff" />
        <Text style={styles.addFirstPhotoText}>Adicionar Primeira Foto</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Carregando fotos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Fotos</Text>
          <Text style={styles.headerSubtitle}>{barbershopName}</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={pickImage}>
          <Ionicons name="camera" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Photos Grid */}
      <FlatList
        data={photos}
        renderItem={renderPhotoItem}
        keyExtractor={(item) => {
          const id = getPhotoId(item);
          return (id ? String(id) : (item.urlFoto || item.url || Math.random().toString()));
        }}
        numColumns={2}
        contentContainerStyle={styles.photosContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />

      {/* Upload Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Adicionar Foto</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            {selectedImage && (
              <Image source={{ uri: selectedImage.uri }} style={styles.previewImage} resizeMode="cover" />
            )}

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Descrição (opcional)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Descreva a foto..."
                value={photoDescription}
                onChangeText={setPhotoDescription}
                multiline
                numberOfLines={3}
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.uploadButton, uploading && styles.uploadButtonDisabled]}
                onPress={uploadPhoto}
                disabled={uploading}
              >
                {uploading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="cloud-upload" size={20} color="#fff" />
                    <Text style={styles.uploadButtonText}>Enviar</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
  headerInfo: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: '#667eea',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photosContainer: {
    padding: 16,
  },
  photoCard: {
    flex: 1,
    margin: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  photoImage: {
    width: '100%',
    height: 120,
  },
  photoOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
    elevation: 2,
  },
  deleteButton: {
    backgroundColor: 'rgba(220, 53, 69, 0.8)',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoDescription: {
    padding: 12,
  },
  photoDescriptionText: {
    fontSize: 12,
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 24,
  },
  addFirstPhotoButton: {
    backgroundColor: '#667eea',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addFirstPhotoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    height: 80,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  uploadButton: {
    flex: 1,
    backgroundColor: '#667eea',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  uploadButtonDisabled: {
    backgroundColor: '#ccc',
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 8,
  },
});

export default BarbershopPhotosScreen;