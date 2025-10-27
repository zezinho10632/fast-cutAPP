import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
  Image,
  ScrollView,
  FlatList,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import barbershopsService from '../api/barbershopsService';

const BarbershopDetailScreen = ({ route, navigation }) => {
  const { barbershopId } = route.params;
  const [barbershop, setBarbershop] = useState(null);
  const [services, setServices] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadBarbershopDetails();
  }, [barbershopId]);

  const loadBarbershopDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load barbershop details
      const barbershopResult = await barbershopsService.getBarbershopById(barbershopId);
      
      if (barbershopResult.success) {
        setBarbershop(barbershopResult.data);
      } else {
        setError(barbershopResult.error);
        return;
      }

      // Load services
      const servicesResult = await barbershopsService.getBarbershopServices(barbershopId);
      if (servicesResult.success) {
        setServices(servicesResult.data.services || []);
      }

      // Load barbers
      const barbersResult = await barbershopsService.getBarbershopBarbers(barbershopId);
      if (barbersResult.success) {
        setBarbers(barbersResult.data.barbers || []);
      }

      // Load available times
      const timesResult = await barbershopsService.getBarbershopAvailableTimes(barbershopId);
      if (timesResult.success) {
        setAvailableTimes(timesResult.data.times || []);
      }
      
    } catch (err) {
      setError('Erro ao carregar detalhes da barbearia');
    } finally {
      setLoading(false);
    }
  };

  const handleCall = (phone) => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Ionicons key={i} name="star" size={16} color="#FFD700" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <Ionicons key="half" name="star-half" size={16} color="#FFD700" />
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <Ionicons key={`empty-${i}`} name="star-outline" size={16} color="#FFD700" />
      );
    }

    return stars;
  };

  const renderPhotoCarousel = () => {
    if (!barbershop?.photos || barbershop.photos.length === 0) {
      return null;
    }

    return (
      <View style={styles.carouselContainer}>
        <FlatList
          data={barbershop.photos}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <Image source={{ uri: item }} style={styles.carouselImage} />
          )}
          pagingEnabled
          snapToInterval={Dimensions.get('window').width - 40}
          decelerationRate="fast"
        />
      </View>
    );
  };

  const renderServices = () => {
    if (services.length === 0) {
      return null;
    }

    return (
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Serviços</Text>
        {services.map((service, index) => (
          <View key={index} style={styles.serviceItem}>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceName}>{service.name}</Text>
              <Text style={styles.serviceDescription}>{service.description}</Text>
            </View>
            <Text style={styles.servicePrice}>R$ {service.price}</Text>
          </View>
        ))}
      </View>
    );
  };

  const renderBarbers = () => {
    if (barbers.length === 0) {
      return null;
    }

    return (
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Barbeiros</Text>
        <FlatList
          data={barbers}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.barberItem}>
              <Image 
                source={{ uri: item.photo || 'https://via.placeholder.com/80' }} 
                style={styles.barberPhoto} 
              />
              <Text style={styles.barberName}>{item.name}</Text>
              <View style={styles.barberRating}>
                {renderStars(item.rating || 5)}
              </View>
            </View>
          )}
        />
      </View>
    );
  };

  const renderAvailableTimes = () => {
    if (availableTimes.length === 0) {
      return null;
    }

    return (
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Horários Disponíveis</Text>
        <FlatList
          data={availableTimes}
          numColumns={3}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.timeSlot}>
              <Text style={styles.timeText}>{item.time}</Text>
            </TouchableOpacity>
          )}
        />
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Carregando detalhes...</Text>
      </View>
    );
  }

  if (!barbershop) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#FF3B30" />
        <Text style={styles.errorText}>Barbearia não encontrada</Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backIcon}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalhes da Barbearia</Text>
      </View>

      {/* Photo Carousel */}
      {renderPhotoCarousel()}

      <View style={styles.content}>
        <View style={styles.mainInfo}>
          <Text style={styles.name}>{barbershop.nome}</Text>
          
          <View style={styles.ratingContainer}>
            <View style={styles.starsContainer}>
              {renderStars(barbershop.avaliacao_media || 0)}
            </View>
            <Text style={styles.ratingText}>
              {barbershop.avaliacao_media?.toFixed(1) || '0.0'} ({barbershop.total_avaliacoes || 0} avaliações)
            </Text>
          </View>

          <View style={styles.statusContainer}>
            <View style={[
              styles.statusBadge, 
              { backgroundColor: barbershop.ativa ? '#34C759' : '#FF3B30' }
            ]}>
              <Text style={styles.statusText}>
                {barbershop.ativa ? 'Ativa' : 'Inativa'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações de Contato</Text>
          
          <View style={styles.infoItem}>
            <Ionicons name="location-outline" size={20} color="#007AFF" />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoText}>{barbershop.endereco}</Text>
              <Text style={styles.infoSubText}>
                {barbershop.cidade}, {barbershop.estado} - CEP: {barbershop.cep}
              </Text>
            </View>
          </View>

          {barbershop.telefone && (
            <TouchableOpacity 
              style={styles.infoItem}
              onPress={() => handleCall(barbershop.telefone)}
            >
              <Ionicons name="call-outline" size={20} color="#007AFF" />
              <View style={styles.infoTextContainer}>
                <Text style={[styles.infoText, styles.phoneText]}>
                  {barbershop.telefone}
                </Text>
                <Text style={styles.infoSubText}>Toque para ligar</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sobre a Barbearia</Text>
          <Text style={styles.description}>
            {barbershop.descricao || 'Barbearia especializada em cortes modernos e tradicionais, oferecendo serviços de qualidade com profissionais experientes.'}
          </Text>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={() => {
              // TODO: Implementar agendamento
              Alert.alert('Em breve', 'Funcionalidade de agendamento será implementada em breve!');
            }}
          >
            <Ionicons name="calendar-outline" size={20} color="#FFF" />
            <Text style={styles.primaryButtonText}>Agendar Horário</Text>
          </TouchableOpacity>

          {barbershop.telefone && (
            <TouchableOpacity 
              style={styles.secondaryButton}
              onPress={() => handleCall(barbershop.telefone)}
            >
              <Ionicons name="call-outline" size={20} color="#007AFF" />
              <Text style={styles.secondaryButtonText}>Ligar</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Services Section */}
      {renderServices()}

      {/* Barbers Section */}
      {renderBarbers()}

      {/* Available Times Section */}
      {renderAvailableTimes()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#FF3B30',
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  backIcon: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  carouselContainer: {
    height: 200,
    marginBottom: 20,
  },
  carouselImage: {
    width: Dimensions.get('window').width - 40,
    height: 200,
    marginHorizontal: 20,
    borderRadius: 10,
    resizeMode: 'cover',
  },
  content: {
    padding: 16,
  },
  mainInfo: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: 8,
  },
  ratingText: {
    fontSize: 14,
    color: '#666',
  },
  statusContainer: {
    alignItems: 'flex-start',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  infoText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 4,
  },
  infoSubText: {
    fontSize: 14,
    color: '#666',
  },
  phoneText: {
    color: '#007AFF',
    textDecorationLine: 'underline',
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  actionButtons: {
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  secondaryButton: {
    backgroundColor: '#FFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  sectionContainer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  serviceDescription: {
    fontSize: 14,
    color: '#666',
  },
  servicePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  barberItem: {
    alignItems: 'center',
    marginRight: 20,
    width: 100,
  },
  barberPhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 10,
  },
  barberName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 5,
  },
  barberRating: {
    flexDirection: 'row',
  },
  timeSlot: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    padding: 15,
    margin: 5,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  timeText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
});

export default BarbershopDetailScreen;