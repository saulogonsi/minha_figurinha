import api from './api'
import type { User, Figurinha, Pedido, Denuncia, Selecao, Raridade, Posicao, AdminStats } from '../types'

export const adminService = {
  async stats(): Promise<AdminStats> {
    const { data } = await api.get<{ data: AdminStats }>('/admin/stats')
    return data.data
  },

  async users(search?: string): Promise<User[]> {
    const { data } = await api.get<{ data: User[] }>('/admin/users', { params: { search } })
    return data.data
  },

  async getUser(id: number): Promise<User> {
    const { data } = await api.get<{ data: User }>(`/admin/users/${id}`)
    return data.data
  },

  async updateUser(id: number, payload: Partial<User>): Promise<User> {
    const { data } = await api.put<{ data: User }>(`/admin/users/${id}`, payload)
    return data.data
  },

  async suspendUser(id: number, reason: string, until?: string): Promise<User> {
    const { data } = await api.patch<{ data: User }>(`/admin/users/${id}/suspend`, { reason, until })
    return data.data
  },

  async banUser(id: number, reason: string): Promise<User> {
    const { data } = await api.patch<{ data: User }>(`/admin/users/${id}/ban`, { reason })
    return data.data
  },

  async reactivateUser(id: number): Promise<User> {
    const { data } = await api.patch<{ data: User }>(`/admin/users/${id}/reactivate`)
    return data.data
  },

  async listings(): Promise<Figurinha[]> {
    const { data } = await api.get<{ data: Figurinha[] }>('/admin/anuncios')
    return data.data
  },

  async approveListing(id: number): Promise<Figurinha> {
    const { data } = await api.patch<{ data: Figurinha }>(`/admin/anuncios/${id}/approve`)
    return data.data
  },

  async pauseListing(id: number): Promise<Figurinha> {
    const { data } = await api.patch<{ data: Figurinha }>(`/admin/anuncios/${id}/pause`)
    return data.data
  },

  async removeListing(id: number, reason: string): Promise<void> {
    await api.delete(`/admin/anuncios/${id}`, { data: { reason } })
  },

  async orders(): Promise<Pedido[]> {
    const { data } = await api.get<{ data: Pedido[] }>('/admin/pedidos')
    return data.data
  },

  async updateOrderStatus(id: number, status: string): Promise<Pedido> {
    const { data } = await api.patch<{ data: Pedido }>(`/admin/pedidos/${id}/status`, { status })
    return data.data
  },

  async reports(): Promise<Denuncia[]> {
    const { data } = await api.get<{ data: Denuncia[] }>('/admin/denuncias')
    return data.data
  },

  async analyzeReport(id: number, notes: string): Promise<Denuncia> {
    const { data } = await api.patch<{ data: Denuncia }>(`/admin/denuncias/${id}/analyze`, { notes })
    return data.data
  },

  async archiveReport(id: number): Promise<Denuncia> {
    const { data } = await api.patch<{ data: Denuncia }>(`/admin/denuncias/${id}/archive`)
    return data.data
  },

  async getCommission(): Promise<{ rate: number }> {
    const { data } = await api.get<{ data: { rate: number } }>('/admin/comissao')
    return data.data
  },

  async updateCommission(rate: number): Promise<void> {
    await api.put('/admin/comissao', { rate })
  },

  async selecoes(): Promise<Selecao[]> {
    const { data } = await api.get<{ data: Selecao[] }>('/admin/selecoes')
    return data.data
  },

  async createSelecao(name: string): Promise<Selecao> {
    const { data } = await api.post<{ data: Selecao }>('/admin/selecoes', { name })
    return data.data
  },

  async deleteSelecao(id: number): Promise<void> {
    await api.delete(`/admin/selecoes/${id}`)
  },

  async raridades(): Promise<Raridade[]> {
    const { data } = await api.get<{ data: Raridade[] }>('/admin/raridades')
    return data.data
  },

  async posicoes(): Promise<Posicao[]> {
    const { data } = await api.get<{ data: Posicao[] }>('/admin/posicoes')
    return data.data
  },
}
