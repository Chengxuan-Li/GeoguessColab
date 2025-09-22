import React, { createContext, useContext, useEffect, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { UserRole } from '@geoguesscolab/shared'
import { api } from '../lib/api'

interface User {
  role: UserRole
  userId: string
  sessionId?: string
  nickname?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (adminPassword: string) => Promise<void>
  logout: () => Promise<void>
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(null)

  // Fetch current user
  const { data: currentUser, isLoading, refetch } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      try {
        const response = await api.get('/auth/me')
        return response.data.data
      } catch (error) {
        // If not authenticated, return null
        return null
      }
    },
    retry: false,
  })

  // Update user state when currentUser changes
  useEffect(() => {
    setUser(currentUser || null)
  }, [currentUser])


  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (adminPassword: string) => {
      const response = await api.post('/auth/admin/login', { adminPassword })
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
    },
    onError: (error: any) => {
      throw new Error(error.response?.data?.error || 'Login failed')
    },
  })

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await api.post('/auth/logout')
    },
    onSuccess: () => {
      setUser(null)
      queryClient.clear()
    },
  })

  const login = async (adminPassword: string) => {
    await loginMutation.mutateAsync(adminPassword)
  }

  const logout = async () => {
    await logoutMutation.mutateAsync()
  }

  const refresh = async () => {
    await refetch()
  }

  const value: AuthContextType = {
    user,
    isLoading: isLoading || loginMutation.isPending || logoutMutation.isPending,
    isAuthenticated: !!user,
    login,
    logout,
    refresh,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
