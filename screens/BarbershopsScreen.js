import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import barbershopsService from '../api/barbershopsService';

const BarbershopsScreen = ({ navigation }) => {
  const [barbershops, setBarbershops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredBarbershops, setFilteredBarbershops] = useState([]);

  useEffect(() => {
    loadBarbershops();
  }, []);

  useEffect(() => {
    filterBarbershops();
  }, [searchQuery, barbershops]);

  const loadBarbershops = async () => {
    try {
      setLoading(true);
      const result = await barbershopsService.getBarbershops();
      
      if (result.success) {
        setBarbershops(result.barbershops);
      } else {
        Alert.alert('Erro', result.error);
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao carregar barbearias');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBarbershops();
    setRefreshing(false);
  };

  const filterBarbershops = () => {
    if (!searchQuery.trim()) {
      setFilteredBarbershops(barbershops);
    } else {
      const filtered = barbershops.filter(barbershop =>
        barbershop.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
        barbershop.cidade.toLowerCase().includes(searchQuery.toLowerCase()) ||
        barbershop.endereco.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredBarbershops(filtered);
    }
  };

  const handleDeleteBarbershop = (barbershop) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir a barbearia "${barbershop.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: () => deleteBarbershop(barbershop.id)
        }
      ]
    );
  };

  const deleteBarbershop = async (id) => {
    try {
      const result = await barbershopsService.deleteBarbershop(id);
      
      if (result.success) {
        Alert.alert('Sucesso', 'Barbearia excluída com sucesso');
        loadBarbershops();
      } else {
        Alert.alert('Erro', result.error);
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao excluir barbearia');
    }
  };

  const renderBarbershopItem = ({ item }) => (
    <View style={styles.barbershopCard}>
      <View style={styles.barbershopHeader}>
        <View style={styles.barbershopInfo}>
          <Text style={styles.barbershopName}>{item.nome}</Text>
          <Text style={styles.barbershopAddress}>
            {item.endereco}, {item.cidade} - {item.estado}
          </Text>
          <Text style={styles.barbershopPhone}>{item.telefone}</Text>
          {item.descricao && (
            <Text style={styles.barbershopDescription} numberOfLines={2}>
              {item.descricao}
            </Text>
          )}
        </View>
        <View style={styles.barbershopActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.editButton]}
            onPress={() => navigation.navigate('BarbershopForm', { barbershop: item })}
          >
            <Ionicons name="pencil" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDeleteBarbershop(item)}
          >
            <Ionicons name="trash" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.barbershopFooter}>
        <TouchableOpacity
          style={styles.photosButton}
          onPress={() => navigation.navigate('BarbershopPhotos', { barbershopId: item.id, barbershopName: item.nome })}
        >
          <Ionicons name="images" size={16} color="#667eea" />
          <Text style={styles.photosButtonText}>Gerenciar Fotos</Text>
        </TouchableOpacity>
        
        <View style={styles.locationInfo}>
          {item.latitude && item.longitude && (
            <View style={styles.coordinatesContainer}>
              <Ionicons name="location" size={14} color="#666" />
              <Text style={styles.coordinatesText}>
                {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="storefront-outline" size={64} color="#ccc" />
      <Text style={styles.emptyStateTitle}>Nenhuma barbearia encontrada</Text>
      <Text style={styles.emptyStateSubtitle}>
        {searchQuery ? 'Tente ajustar sua pesquisa' : 'Adicione sua primeira barbearia'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Carregando barbearias...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Gerenciar Barbearias</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('BarbershopForm')}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nome, cidade ou endereço..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => setSearchQuery('')}
          >
            <Ionicons name="close-circle" size={20} color="#666" />
          </TouchableOpacity>
        )}
      </View>

      {/* Barbershops List */}
      <FlatList
        data={filteredBarbershops}
        renderItem={renderBarbershopItem}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#667eea',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    marginLeft: 8,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  barbershopCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  barbershopHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  barbershopInfo: {
    flex: 1,
    marginRight: 12,
  },
  barbershopName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  barbershopAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  barbershopPhone: {
    fontSize: 14,
    color: '#667eea',
    marginBottom: 4,
  },
  barbershopDescription: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  barbershopActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#28a745',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
  },
  barbershopFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f3f4',
  },
  photosButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#667eea',
  },
  photosButtonText: {
    fontSize: 12,
    color: '#667eea',
    marginLeft: 4,
    fontWeight: '600',
  },
  locationInfo: {
    alignItems: 'flex-end',
  },
  coordinatesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coordinatesText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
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
});

export default BarbershopsScreen;