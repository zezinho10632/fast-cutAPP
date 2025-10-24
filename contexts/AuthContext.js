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

  // Verificar sessão ao inicializar
  useEffect(() => {
    checkUserSession();
  }, []);

  const checkUserSession = async () => {
    try {
      const result = await authService.checkSession();
      if (result.success) {
        setUser(result.data.user);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.log('Nenhuma sessão ativa');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      // Verificar credenciais de admin mockadas primeiro (acesso offline)
      if (email === 'admin@barbearia.com' && password === 'admin123') {
        const adminUser = {
          id: 'admin-001',
          nome: 'Administrador',
          email: 'admin@barbearia.com',
          tipo_usuario: 'admin',
          sobrenome: 'Sistema',
          telefone: '(11) 99999-9999'
        };
        
        setUser(adminUser);
        setIsAuthenticated(true);
        return {
          success: true,
          message: 'Login de administrador realizado com sucesso!'
        };
      }
      
      // Tentar login normal via API
      const result = await authService.login(email, password);
      
      if (result.success) {
        setUser(result.data.user);
        setIsAuthenticated(true);
        return {
          success: true,
          message: result.data.message
        };
      } else {
        return {
          success: false,
          error: result.error
        };
      }
    } catch (error) {
      // Se houver erro de conexão e as credenciais forem de admin, permitir acesso offline
      if (email === 'admin@barbearia.com' && password === 'admin123') {
        const adminUser = {
          id: 'admin-001',
          nome: 'Administrador',
          email: 'admin@barbearia.com',
          tipo_usuario: 'admin',
          sobrenome: 'Sistema',
          telefone: '(11) 99999-9999'
        };
        
        setUser(adminUser);
        setIsAuthenticated(true);
        return {
          success: true,
          message: 'Login de administrador realizado com sucesso (modo offline)!'
        };
      }
      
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
      return result;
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
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    checkUserSession
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};