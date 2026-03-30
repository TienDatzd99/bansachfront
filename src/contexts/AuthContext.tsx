import React, { createContext, useContext, useEffect, useState } from 'react'
import { authApi } from '../services/api'

export interface UserInfo {
  id: number
  email: string
  full_name?: string
  image_url?: string
  phone?: string
  roles: string[]
}

interface AuthContextType {
  user: UserInfo | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, full_name: string) => Promise<void>
  logout: () => void
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserInfo | null>(null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      authApi
        .me()
        .then((res) => setUser(res.data))
        .catch(() => {
          localStorage.removeItem('token')
          setToken(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [token])

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password })
    const { access_token, user: u } = res.data
    localStorage.setItem('token', access_token)
    setToken(access_token)
    setUser(u)
  }

  const register = async (email: string, password: string, full_name: string) => {
    const normalizedName = full_name.trim().replace(/\s+/g, ' ')
    const [first, ...rest] = normalizedName.split(' ')
    const first_name = first || normalizedName || 'User'
    const last_name = rest.join(' ') || first_name

    await authApi.register({ email, password, first_name, last_name })
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    window.location.href = '/login'
  }

  const isAdmin = user?.roles?.includes('ROLE_ADMIN') ?? false

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
