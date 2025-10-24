"use client"

import { useState } from "react"
import { View, Text, StyleSheet, TextInput, FlatList, SafeAreaView, StatusBar, ScrollView } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import BarberShopCard from "../components/BarberShopCard"

const HomeScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState("")

  // Dados de exemplo das barbearias
  const barberShops = [
    {
      id: "1",
      name: "Barbearia Premium",
      image: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800",
      rating: 4.8,
      reviewCount: 127,
      averagePrice: 45,
      distance: "1.2 km",
      specialties: ["Corte", "Barba", "Sobrancelha"],
    },
    {
      id: "2",
      name: "The Barber Shop",
      image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800",
      rating: 4.9,
      reviewCount: 203,
      averagePrice: 55,
      distance: "2.5 km",
      specialties: ["Corte Premium", "Barba", "Tratamentos"],
    },
    {
      id: "3",
      name: "Classic Cuts",
      image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800",
      rating: 4.7,
      reviewCount: 89,
      averagePrice: 40,
      distance: "3.1 km",
      specialties: ["Corte Clássico", "Barba"],
    },
    {
      id: "4",
      name: "Modern Style Barber",
      image: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=800",
      rating: 4.6,
      reviewCount: 156,
      averagePrice: 50,
      distance: "1.8 km",
      specialties: ["Corte Moderno", "Coloração", "Barba"],
    },
  ]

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
          <View style={styles.profileIcon}>
            <Ionicons name="person-circle-outline" size={40} color="#8B7355" />
          </View>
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
          <BarberShopCard barberShop={item} onPress={() => navigation.navigate("Details", { shop: item })} />
        )}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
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
})

export default HomeScreen
