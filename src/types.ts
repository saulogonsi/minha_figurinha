export type UserRole = 'comprador' | 'vendedor' | 'admin' | 'ambos';
export type UserStatus = 'ativo' | 'suspenso' | 'banido';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatar: string;
  rating: number;
  salesCount: number;
  joinDate: string;
}

export type RarityType = 'comum' | 'rara' | 'brilhante';
export type ConditionType = 'nova' | 'usada';

export interface Figurinha {
  id: string;
  name: string;
  number: string;
  selection: string;
  position: string;
  rarity: RarityType;
  condition: ConditionType;
  price: number;
  quantity: number;
  imageUrl?: string;
  description: string;
  sellerId: string;
  sellerName: string;
  sellerRating: number;
  sellerVerified: boolean;
}

export type OrderStatus = 'aguardando_pagamento' | 'enviado' | 'entregue' | 'cancelado';

export interface Pedido {
  id: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  figurinhaId: string;
  figurinhaName: string;
  figurinhaNumber: string;
  figurinhaSelection: string;
  price: number;
  quantity: number;
  status: OrderStatus;
  date: string;
}

export type NegotiationStatus = 'em_andamento' | 'proposta_enviada' | 'aceita' | 'recusada' | 'concluida';

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isOffer?: boolean;
  offerAmount?: number;
}

export interface Negociacao {
  id: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  figurinhaId: string;
  figurinhaName: string;
  figurinhaNumber: string;
  figurinhaSelection: string;
  figurinhaPrice: number;
  currentOffer?: number;
  status: NegotiationStatus;
  lastMessage: string;
  messages: Message[];
}

export type MissingStatus = 'faltando' | 'encontrada' | 'pedida';

export interface Faltante {
  id: string;
  name: string;
  number: string;
  selection: string;
  position: string;
  rarity: RarityType;
  status: MissingStatus;
}

export interface Denuncia {
  id: string;
  targetId: string;
  targetType: 'anuncio' | 'usuario';
  targetName: string;
  reason: string;
  reporterName: string;
  status: 'pendente' | 'arquivada' | 'resolvida';
  date: string;
}

export interface GlobalState {
  users: User[];
  figurinhas: Figurinha[];
  pedidos: Pedido[];
  negociacoes: Negociacao[];
  faltantes: Faltante[];
  denuncias: Denuncia[];
  commissionRate: number;      // e.g. 10 for 10%
  currentUser: User | null;     // null means public visitor
}
