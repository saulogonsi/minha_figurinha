export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(date))
}

export function formatDatetime(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
}

export function getRarityLabel(rarity: string): string {
  const map: Record<string, string> = {
    comum: 'Comum',
    rara: 'Rara',
    brilhante: 'Brilhante',
  }
  return map[rarity] ?? rarity
}

export function getConditionLabel(condition: string): string {
  return condition === 'nova' ? 'Nova' : 'Usada'
}

export function getOrderStatusLabel(status: string): string {
  const map: Record<string, string> = {
    aguardando_pagamento: 'Aguardando Pagamento',
    pago: 'Pago',
    enviado: 'Enviado',
    entregue: 'Entregue',
    cancelado: 'Cancelado',
    disputa: 'Em Disputa',
  }
  return map[status] ?? status
}

export function getNegotiationStatusLabel(status: string): string {
  const map: Record<string, string> = {
    em_andamento: 'Em andamento',
    proposta_enviada: 'Proposta enviada',
    aceita: 'Aceita',
    recusada: 'Recusada',
    concluida: 'Concluída',
    cancelada: 'Cancelada',
  }
  return map[status] ?? status
}

export function getFlagEmoji(selection: string): string {
  const map: Record<string, string> = {
    Brasil: '🇧🇷',
    Argentina: '🇦🇷',
    França: '🇫🇷',
    Portugal: '🇵🇹',
    Croácia: '🇭🇷',
    Alemanha: '🇩🇪',
    Espanha: '🇪🇸',
    Holanda: '🇳🇱',
    Inglaterra: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    Itália: '🇮🇹',
    Uruguai: '🇺🇾',
    Colômbia: '🇨🇴',
    Chile: '🇨🇱',
    México: '🇲🇽',
    Japão: '🇯🇵',
    Coreia: '🇰🇷',
    Marrocos: '🇲🇦',
    Senegal: '🇸🇳',
  }
  return map[selection] ?? '🌍'
}
