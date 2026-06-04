import api from './api'
import type { Pedido } from '../types'

export const pedidoService = {
  async myOrders(): Promise<Pedido[]> {
    const { data } = await api.get<{ data: Pedido[] }>('/buyer/pedidos')
    return data.data
  },

  async sellerOrders(): Promise<Pedido[]> {
    const { data } = await api.get<{ data: Pedido[] }>('/seller/pedidos')
    return data.data
  },

  async get(id: number): Promise<Pedido> {
    const { data } = await api.get<{ data: Pedido }>(`/pedidos/${id}`)
    return data.data
  },

  async create(payload: { figurinha_id: number; quantity: number; payment_method: string }): Promise<Pedido> {
    const { data } = await api.post<{ data: Pedido }>('/buyer/pedidos', payload)
    return data.data
  },

  async confirmReceived(id: number): Promise<Pedido> {
    const { data } = await api.patch<{ data: Pedido }>(`/buyer/pedidos/${id}/confirm`)
    return data.data
  },

  async openDispute(id: number, reason: string): Promise<Pedido> {
    const { data } = await api.patch<{ data: Pedido }>(`/buyer/pedidos/${id}/dispute`, { reason })
    return data.data
  },

  async markShipped(id: number, tracking_code: string): Promise<Pedido> {
    const { data } = await api.patch<{ data: Pedido }>(`/seller/pedidos/${id}/ship`, { tracking_code })
    return data.data
  },

  async cancel(id: number, reason: string): Promise<Pedido> {
    const { data } = await api.patch<{ data: Pedido }>(`/seller/pedidos/${id}/cancel`, { reason })
    return data.data
  },

  async rate(id: number, payload: { rating: number; comment: string }): Promise<void> {
    await api.post(`/buyer/pedidos/${id}/rate`, payload)
  },
}
