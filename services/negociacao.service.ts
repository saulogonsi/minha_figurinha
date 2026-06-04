import api from './api'
import type { Negociacao, Message } from '../types'

export const negociacaoService = {
  async list(): Promise<Negociacao[]> {
    const { data } = await api.get<{ data: Negociacao[] }>('/negociacoes')
    return data.data
  },

  async get(id: number): Promise<Negociacao> {
    const { data } = await api.get<{ data: Negociacao }>(`/negociacoes/${id}`)
    return data.data
  },

  async start(figurinha_id: number): Promise<Negociacao> {
    const { data } = await api.post<{ data: Negociacao }>('/negociacoes', { figurinha_id })
    return data.data
  },

  async sendMessage(id: number, text: string): Promise<Message> {
    const { data } = await api.post<{ data: Message }>(`/negociacoes/${id}/messages`, { text })
    return data.data
  },

  async makeOffer(id: number, amount: number): Promise<Message> {
    const { data } = await api.post<{ data: Message }>(`/negociacoes/${id}/offer`, { amount })
    return data.data
  },

  async acceptOffer(id: number): Promise<Negociacao> {
    const { data } = await api.patch<{ data: Negociacao }>(`/negociacoes/${id}/accept`)
    return data.data
  },

  async rejectOffer(id: number, reason?: string): Promise<Negociacao> {
    const { data } = await api.patch<{ data: Negociacao }>(`/negociacoes/${id}/reject`, { reason })
    return data.data
  },

  async counterOffer(id: number, amount: number): Promise<Negociacao> {
    const { data } = await api.patch<{ data: Negociacao }>(`/negociacoes/${id}/counter`, { amount })
    return data.data
  },
}
