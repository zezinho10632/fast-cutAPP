import React from 'react'
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Alert,
  StatusBar,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useAuth } from '../contexts/AuthContext'

const ProfileScreen = ({ navigation }) => {
  const { user, logout, loading } = useAuth()

  const handleLogout = () => {
    Alert.alert(
      'Confirmar Logout',
      'Tem certeza que deseja sair da sua conta?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout()
              // A navegação será controlada automaticamente pelo estado de autenticação
            } catch (error) {
              Alert.alert('Erro', 'Erro ao fazer logout. Tente novamente.')
            }
          },
        },
      ]
    )
  }

  // Verificar se o usuário é admin
  const isAdmin = user?.tipoUsuario?.toLowerCase() === 'admin' || user?.isAdmin === true

  const adminOptions = [
    {
      id: 'admin-1',
      title: 'Gerenciar Agendamentos',
      icon: 'calendar',
      description: 'Visualizar e gerenciar todos os agendamentos',
      onPress: () => {
        Alert.alert('Agendamentos', 'Funcionalidade de gerenciamento de agendamentos em desenvolvimento.')
      },
    },
    {
      id: 'admin-2',
      title: 'Gerenciar Serviços',
      icon: 'cut',
      description: 'Adicionar, editar e remover serviços',
      onPress: () => {
        Alert.alert('Serviços', 'Funcionalidade de gerenciamento de serviços em desenvolvimento.')
      },
    },
    {
      id: 'admin-3',
      title: 'Gerenciar Barbeiros',
      icon: 'people',
      description: 'Cadastrar e gerenciar barbeiros',
      onPress: () => {
        navigation.navigate('Barbers')
      },
    },
    {
      id: 'admin-4',
      title: 'Gerenciar Clientes',
      icon: 'person-add',
      description: 'Visualizar e gerenciar clientes',
      onPress: () => {
        navigation.navigate('Clients')
      },
    },
    {
      id: 'admin-5',
      title: 'Gerenciar Barbearias',
      icon: 'storefront',
      description: 'Cadastrar e gerenciar barbearias',
      onPress: () => {
        navigation.navigate('Barbershops')
      },
    },
  ]

  const regularOptions = [
    {
      id: '1',
      title: 'Editar Perfil',
      icon: 'person-outline',
      onPress: () => {
        Alert.alert('Em breve', 'Funcionalidade de edição de perfil em desenvolvimento.')
      },
    },
    {
      id: '2',
      title: 'Meus Agendamentos',
      icon: 'calendar-outline',
      onPress: () => {
        Alert.alert('Em breve', 'Funcionalidade de agendamentos em desenvolvimento.')
      },
    },
    {
      id: '3',
      title: 'Favoritos',
      icon: 'heart-outline',
      onPress: () => {
        Alert.alert('Em breve', 'Funcionalidade de favoritos em desenvolvimento.')
      },
    },
    {
      id: '4',
      title: 'Configurações',
      icon: 'settings-outline',
      onPress: () => {
        Alert.alert('Em breve', 'Funcionalidade de configurações em desenvolvimento.')
      },
    },
    {
      id: '5',
      title: 'Ajuda e Suporte',
      icon: 'help-circle-outline',
      onPress: () => {
        Alert.alert('Em breve', 'Funcionalidade de ajuda em desenvolvimento.')
      },
    },
  ]

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4a4a4a" />
      
      {/* Header */}
      <LinearGradient colors={['#4a4a4a', '#2c2c2c']} style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Perfil</Text>
        
        <View style={styles.headerRight} />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Info */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={60} color="#8B7355" />
            </View>
          </View>
          
          <Text style={styles.userName}>{user?.nome || 'Usuário'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'email@exemplo.com'}</Text>
          
          {user?.tipoUsuario && (
            <View style={[styles.userTypeBadge, isAdmin && styles.adminBadge]}>
              <Text style={styles.userTypeText}>
                {isAdmin ? 'Administrador' : user.tipoUsuario?.toLowerCase() === 'cliente' ? 'Cliente' : 'Barbeiro'}
              </Text>
            </View>
          )}
        </View>

        {/* Admin Options */}
        {isAdmin && (
          <View style={styles.adminSection}>
            <Text style={styles.sectionTitle}>Painel Administrativo</Text>
            <View style={styles.optionsSection}>
              {adminOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={styles.optionItem}
                  onPress={option.onPress}
                >
                  <View style={styles.optionLeft}>
                    <View style={[styles.optionIcon, styles.adminOptionIcon]}>
                      <Ionicons name={option.icon} size={24} color="#fff" />
                    </View>
                    <View style={styles.optionTextContainer}>
                      <Text style={styles.optionTitle}>{option.title}</Text>
                      <Text style={styles.optionDescription}>{option.description}</Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#ccc" />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Regular Profile Options */}
        <View style={styles.regularSection}>
          <Text style={styles.sectionTitle}>
            {isAdmin ? 'Opções Pessoais' : 'Opções do Perfil'}
          </Text>
          <View style={styles.optionsSection}>
            {regularOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={styles.optionItem}
                onPress={option.onPress}
              >
                <View style={styles.optionLeft}>
                  <View style={styles.optionIcon}>
                    <Ionicons name={option.icon} size={24} color="#8B7355" />
                  </View>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#ccc" />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loading}
        >
          <Ionicons name="log-out-outline" size={24} color="#ff4444" />
          <Text style={styles.logoutText}>Sair da Conta</Text>
        </TouchableOpacity>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>FastCut v1.0.0</Text>
          <Text style={styles.appInfoText}>© 2024 FastCut. Todos os direitos reservados.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  headerRight: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  profileSection: {
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingVertical: 30,
    marginBottom: 20,
  },
  avatarContainer: {
    marginBottom: 20,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#8B7355',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2C2C2C',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 16,
    color: '#666',
    marginBottom: 15,
  },
  userTypeBadge: {
    backgroundColor: '#8B7355',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  adminBadge: {
    backgroundColor: '#667eea',
  },
  userTypeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  adminSection: {
    marginBottom: 20,
  },
  regularSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C2C2C',
    marginBottom: 15,
    marginLeft: 20,
  },
  optionsSection: {
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  adminOptionIcon: {
    backgroundColor: '#667eea',
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C2C2C',
  },
  optionDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    paddingVertical: 18,
    borderRadius: 12,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#ff4444',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ff4444',
    marginLeft: 10,
  },
  appInfo: {
    alignItems: 'center',
    paddingBottom: 30,
  },
  appInfoText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
  },
})

export default ProfileScreen