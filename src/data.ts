import { User, Figurinha, Pedido, Negociacao, Faltante, Denuncia, GlobalState } from './types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user_comprador',
    name: 'Thiago Silva Colecionador',
    email: 'comprador@teste.com',
    role: 'comprador',
    status: 'ativo',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
    rating: 4.8,
    salesCount: 0,
    joinDate: '2026-01-15'
  },
  {
    id: 'user_vendedor',
    name: 'José Carlos das Figurinhas',
    email: 'vendedor@teste.com',
    role: 'vendedor',
    status: 'ativo',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=120',
    rating: 4.9,
    salesCount: 142,
    joinDate: '2025-10-02'
  },
  {
    id: 'user_admin',
    name: 'Diretor Copa Hub',
    email: 'admin@teste.com',
    role: 'admin',
    status: 'ativo',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120',
    rating: 5.0,
    salesCount: 0,
    joinDate: '2025-05-01'
  }
];

export const INITIAL_FIGURINHAS: Figurinha[] = [
  {
    id: 'fig_1',
    name: 'Neymar Jr',
    number: 'BRA-10',
    selection: 'Brasil',
    position: 'Atacante',
    rarity: 'brilhante',
    condition: 'nova',
    price: 45.00,
    quantity: 3,
    description: 'Neymar Jr Camisa 10 do Brasil. Figurinha brilhante lendária em estado impecável, recém-tirada do pacotinho. Protegida em sleeve.',
    sellerId: 'user_vendedor',
    sellerName: 'José Carlos das Figurinhas',
    sellerRating: 4.9,
    sellerVerified: true
  },
  {
    id: 'fig_2',
    name: 'Lionel Messi',
    number: 'ARG-10',
    selection: 'Argentina',
    position: 'Atacante',
    rarity: 'brilhante',
    condition: 'nova',
    price: 60.00,
    quantity: 1,
    description: 'Lionel Messi brilhante dourada especial. Raridade máxima da Copa do Mundo. Item de colecionador extremo.',
    sellerId: 'user_vendedor',
    sellerName: 'José Carlos das Figurinhas',
    sellerRating: 4.9,
    sellerVerified: true
  },
  {
    id: 'fig_3',
    name: 'Kylian Mbappé',
    number: 'FRA-10',
    selection: 'França',
    position: 'Atacante',
    rarity: 'brilhante',
    condition: 'nova',
    price: 38.50,
    quantity: 2,
    description: 'Mbappé camisa 10 da seleção francesa, em estado excelente.',
    sellerId: 'user_vendedor',
    sellerName: 'José Carlos das Figurinhas',
    sellerRating: 4.9,
    sellerVerified: true
  },
  {
    id: 'fig_4',
    name: 'Cristiano Ronaldo',
    number: 'POR-07',
    selection: 'Portugal',
    position: 'Atacante',
    rarity: 'rara',
    condition: 'nova',
    price: 50.00,
    quantity: 1,
    description: 'CR7 Legendário! Mítico atacante de Portugal, figurinha rara de borda dourada. Envio imediato em embalagem rígida.',
    sellerId: 'user_vendedor',
    sellerName: 'José Carlos das Figurinhas',
    sellerRating: 4.9,
    sellerVerified: true
  },
  {
    id: 'fig_5',
    name: 'Vinícius Júnior',
    number: 'BRA-11',
    selection: 'Brasil',
    position: 'Atacante',
    rarity: 'brilhante',
    condition: 'nova',
    price: 32.00,
    quantity: 5,
    description: 'Vini Jr brilhante! Camisa 7 do Real Madrid e destaque absoluto da Seleção Brasileira.',
    sellerId: 'user_vendedor',
    sellerName: 'José Carlos das Figurinhas',
    sellerRating: 4.9,
    sellerVerified: true
  },
  {
    id: 'fig_6',
    name: 'Luka Modrić',
    number: 'CRO-10',
    selection: 'Croácia',
    position: 'Meio-Campo',
    rarity: 'rara',
    condition: 'nova',
    price: 18.00,
    quantity: 2,
    description: 'Luka Modric mestre croata. Item em ótimo estado, conservado em pasta de colecionador.',
    sellerId: 'user_vendedor',
    sellerName: 'José Carlos das Figurinhas',
    sellerRating: 4.9,
    sellerVerified: true
  },
  {
    id: 'fig_7',
    name: 'Alisson Becker',
    number: 'BRA-01',
    selection: 'Brasil',
    position: 'Goleiro',
    rarity: 'comum',
    condition: 'nova',
    price: 4.50,
    quantity: 8,
    description: 'Goleiro titular do Brasil, figurinha comum porém essencial para quem quer completar o álbum rápido.',
    sellerId: 'user_vendedor',
    sellerName: 'José Carlos das Figurinhas',
    sellerRating: 4.9,
    sellerVerified: true
  },
  {
    id: 'fig_8',
    name: 'Richarlison',
    number: 'BRA-09',
    selection: 'Brasil',
    position: 'Atacante',
    rarity: 'comum',
    condition: 'usada',
    price: 3.00,
    quantity: 12,
    description: 'Pombo! Leve detalhe na ponta superior direita, mas ótima para completar álbum secundário.',
    sellerId: 'user_vendedor',
    sellerName: 'José Carlos das Figurinhas',
    sellerRating: 4.9,
    sellerVerified: true
  }
];

export const INITIAL_PEDIDOS: Pedido[] = [
  {
    id: 'ped_1',
    buyerId: 'user_comprador',
    buyerName: 'Thiago Silva Colecionador',
    sellerId: 'user_vendedor',
    sellerName: 'José Carlos das Figurinhas',
    figurinhaId: 'fig_5',
    figurinhaName: 'Vinícius Júnior',
    figurinhaNumber: 'BRA-11',
    figurinhaSelection: 'Brasil',
    price: 32.00,
    quantity: 1,
    status: 'enviado',
    date: '2026-06-01'
  },
  {
    id: 'ped_2',
    buyerId: 'user_comprador',
    buyerName: 'Thiago Silva Colecionador',
    sellerId: 'user_vendedor',
    sellerName: 'José Carlos das Figurinhas',
    figurinhaId: 'fig_7',
    figurinhaName: 'Alisson Becker',
    figurinhaNumber: 'BRA-01',
    figurinhaSelection: 'Brasil',
    price: 4.50,
    quantity: 2,
    status: 'entregue',
    date: '2026-05-28'
  }
];

export const INITIAL_NEGOCIACOES: Negociacao[] = [
  {
    id: 'nego_1',
    buyerId: 'user_comprador',
    buyerName: 'Thiago Silva Colecionador',
    sellerId: 'user_vendedor',
    sellerName: 'José Carlos das Figurinhas',
    figurinhaId: 'fig_2',
    figurinhaName: 'Lionel Messi',
    figurinhaNumber: 'ARG-10',
    figurinhaSelection: 'Argentina',
    figurinhaPrice: 60.00,
    currentOffer: 52.00,
    status: 'proposta_enviada',
    lastMessage: 'Thiago enviou uma proposta de preço de R$ 52,00',
    messages: [
      {
        id: 'm1',
        senderId: 'user_comprador',
        senderName: 'Thiago Silva Colecionador',
        text: 'Olá José! Tudo bem? Tenho interesse nessa figurinha do Messi. Você aceitaria fazer por R$ 50?',
        timestamp: '2026-06-03T14:30:00Z'
      },
      {
        id: 'm2',
        senderId: 'user_vendedor',
        senderName: 'José Carlos das Figurinhas',
        text: 'Olá amigo! R$ 50 fica um pouco baixo pois a figurinha está 100% perfeita na embalagem plástica contra raios UV. Mas posso fechar em R$ 55.',
        timestamp: '2026-06-03T15:10:00Z'
      },
      {
        id: 'm3',
        senderId: 'user_comprador',
        senderName: 'Thiago Silva Colecionador',
        text: 'Que tal racharmos a diferença e fazermos por R$ 52? Se aceitar, fecho agora mesmo!',
        timestamp: '2026-06-04T10:15:00Z',
        isOffer: true,
        offerAmount: 52.00
      }
    ]
  },
  {
    id: 'nego_2',
    buyerId: 'user_comprador',
    buyerName: 'Thiago Silva Colecionador',
    sellerId: 'user_vendedor',
    sellerName: 'José Carlos das Figurinhas',
    figurinhaId: 'fig_4',
    figurinhaName: 'Cristiano Ronaldo',
    figurinhaNumber: 'POR-07',
    figurinhaSelection: 'Portugal',
    figurinhaPrice: 50.00,
    currentOffer: 45.00,
    status: 'recusada',
    lastMessage: 'Proposta recusada pelo vendedor.',
    messages: [
      {
        id: 'm4',
        senderId: 'user_comprador',
        senderName: 'Thiago Silva Colecionador',
        text: 'Olá! Aceita R$ 35 pelo CR7?',
        timestamp: '2026-06-01T09:00:00Z'
      },
      {
        id: 'm5',
        senderId: 'user_vendedor',
        senderName: 'José Carlos das Figurinhas',
        text: 'Muito baixo, amigo! Cristiano Ronaldo é lenda de ouro.',
        timestamp: '2026-06-01T10:00:00Z'
      },
      {
        id: 'm6',
        senderId: 'user_comprador',
        senderName: 'Thiago Silva Colecionador',
        text: 'E R$ 45?',
        timestamp: '2026-06-01T11:00:00Z',
        isOffer: true,
        offerAmount: 45.00
      },
      {
        id: 'm7',
        senderId: 'user_vendedor',
        senderName: 'José Carlos das Figurinhas',
        text: 'Desculpe, menos de R$ 48 não compensa tirar da coleção principal.',
        timestamp: '2026-06-01T12:00:00Z'
      }
    ]
  }
];

export const INITIAL_FALTANTES: Faltante[] = [
  { id: 'f_1', name: 'Neymar Jr', number: 'BRA-10', selection: 'Brasil', position: 'Atacante', rarity: 'brilhante', status: 'pedida' },
  { id: 'f_2', name: 'Lionel Messi', number: 'ARG-10', selection: 'Argentina', position: 'Atacante', rarity: 'brilhante', status: 'faltando' },
  { id: 'f_3', name: 'Kylian Mbappé', number: 'FRA-10', selection: 'França', position: 'Atacante', rarity: 'brilhante', status: 'faltando' },
  { id: 'f_4', name: 'Cristiano Ronaldo', number: 'POR-07', selection: 'Portugal', position: 'Atacante', rarity: 'rara', status: 'faltando' },
  { id: 'f_5', name: 'Robert Lewandowski', number: 'POL-09', selection: 'Polônia', position: 'Atacante', rarity: 'rara', status: 'faltando' },
  { id: 'f_6', name: 'Kevin De Bruyne', number: 'BEL-07', selection: 'Bélgica', position: 'Meio-Campo', rarity: 'rara', status: 'encontrada' },
  { id: 'f_7', name: 'Harry Kane', number: 'ENG-09', selection: 'Inglaterra', position: 'Atacante', rarity: 'comum', status: 'encontrada' },
  { id: 'f_8', name: 'Federico Valverde', number: 'URU-15', selection: 'Uruguai', position: 'Meio-Campo', rarity: 'comum', status: 'encontrada' },
  { id: 'f_9', name: 'Alisson Becker', number: 'BRA-01', selection: 'Brasil', position: 'Goleiro', rarity: 'comum', status: 'encontrada' },
  { id: 'f_10', name: 'Son Heung-min', number: 'KOR-07', selection: 'Coreia do Sul', position: 'Atacante', rarity: 'rara', status: 'faltando' }
];

export const INITIAL_DENUNCIAS: Denuncia[] = [
  {
    id: 'den_1',
    targetId: 'fig_8',
    targetType: 'anuncio',
    targetName: 'Richarlison (BRA-09)',
    reason: 'Vendedor cadastrou foto com rasgo grande dizendo que o estado é novo.',
    reporterName: 'Carlos Mário Colecionador',
    status: 'pendente',
    date: '2026-06-03'
  },
  {
    id: 'den_2',
    targetId: 'user_vendedor',
    targetType: 'usuario',
    targetName: 'José Carlos das Figurinhas',
    reason: 'Demora excessiva para responder propostas e aceitar pagamentos.',
    reporterName: 'André Mendes',
    status: 'arquivada',
    date: '2026-05-15'
  }
];

export const LOCAL_STORAGE_KEY = 'minha_figurinha_state';

export function getSavedState(): GlobalState {
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (data) {
    try {
      const parsed = JSON.parse(data);
      // Ensure we have currentUser restored or default to visitor
      return parsed;
    } catch (e) {
      console.error('Erro ao ler estado do localStorage', e);
    }
  }

  // default initial state
  return {
    users: INITIAL_USERS,
    figurinhas: INITIAL_FIGURINHAS,
    pedidos: INITIAL_PEDIDOS,
    negociacoes: INITIAL_NEGOCIACOES,
    faltantes: INITIAL_FALTANTES,
    denuncias: INITIAL_DENUNCIAS,
    commissionRate: 12, // 12% default commission
    currentUser: null, // visitor initially
  };
}

export function saveState(state: GlobalState) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
}
