import api from './api'
import type { Faltante } from '../types'

export const faltanteService = {
  async list(): Promise<Faltante[]> {
    const { data } = await api.get<{ data: Faltante[] }>('/buyer/faltantes')
    return data.data
  },

  async add(payload: Omit<Faltante, 'id' | 'user_id'>): Promise<Faltante> {
    const { data } = await api.post<{ data: Faltante }>('/buyer/faltantes', payload)
    return data.data
  },

  async updateStatus(id: number, status: string): Promise<Faltante> {
    const { data } = await api.patch<{ data: Faltante }>(`/buyer/faltantes/${id}`, { status })
    return data.data
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/buyer/faltantes/${id}`)
  },
}
