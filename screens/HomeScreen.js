import { useState, useEffect } from "react"
import { View, Text, StyleSheet, TextInput, FlatList, SafeAreaView, StatusBar, ScrollView, Alert, TouchableOpacity } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import BarberShopCard from "../components/BarberShopCard"
import barbershopsService from "../api/barbershopsService"

const HomeScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState("")
  const [barberShops, setBarberShops] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadBarbershops()
  }, [])

  const loadBarbershops = async () => {
    try {
      setLoading(true)
      const response = await barbershopsService.getBarbershops()
      
      // Check if the service call was successful
      if (!response.success) {
        throw new Error(response.error || 'Erro ao buscar barbearias')
      }
      
      // Transform API data to match component expectations
      const transformedData = response.barbershops.map(shop => ({
        id: shop.id,
        name: shop.nome,
        image: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80", // Default image for now
        rating: shop.avaliacao_media,
        reviewCount: shop.total_avaliacoes,
        averagePrice: 35, // Default price for now
        distance: "1.0 km", // Default distance for now
        specialties: ["Corte", "Barba", "Tratamentos"], // Default specialties for now
        endereco: shop.endereco,
        cidade: shop.cidade,
        estado: shop.estado,
        cep: shop.cep,
        telefone: shop.telefone,
        ativa: shop.ativa
      }))
      
      // Filter only active barbershops
      const activeBarbershops = transformedData.filter(shop => shop.ativa)
      setBarberShops(activeBarbershops)
    } catch (error) {
      console.error("Erro ao carregar barbearias:", error)
      Alert.alert("Erro", "Não foi possível carregar as barbearias. Tente novamente.")
      setBarberShops([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  const categories = [
    { id: "1", name: "Todos", icon: "grid-outline" },
    { id: "2", name: "Próximos", icon: "location-outline" },
    { id: "3", name: "Avaliados", icon: "star-outline" },
    { id: "4", name: "Favoritos", icon: "heart-outline" },
  ]

  const [selectedCategory, setSelectedCategory] = useState("1")

  const filteredShops = barberShops.filter((shop) => shop.name.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Olá, Bem-vindo!</Text>
            <Text style={styles.subtitle}>Encontre sua barbearia ideal</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileIcon}
            onPress={() => navigation.navigate('Profile')}
          >
            <Ionicons name="person-circle-outline" size={40} color="#8B7355" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar barbearias..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <View style={styles.filterButton}>
            <Ionicons name="options-outline" size={20} color="#8B7355" />
          </View>
        </View>

        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesContainer}>
          {categories.map((category) => (
            <View
              key={category.id}
              style={[styles.categoryItem, selectedCategory === category.id && styles.categoryItemActive]}
              onTouchEnd={() => setSelectedCategory(category.id)}
            >
              <Ionicons name={category.icon} size={20} color={selectedCategory === category.id ? "#fff" : "#8B7355"} />
              <Text style={[styles.categoryText, selectedCategory === category.id && styles.categoryTextActive]}>
                {category.name}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Barber Shops List */}
      <FlatList
        data={filteredShops}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BarberShopCard 
            barberShop={item} 
            onPress={() => navigation.navigate('BarbershopDetail', { barbershopId: item.id })} 
          />
        )}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={loadBarbershops}
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Carregando barbearias...</Text>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Nenhuma barbearia encontrada</Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F8F8",
  },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: "700",
    color: "#2C2C2C",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  profileIcon: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
    marginBottom: 15,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#2C2C2C",
  },
  filterButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  categoriesContainer: {
    flexDirection: "row",
  },
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#F5F5F5",
    marginRight: 10,
  },
  categoryItemActive: {
    backgroundColor: "#8B7355",
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8B7355",
    marginLeft: 6,
  },
  categoryTextActive: {
    color: "#fff",
  },
  listContainer: {
    padding: 20,
    paddingTop: 15,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
})

export default HomeScreen