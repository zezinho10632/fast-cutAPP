import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { View, ActivityIndicator, StyleSheet } from 'react-native'
import LoginScreen from './screens/LoginScreen'
import RegisterScreen from './screens/RegisterScreen'
import HomeScreen from './screens/HomeScreen'
import BarbershopDetailScreen from './screens/BarbershopDetailScreen'
import ProfileScreen from './screens/ProfileScreen'
import BarbershopsScreen from './screens/BarbershopsScreen'
import BarbershopFormScreen from './screens/BarbershopFormScreen'
import BarbershopPhotosScreen from './screens/BarbershopPhotosScreen'
import BarbersScreen from './screens/BarbersScreen'
import BarberFormScreen from './screens/BarberFormScreen'
import ClientsScreen from './screens/ClientsScreen'
import ClientFormScreen from './screens/ClientFormScreen'
import { AuthProvider, useAuth } from './contexts/AuthContext'

const Stack = createStackNavigator()

// Componente de Loading
const LoadingScreen = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color="#667eea" />
  </View>
)

// Componente de Navegação Principal
const AppNavigator = () => {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return <LoadingScreen />
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {isAuthenticated ? (
          // Stack para usuários autenticados
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="BarbershopDetail" component={BarbershopDetailScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Barbershops" component={BarbershopsScreen} />
            <Stack.Screen name="BarbershopForm" component={BarbershopFormScreen} />
            <Stack.Screen name="BarbershopPhotos" component={BarbershopPhotosScreen} />
            <Stack.Screen name="Barbers" component={BarbersScreen} />
            <Stack.Screen name="BarberForm" component={BarberFormScreen} />
            <Stack.Screen name="Clients" component={ClientsScreen} />
            <Stack.Screen name="ClientForm" component={ClientFormScreen} />
          </>
        ) : (
          // Stack para usuários não autenticados
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  )
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2c2c2c',
  },
})
