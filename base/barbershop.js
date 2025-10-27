"use client"

import { useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  StatusBar,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"

const { width } = Dimensions.get("window")

const BarberShopDetailScreen = ({ route, navigation }) => {
  const { shop } = route.params

  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [selectedBarber, setSelectedBarber] = useState(null)
  const [selectedService, setSelectedService] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedTime, setSelectedTime] = useState(null)

  // Imagens da barbearia (carrossel)
  const images = [
    shop.image,
    "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800",
    "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800",
    "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=800",
  ]

  // Barbeiros disponíveis
  const barbers = [
    {
      id: "1",
      name: "João Silva",
      photo: "https://i.pravatar.cc/150?img=12",
      rating: 4.9,
      specialties: ["Corte", "Barba"],
    },
    {
      id: "2",
      name: "Pedro Santos",
      photo: "https://i.pravatar.cc/150?img=13",
      rating: 4.8,
      specialties: ["Corte Premium", "Coloração"],
    },
    {
      id: "3",
      name: "Carlos Oliveira",
      photo: "https://i.pravatar.cc/150?img=14",
      rating: 4.7,
      specialties: ["Barba", "Sobrancelha"],
    },
  ]

  // Serviços disponíveis
  const services = [
    { id: "1", name: "Corte Simples", duration: "30 min", price: 40 },
    { id: "2", name: "Corte + Barba", duration: "45 min", price: 60 },
    { id: "3", name: "Corte Premium", duration: "50 min", price: 70 },
    { id: "4", name: "Barba", duration: "20 min", price: 30 },
    { id: "5", name: "Sobrancelha", duration: "15 min", price: 20 },
  ]

  // Datas disponíveis (próximos 7 dias)
  const dates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() + i)
    return {
      id: i.toString(),
      day: date.getDate(),
      month: date.toLocaleDateString("pt-BR", { month: "short" }),
      weekDay: date.toLocaleDateString("pt-BR", { weekday: "short" }),
      fullDate: date,
    }
  })

  // Horários disponíveis
  const times = [
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
    "17:00",
    "17:30",
    "18:00",
  ]

  const handleBooking = () => {
    if (selectedBarber && selectedService && selectedDate && selectedTime) {
      alert(
        `Agendamento confirmado!\nBarbeiro: ${selectedBarber.name}\nServiço: ${selectedService.name}\nData: ${selectedDate.day}/${selectedDate.month}\nHorário: ${selectedTime}`,
      )
    } else {
      alert("Por favor, selecione barbeiro, serviço, data e horário")
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Carousel */}
        <View style={styles.carouselContainer}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={(event) => {
              const index = Math.round(event.nativeEvent.contentOffset.x / width)
              setSelectedImageIndex(index)
            }}
            scrollEventThrottle={16}
          >
            {images.map((image, index) => (
              <Image key={index} source={{ uri: image }} style={styles.carouselImage} resizeMode="cover" />
            ))}
          </ScrollView>

          {/* Back Button */}
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          {/* Favorite Button */}
          <TouchableOpacity style={styles.favoriteButton}>
            <Ionicons name="heart-outline" size={24} color="#fff" />
          </TouchableOpacity>

          {/* Image Indicators */}
          <View style={styles.indicatorContainer}>
            {images.map((_, index) => (
              <View key={index} style={[styles.indicator, selectedImageIndex === index && styles.indicatorActive]} />
            ))}
          </View>
        </View>

        {/* Shop Info */}
        <View style={styles.infoContainer}>
          <View style={styles.headerInfo}>
            <View style={styles.titleContainer}>
              <Text style={styles.shopName}>{shop.name}</Text>
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={16} color="#FFB800" />
                <Text style={styles.ratingText}>{shop.rating}</Text>
              </View>
            </View>
            <Text style={styles.distance}>
              <Ionicons name="location" size={14} color="#666" /> {shop.distance}
            </Text>
          </View>

          <View style={styles.specialtiesRow}>
            {shop.specialties.map((specialty, index) => (
              <View key={index} style={styles.specialtyBadge}>
                <Text style={styles.specialtyBadgeText}>{specialty}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Barbers Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Escolha seu Barbeiro</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {barbers.map((barber) => (
              <TouchableOpacity
                key={barber.id}
                style={[styles.barberCard, selectedBarber?.id === barber.id && styles.barberCardSelected]}
                onPress={() => setSelectedBarber(barber)}
              >
                <Image source={{ uri: barber.photo }} style={styles.barberPhoto} />
                <Text style={styles.barberName}>{barber.name}</Text>
                <View style={styles.barberRating}>
                  <Ionicons name="star" size={12} color="#FFB800" />
                  <Text style={styles.barberRatingText}>{barber.rating}</Text>
                </View>
                <View style={styles.barberSpecialties}>
                  {barber.specialties.map((spec, index) => (
                    <Text key={index} style={styles.barberSpecialtyText}>
                      {spec}
                    </Text>
                  ))}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Services Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Serviços</Text>
          {services.map((service) => (
            <TouchableOpacity
              key={service.id}
              style={[styles.serviceCard, selectedService?.id === service.id && styles.serviceCardSelected]}
              onPress={() => setSelectedService(service)}
            >
              <View style={styles.serviceInfo}>
                <View style={styles.serviceIcon}>
                  <Ionicons name="cut-outline" size={20} color="#8B7355" />
                </View>
                <View style={styles.serviceDetails}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <Text style={styles.serviceDuration}>
                    <Ionicons name="time-outline" size={12} color="#999" /> {service.duration}
                  </Text>
                </View>
              </View>
              <Text style={styles.servicePrice}>R$ {service.price}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Date Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Escolha a Data</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {dates.map((date) => (
              <TouchableOpacity
                key={date.id}
                style={[styles.dateCard, selectedDate?.id === date.id && styles.dateCardSelected]}
                onPress={() => setSelectedDate(date)}
              >
                <Text style={[styles.dateWeekDay, selectedDate?.id === date.id && styles.dateTextSelected]}>
                  {date.weekDay}
                </Text>
                <Text style={[styles.dateDay, selectedDate?.id === date.id && styles.dateTextSelected]}>
                  {date.day}
                </Text>
                <Text style={[styles.dateMonth, selectedDate?.id === date.id && styles.dateTextSelected]}>
                  {date.month}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Time Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Escolha o Horário</Text>
          <View style={styles.timeGrid}>
            {times.map((time, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.timeCard, selectedTime === time && styles.timeCardSelected]}
                onPress={() => setSelectedTime(time)}
              >
                <Text style={[styles.timeText, selectedTime === time && styles.timeTextSelected]}>{time}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Booking Button */}
      <View style={styles.bookingFooter}>
        <View style={styles.priceInfo}>
          <Text style={styles.priceLabel}>Total</Text>
          <Text style={styles.priceValue}>R$ {selectedService?.price || 0}</Text>
        </View>
        <TouchableOpacity style={styles.bookButton} onPress={handleBooking}>
          <Text style={styles.bookButtonText}>Agendar</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F8F8",
  },
  carouselContainer: {
    width: width,
    height: 300,
    position: "relative",
  },
  carouselImage: {
    width: width,
    height: 300,
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  favoriteButton: {
    position: "absolute",
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  indicatorContainer: {
    position: "absolute",
    bottom: 20,
    flexDirection: "row",
    alignSelf: "center",
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    marginHorizontal: 4,
  },
  indicatorActive: {
    backgroundColor: "#fff",
    width: 24,
  },
  infoContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  headerInfo: {
    marginBottom: 12,
  },
  titleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  shopName: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2C2C2C",
    flex: 1,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF9E6",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#2C2C2C",
    marginLeft: 4,
  },
  distance: {
    fontSize: 14,
    color: "#666",
  },
  specialtiesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  specialtyBadge: {
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    marginTop: 8,
  },
  specialtyBadgeText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  section: {
    backgroundColor: "#fff",
    padding: 20,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2C2C2C",
    marginBottom: 15,
  },
  horizontalScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  barberCard: {
    width: 120,
    backgroundColor: "#F8F8F8",
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  barberCardSelected: {
    borderColor: "#8B7355",
    backgroundColor: "#FFF9F0",
  },
  barberPhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 8,
  },
  barberName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2C2C2C",
    textAlign: "center",
    marginBottom: 4,
  },
  barberRating: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  barberRatingText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2C2C2C",
    marginLeft: 4,
  },
  barberSpecialties: {
    alignItems: "center",
  },
  barberSpecialtyText: {
    fontSize: 10,
    color: "#666",
  },
  serviceCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8F8F8",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  serviceCardSelected: {
    borderColor: "#8B7355",
    backgroundColor: "#FFF9F0",
  },
  serviceInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  serviceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  serviceDetails: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2C2C2C",
    marginBottom: 4,
  },
  serviceDuration: {
    fontSize: 12,
    color: "#999",
  },
  servicePrice: {
    fontSize: 18,
    fontWeight: "700",
    color: "#8B7355",
  },
  dateCard: {
    width: 70,
    backgroundColor: "#F8F8F8",
    borderRadius: 12,
    padding: 12,
    marginRight: 10,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  dateCardSelected: {
    borderColor: "#8B7355",
    backgroundColor: "#8B7355",
  },
  dateWeekDay: {
    fontSize: 12,
    color: "#999",
    marginBottom: 4,
  },
  dateDay: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2C2C2C",
    marginBottom: 2,
  },
  dateMonth: {
    fontSize: 12,
    color: "#666",
  },
  dateTextSelected: {
    color: "#fff",
  },
  timeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  timeCard: {
    width: "30%",
    backgroundColor: "#F8F8F8",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  timeCardSelected: {
    borderColor: "#8B7355",
    backgroundColor: "#8B7355",
  },
  timeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2C2C2C",
  },
  timeTextSelected: {
    color: "#fff",
  },
  bookingFooter: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  priceInfo: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 12,
    color: "#999",
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2C2C2C",
  },
  bookButton: {
    backgroundColor: "#8B7355",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  bookButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
    marginRight: 8,
  },
})

export default BarberShopDetailScreen
