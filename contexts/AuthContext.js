import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../api/authService';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(null);

  // Verificar sessão ao inicializar
  useEffect(() => {
    checkUserSession();
  }, []);

  const checkUserSession = async () => {
    try {
      setLoading(true);
      
      // Verificar se há token e usuário salvos
      const savedToken = await authService.getToken();
      const savedUser = await authService.getUser();
      
      if (savedToken && savedUser) {
        // Verificar se o token ainda é válido
        const isValid = await authService.isAuthenticated();
        
        if (isValid) {
          setToken(savedToken);
          setUser(savedUser);
          setIsAuthenticated(true);
        } else {
          // Token inválido, limpar dados
          await authService.clearStorage();
          setUser(null);
          setToken(null);
          setIsAuthenticated(false);
        }
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.log('Erro ao verificar sessão:', error);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, senha) => {
    console.log('🔍 [AuthContext] Parâmetros recebidos:');
    console.log('📧 Email recebido:', email);
    console.log('🔐 Senha recebida:', senha);
    console.log('📏 Email length:', email?.length);
    console.log('📏 Senha length:', senha?.length);
    
    setLoading(true);
    try {
      console.log('🚀 [AuthContext] Chamando authService.login com:', { email, senha });
      console.log('🔍 [AuthContext] authService object:', authService);
      console.log('🔍 [AuthContext] authService.login function:', typeof authService.login);
      console.log('🔍 [AuthContext] Argumentos antes da chamada:', arguments);
      console.log('🔍 [AuthContext] Email antes da chamada:', email);
      console.log('🔍 [AuthContext] Senha antes da chamada:', senha);
      const result = await authService.login.call(authService, email, senha);
      
      if (result.success) {
        const userData = {
          id: result.data.usuarioId,
          nome: result.data.nome,
          email: result.data.email,
          tipoUsuario: result.data.tipoUsuario
        };
        
        setUser(userData);
        setToken(result.data.token);
        setIsAuthenticated(true);
        
        return {
          success: true,
          message: 'Login realizado com sucesso!'
        };
      } else {
        return {
          success: false,
          error: result.error
        };
      }
    } catch (error) {
      return {
        success: false,
        error: 'Erro de conexão. Verifique sua internet e tente novamente.'
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const result = await authService.register(userData);
      
      if (result.success) {
        return {
          success: true,
          message: 'Conta criada com sucesso! Faça login para continuar.',
          data: result.data
        };
      } else {
        return {
          success: false,
          error: result.error
        };
      }
    } catch (error) {
      return {
        success: false,
        error: 'Erro inesperado. Tente novamente.'
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      
      return {
        success: true,
        message: 'Logout realizado com sucesso!'
      };
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
      // Mesmo com erro, limpar estado local
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      
      return {
        success: false,
        error: 'Erro ao fazer logout'
      };
    } finally {
      setLoading(false);
    }
  };

  const refreshToken = async () => {
    try {
      const result = await authService.refreshToken();
      
      if (result.success) {
        setToken(result.data.token);
        return true;
      } else {
        // Refresh falhou, fazer logout
        await logout();
        return false;
      }
    } catch (error) {
      console.error('Erro ao renovar token:', error);
      await logout();
      return false;
    }
  };

  // Método para obter httpClient autenticado
  const getHttpClient = () => {
    return authService.getHttpClient();
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    token,
    login,
    register,
    logout,
    refreshToken,
    checkUserSession,
    getHttpClient
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};