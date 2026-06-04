import api from './api'
import type { SellerStats, FaturamentoStats } from '../types'

export const sellerService = {
  async stats(): Promise<SellerStats> {
    const { data } = await api.get<{ data: SellerStats }>('/seller/stats')
    return data.data
  },

  async faturamento(period: 'week' | 'month' | 'quarter' = 'month'): Promise<FaturamentoStats> {
    const { data } = await api.get<{ data: FaturamentoStats }>('/seller/faturamento', {
      params: { period },
    })
    return data.data
  },

  async requestWithdraw(pix_key: string, amount: number): Promise<void> {
    await api.post('/seller/saque', { pix_key, amount })
  },
}
