import api from './api'
import type { Favorito } from '../types'

export const favoritoService = {
  async list(): Promise<Favorito[]> {
    const { data } = await api.get<{ data: Favorito[] }>('/buyer/favoritos')
    return data.data
  },

  async toggle(figurinha_id: number): Promise<{ favorited: boolean }> {
    const { data } = await api.post<{ data: { favorited: boolean } }>('/buyer/favoritos/toggle', {
      figurinha_id,
    })
    return data.data
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/buyer/favoritos/${id}`)
  },
}
