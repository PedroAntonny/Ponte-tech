'use client'

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { User, AuthResponse } from '@/types'
import { toast } from 'sonner'

interface AuthContextData {
  user: User | null
  loading: boolean
  signIn: (email: string, senha: string) => Promise<void>
  signUp: (nome: string, email: string, senha: string) => Promise<void>
  signOut: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')

    if (token && userData) {
      setUser(JSON.parse(userData))
    }
    setLoading(false)
  }, [])

  async function signIn(email: string, senha: string) {
    try {
      const response = await api.post<AuthResponse>('/auth/login', {
        email,
        senha,
      })

      const { user, access_token } = response

      localStorage.setItem('token', access_token)
      localStorage.setItem('user', JSON.stringify(user))

      setUser(user)
      toast.success('Login realizado com sucesso!')
      router.push('/dashboard')
    } catch (error: any) {
      const message =
        error.response?.data?.message || error.message || 'Erro ao fazer login'
      toast.error(message)
      throw new Error(message)
    }
  }

  async function signUp(nome: string, email: string, senha: string) {
    try {
      const response = await api.post<AuthResponse>('/auth/register', {
        nome,
        email,
        senha,
      })

      const { user, access_token } = response

      localStorage.setItem('token', access_token)
      localStorage.setItem('user', JSON.stringify(user))

      setUser(user)
      toast.success('Conta criada com sucesso!')
      router.push('/dashboard')
    } catch (error: any) {
      const message =
        error.response?.data?.message || error.message || 'Erro ao criar conta'
      toast.error(message)
      throw new Error(message)
    }
  }

  function signOut() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    toast.success('Você saiu da conta')
    router.push('/login')
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        signOut,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}
