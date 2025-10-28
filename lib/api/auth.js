import axios from 'axios'

// Usar apenas rota interna do Next (proxy server-side)
const API_BASE_URL = '/api/proxy'

// Criar instância do axios com configurações base
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 segundos
})

// Nada de interceptors no cliente; autenticação é tratada no servidor via NextAuth

// Função para fazer login
export const loginUser = async (credentials) => {
  try {
    const response = await apiClient.post('/api/auth/login', {
      email: credentials.email,
      senha: credentials.password
    })
    
    // Verificar diferentes formatos de resposta da API
    if (response.data && response.data.token) {
      const userData = response.data.user || response.data.usuario || {
        id: response.data.id,
        name: response.data.name || response.data.nome,
        email: response.data.email,
        role: response.data.role || response.data.cargo || 'user'
      }
      
      return {
        success: true,
        user: userData,
        token: response.data.token
      }
    }
    
    // Se não tem token mas tem success: true, pode ser formato diferente
    if (response.data.success === true) {
      return {
        success: true,
        user: response.data.user || response.data.usuario,
        token: response.data.token || response.data.accessToken
      }
    }
    
    return {
      success: false,
      message: response.data.message || response.data.erro || 'Credenciais inválidas'
    }
  } catch (error) {
    // Verificar se é erro 401 (credenciais inválidas)
    if (error.response?.status === 401) {
      return {
        success: false,
        message: 'Email ou senha incorretos'
      }
    }
    
    // Verificar se é erro 400 (bad request)
    if (error.response?.status === 400) {
      return {
        success: false,
        message: error.response.data?.message || 'Dados inválidos'
      }
    }
    
    return {
      success: false,
      message: error.response?.data?.message || error.response?.data?.erro || 'Erro de conexão com o servidor'
    }
  }
}

// Função para fazer logout
export const logoutUser = async () => {
  try {
    // Chamar endpoint de logout no backend (via proxy interno)
    await apiClient.post('/api/auth/logout')
  } catch (error) {
    // Silencioso
  } 
}

// Função para verificar se usuário está autenticado
export const isAuthenticated = () => {
  // Usa sessão do NextAuth no front via useSession; aqui sempre false por padrão
  return false
}

// Função para obter dados do usuário
export const getCurrentUser = () => {
  // Dados do usuário devem vir de useSession; manter compatibilidade
  return null
}

// Função para validar token
export const validateToken = async () => {
  try {
    const response = await apiClient.get('/api/auth/validate')
    return response.data.valid
  } catch (error) {
    return false
  }
}

export default apiClient
