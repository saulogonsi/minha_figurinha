import api from './api'
import type { Figurinha, PaginatedResponse } from '../types'

export interface FigurinhaFilters {
  search?: string
  selection?: string
  position?: string
  rarity?: string
  condition?: string
  min_price?: number
  max_price?: number
  in_stock?: boolean
  sort?: 'recent' | 'price_asc' | 'price_desc' | 'rating'
  page?: number
  per_page?: number
}

export const figurinhaService = {
  async list(filters: FigurinhaFilters = {}): Promise<PaginatedResponse<Figurinha>> {
    const { data } = await api.get<PaginatedResponse<Figurinha>>('/figurinhas', { params: filters })
    return data
  },

  async get(id: number): Promise<Figurinha> {
    const { data } = await api.get<{ data: Figurinha }>(`/figurinhas/${id}`)
    return data.data
  },

  async featured(): Promise<Figurinha[]> {
    const { data } = await api.get<{ data: Figurinha[] }>('/figurinhas/featured')
    return data.data
  },

  async bySeller(sellerId: number): Promise<Figurinha[]> {
    const { data } = await api.get<{ data: Figurinha[] }>(`/figurinhas/seller/${sellerId}`)
    return data.data
  },

  async similar(id: number): Promise<Figurinha[]> {
    const { data } = await api.get<{ data: Figurinha[] }>(`/figurinhas/${id}/similar`)
    return data.data
  },

  async create(payload: FormData): Promise<Figurinha> {
    const { data } = await api.post<{ data: Figurinha }>('/seller/figurinhas', payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data
  },

  async update(id: number, payload: FormData): Promise<Figurinha> {
    payload.append('_method', 'PUT')
    const { data } = await api.post<{ data: Figurinha }>(`/seller/figurinhas/${id}`, payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data.data
  },

  async toggleStatus(id: number): Promise<Figurinha> {
    const { data } = await api.patch<{ data: Figurinha }>(`/seller/figurinhas/${id}/toggle`)
    return data.data
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/seller/figurinhas/${id}`)
  },

  async myListings(): Promise<Figurinha[]> {
    const { data } = await api.get<{ data: Figurinha[] }>('/seller/figurinhas')
    return data.data
  },
}
