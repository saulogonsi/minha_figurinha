import { useState, useCallback } from 'react'
import { authService } from '../services/auth.service'
import type { User } from '../types'

export function useAuth() {
  const [user, setUser] = useState<User | null>(() => authService.getCurrentUser())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true)
    setError(null)
    try {
      const { user } = await authService.login({ email, password })
      setUser(user)
      return user
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Credenciais inválidas. Verifique seu e-mail e senha.'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const register = useCallback(
    async (payload: {
      name: string
      email: string
      password: string
      password_confirmation: string
      role: string
    }) => {
      setLoading(true)
      setError(null)
      try {
        const { user } = await authService.register(payload)
        setUser(user)
        return user
      } catch (err: unknown) {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Erro ao criar conta. Verifique os dados informados.'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [],
  )

  const logout = useCallback(async () => {
    await authService.logout()
    setUser(null)
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    clearError,
  }
}
