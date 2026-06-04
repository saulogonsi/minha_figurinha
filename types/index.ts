export type UserRole = 'comprador' | 'vendedor' | 'admin' | 'ambos'
export type UserStatus = 'ativo' | 'suspenso' | 'banido'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  status: UserStatus
  avatar?: string
  rating: number
  sales_count: number
  created_at: string
  is_verified?: boolean
}

export type RarityType = 'comum' | 'rara' | 'brilhante'
export type ConditionType = 'nova' | 'usada'
export type ListingStatus = 'ativo' | 'pausado' | 'esgotado' | 'pendente'

export interface Figurinha {
  id: number
  name: string
  number: string
  selection: string
  position: string
  rarity: RarityType
  condition: ConditionType
  price: number
  quantity: number
  image_url?: string
  description?: string
  status: ListingStatus
  seller_id: number
  seller_name: string
  seller_rating: number
  seller_verified: boolean
  seller_sales_count: number
  created_at: string
}

export type OrderStatus =
  | 'aguardando_pagamento'
  | 'pago'
  | 'enviado'
  | 'entregue'
  | 'cancelado'
  | 'disputa'

export interface Pedido {
  id: number
  buyer_id: number
  buyer_name: string
  seller_id: number
  seller_name: string
  figurinha_id: number
  figurinha_name: string
  figurinha_number: string
  figurinha_selection: string
  price: number
  quantity: number
  status: OrderStatus
  tracking_code?: string
  cancel_reason?: string
  created_at: string
  updated_at: string
}

export type NegotiationStatus =
  | 'em_andamento'
  | 'proposta_enviada'
  | 'aceita'
  | 'recusada'
  | 'concluida'
  | 'cancelada'

export interface Message {
  id: number
  sender_id: number
  sender_name: string
  text: string
  is_offer: boolean
  offer_amount?: number
  created_at: string
}

export interface Negociacao {
  id: number
  buyer_id: number
  buyer_name: string
  seller_id: number
  seller_name: string
  figurinha_id: number
  figurinha_name: string
  figurinha_number: string
  figurinha_selection: string
  figurinha_price: number
  current_offer?: number
  status: NegotiationStatus
  last_message: string
  messages: Message[]
  created_at: string
}

export type MissingStatus = 'faltando' | 'encontrada' | 'pedida'

export interface Faltante {
  id: number
  user_id: number
  name: string
  number: string
  selection: string
  position: string
  rarity: RarityType
  status: MissingStatus
}

export interface Favorito {
  id: number
  user_id: number
  figurinha_id: number
  figurinha: Figurinha
  created_at: string
}

export interface Denuncia {
  id: number
  target_id: number
  target_type: 'anuncio' | 'usuario'
  target_name: string
  reason: string
  reporter_id: number
  reporter_name: string
  notes?: string
  status: 'pendente' | 'em_analise' | 'arquivada' | 'resolvida'
  created_at: string
}

export interface Selecao {
  id: number
  name: string
  flag?: string
}

export interface Raridade {
  id: number
  name: string
  slug: RarityType
}

export interface Posicao {
  id: number
  name: string
  slug: string
}

export interface ComissaoConfig {
  rate: number
}

export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface ApiResponse<T = unknown> {
  data: T
  message?: string
}

export interface AuthResponse {
  user: User
  token: string
}

export interface FaturamentoStats {
  total_gross: number
  total_commission: number
  total_net: number
  total_sales: number
  monthly_data: { month: string; value: number }[]
}

export interface AdminStats {
  total_users: number
  active_listings: number
  orders_today: number
  total_revenue: number
  pending_reports: number
}

export interface BuyerStats {
  missing_count: number
  active_orders: number
  active_negotiations: number
  album_progress: number
  collected: number
  ordered: number
}

export interface SellerStats {
  active_listings: number
  pending_orders: number
  monthly_revenue: number
  avg_rating: number
  available_balance: number
}
