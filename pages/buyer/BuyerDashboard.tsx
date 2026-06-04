import { useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard, BookMarked, Heart, MessageSquare, ShoppingBag, History, Settings,
  Star, Search, Plus, X, Check, ChevronDown,
} from 'lucide-react'
import type { User, Faltante, Favorito, Negociacao, Pedido, BuyerStats } from '../../types'
import { StickerCard } from '../../components/StickerCard'
import { faltanteService } from '../../services/faltante.service'
import { favoritoService } from '../../services/favorito.service'
import { negociacaoService } from '../../services/negociacao.service'
import { pedidoService } from '../../services/pedido.service'
import { formatCurrency, formatDate, getOrderStatusLabel, getNegotiationStatusLabel, getRarityLabel } from '../../utils/format'
import { getInitials } from '../../utils/format'

interface BuyerDashboardProps {
  user: User
  onNavigate: (view: string) => void
  onToast: (type: 'success' | 'error', msg: string) => void
}

type TabId = 'inicio' | 'faltantes' | 'favoritos' | 'negociacoes' | 'pedidos' | 'historico' | 'config'

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'inicio', label: 'Painel Inicial', icon: <LayoutDashboard size={15} /> },
  { id: 'faltantes', label: 'Minhas Faltantes', icon: <BookMarked size={15} /> },
  { id: 'favoritos', label: 'Favoritos', icon: <Heart size={15} /> },
  { id: 'negociacoes', label: 'Negociações Ativas', icon: <MessageSquare size={15} /> },
  { id: 'pedidos', label: 'Meus Pedidos', icon: <ShoppingBag size={15} /> },
  { id: 'historico', label: 'Avaliações / Histórico', icon: <History size={15} /> },
  { id: 'config', label: 'Configurações', icon: <Settings size={15} /> },
]

const ORDER_STATUS_COLORS: Record<string, string> = {
  aguardando_pagamento: 'bg-amber-500/20 text-amber-300',
  pago: 'bg-blue-500/20 text-blue-300',
  enviado: 'bg-blue-600/20 text-blue-300',
  entregue: 'bg-green-500/20 text-green-300',
  cancelado: 'bg-red-500/20 text-red-300',
  disputa: 'bg-red-700/20 text-red-400',
}

export function BuyerDashboard({ user, onNavigate, onToast }: BuyerDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabId>('inicio')
  const [stats, setStats] = useState<BuyerStats | null>(null)
  const [faltantes, setFaltantes] = useState<Faltante[]>([])
  const [favoritos, setFavoritos] = useState<Favorito[]>([])
  const [negociacoes, setNegociacoes] = useState<Negociacao[]>([])
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [loading, setLoading] = useState(false)
  const [configForm, setConfigForm] = useState({ name: user.name, email: user.email })

  const [showAddFaltante, setShowAddFaltante] = useState(false)
  const [newFaltante, setNewFaltante] = useState<{ name: string; number: string; selection: string; position: string; rarity: 'comum' | 'rara' | 'brilhante' }>({ name: '', number: '', selection: '', position: '', rarity: 'comum' })

  const [ratings, setRatings] = useState<Record<number, { rating: number; comment: string }>>({})

  const loadTab = useCallback(async (tab: TabId) => {
    setLoading(true)
    try {
      switch (tab) {
        case 'inicio': {
          const [falt, pedsData, negsData] = await Promise.all([
            faltanteService.list(),
            pedidoService.myOrders(),
            negociacaoService.list(),
          ])
          setFaltantes(falt)
          setPedidos(pedsData)
          setNegociacoes(negsData)
          setStats({
            missing_count: falt.filter((f) => f.status === 'faltando').length,
            active_orders: pedsData.filter((p) => p.status !== 'entregue' && p.status !== 'cancelado').length,
            active_negotiations: negsData.filter((n) => n.status === 'em_andamento' || n.status === 'proposta_enviada').length,
            album_progress: Math.round(((640 - falt.filter((f) => f.status === 'faltando').length) / 640) * 100),
            collected: falt.filter((f) => f.status === 'encontrada').length,
            ordered: falt.filter((f) => f.status === 'pedida').length,
          })
          break
        }
        case 'faltantes':
          setFaltantes(await faltanteService.list())
          break
        case 'favoritos':
          setFavoritos(await favoritoService.list())
          break
        case 'negociacoes':
          setNegociacoes(await negociacaoService.list())
          break
        case 'pedidos':
          setPedidos(await pedidoService.myOrders())
          break
        case 'historico':
          setPedidos(await pedidoService.myOrders())
          break
      }
    } catch {
      onToast('error', 'Erro ao carregar dados.')
    } finally {
      setLoading(false)
    }
  }, [onToast])

  useEffect(() => {
    loadTab(activeTab)
  }, [activeTab, loadTab])

  const addFaltante = async () => {
    try {
      const created = await faltanteService.add({ ...newFaltante, status: 'faltando' })
      setFaltantes([...faltantes, created])
      setShowAddFaltante(false)
      setNewFaltante({ name: '', number: '', selection: '', position: '', rarity: 'comum' as const })
      onToast('success', 'Figurinha adicionada à lista de faltantes!')
    } catch {
      onToast('error', 'Erro ao adicionar figurinha.')
    }
  }

  const updateFaltanteStatus = async (id: number, status: string) => {
    try {
      const updated = await faltanteService.updateStatus(id, status)
      setFaltantes(faltantes.map((f) => (f.id === id ? updated : f)))
      onToast('success', 'Status atualizado!')
    } catch {
      onToast('error', 'Erro ao atualizar status.')
    }
  }

  const removeFavorito = async (id: number) => {
    try {
      await favoritoService.remove(id)
      setFavoritos(favoritos.filter((f) => f.id !== id))
      onToast('success', 'Removido dos favoritos.')
    } catch {
      onToast('error', 'Erro ao remover favorito.')
    }
  }

  const confirmReceived = async (pedidoId: number) => {
    try {
      const updated = await pedidoService.confirmReceived(pedidoId)
      setPedidos(pedidos.map((p) => (p.id === pedidoId ? updated : p)))
      onToast('success', 'Recebimento confirmado!')
    } catch {
      onToast('error', 'Erro ao confirmar recebimento.')
    }
  }

  const submitRating = async (pedidoId: number) => {
    const r = ratings[pedidoId]
    if (!r) return
    try {
      await pedidoService.rate(pedidoId, r)
      onToast('success', 'Avaliação enviada!')
    } catch {
      onToast('error', 'Erro ao enviar avaliação.')
    }
  }

  const card = (label: string, value: string | number, color = 'text-white') => (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
      <p className={`text-2xl font-black ${color}`}>{value}</p>
      <p className="text-white/40 text-xs mt-1">{label}</p>
    </div>
  )

  return (
    <div className="min-h-screen pt-16" style={{ background: 'linear-gradient(180deg, #001a4a 0%, #000d1f 100%)' }}>
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1">
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-5 sticky top-20">
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/10">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#009C3B] to-[#002776] flex items-center justify-center text-white font-black text-lg">
                {getInitials(user.name)}
              </div>
              <div>
                <p className="text-white font-bold text-sm">{user.name}</p>
                <p className="text-[#FFDF00] text-[10px] font-bold">Colecionador</p>
              </div>
            </div>
            <nav className="space-y-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    activeTab === tab.id
                      ? 'bg-[#002776] text-white shadow-lg'
                      : 'text-white/50 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        <main className="lg:col-span-3 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-2 border-[#009C3B] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {activeTab === 'inicio' && stats && (
                <div className="space-y-4">
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-white font-black text-lg">Progresso do Álbum</h2>
                      <span className="text-[#009C3B] font-black text-2xl">{stats.album_progress}%</span>
                    </div>
                    <div className="w-full h-4 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{ width: `${stats.album_progress}%`, background: 'linear-gradient(90deg, #009C3B, #FFDF00, #002776)' }}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3 mt-4">
                      {card('Coladas', 640 - stats.missing_count, 'text-green-400')}
                      {card('A caminho', stats.ordered, 'text-blue-400')}
                      {card('Faltando', stats.missing_count, 'text-red-400')}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {card('Pedidos em andamento', stats.active_orders, 'text-amber-400')}
                    {card('Negociações ativas', stats.active_negotiations, 'text-[#FFDF00]')}
                  </div>
                </div>
              )}

              {activeTab === 'faltantes' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-white font-black text-xl">Minhas Faltantes</h2>
                    <button
                      onClick={() => setShowAddFaltante(true)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#009C3B]/20 border border-[#009C3B]/30 text-[#009C3B] text-sm font-bold hover:bg-[#009C3B]/30 transition-colors"
                    >
                      <Plus size={14} />
                      Adicionar
                    </button>
                  </div>

                  {showAddFaltante && (
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                        {[
                          { key: 'number', label: 'Número', placeholder: '#123' },
                          { key: 'name', label: 'Jogador', placeholder: 'Nome do jogador' },
                          { key: 'selection', label: 'Seleção', placeholder: 'Ex: Brasil' },
                          { key: 'position', label: 'Posição', placeholder: 'Ex: Atacante' },
                        ].map((field) => (
                          <div key={field.key}>
                            <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1">{field.label}</label>
                            <input
                              type="text"
                              placeholder={field.placeholder}
                              value={newFaltante[field.key as keyof typeof newFaltante]}
                              onChange={(e) => setNewFaltante({ ...newFaltante, [field.key]: e.target.value })}
                              className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-[#009C3B]"
                            />
                          </div>
                        ))}
                        <div>
                          <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1">Raridade</label>
                          <select
                            value={newFaltante.rarity}
                            onChange={(e) => setNewFaltante({ ...newFaltante, rarity: e.target.value as 'comum' | 'rara' | 'brilhante' })}
                            className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-[#009C3B]"
                          >
                            <option value="comum" className="bg-[#001a4a]">Comum</option>
                            <option value="rara" className="bg-[#001a4a]">Rara</option>
                            <option value="brilhante" className="bg-[#001a4a]">Brilhante</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => setShowAddFaltante(false)} className="px-4 py-2 rounded-xl bg-white/10 text-white/60 text-sm font-bold">Cancelar</button>
                        <button onClick={addFaltante} className="px-4 py-2 rounded-xl bg-[#009C3B] text-white text-sm font-bold">Adicionar</button>
                      </div>
                    </div>
                  )}

                  <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          {['Nº', 'Jogador', 'País', 'Raridade', 'Status', 'Ação'].map((h) => (
                            <th key={h} className="px-3 py-3 text-white/40 text-[10px] uppercase tracking-widest text-left font-bold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {faltantes.length === 0 ? (
                          <tr><td colSpan={6} className="px-3 py-8 text-center text-white/30 text-sm">Nenhuma figurinha na lista</td></tr>
                        ) : faltantes.map((f) => (
                          <tr key={f.id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="px-3 py-3 font-mono text-white/50 text-xs">{f.number}</td>
                            <td className="px-3 py-3 text-white font-medium">{f.name}</td>
                            <td className="px-3 py-3 text-white/60">{f.selection}</td>
                            <td className="px-3 py-3 text-white/50">{getRarityLabel(f.rarity)}</td>
                            <td className="px-3 py-3">
                              <div className="relative inline-block">
                                <select
                                  value={f.status}
                                  onChange={(e) => updateFaltanteStatus(f.id, e.target.value)}
                                  className="appearance-none text-xs font-bold rounded-lg px-2.5 py-1.5 pr-6 cursor-pointer focus:outline-none bg-white/10 text-white border border-white/15"
                                >
                                  <option value="faltando" className="bg-[#001a4a]">Faltando</option>
                                  <option value="encontrada" className="bg-[#001a4a]">Encontrada</option>
                                  <option value="pedida" className="bg-[#001a4a]">Pedida</option>
                                </select>
                                <ChevronDown size={10} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
                              </div>
                            </td>
                            <td className="px-3 py-3">
                              <button
                                onClick={() => onNavigate(`marketplace?search=${f.name}`)}
                                className="flex items-center gap-1 text-[#009C3B] text-xs font-bold hover:underline"
                              >
                                <Search size={12} />
                                Buscar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'favoritos' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Favoritos</h2>
                  {favoritos.length === 0 ? (
                    <div className="text-center py-16">
                      <Heart size={40} className="text-white/20 mx-auto mb-3" />
                      <p className="text-white/40">Nenhum favorito ainda</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {favoritos.map((fav) => (
                        <div key={fav.id} className="relative">
                          <StickerCard
                            figurinha={fav.figurinha}
                            onViewDetails={(id) => onNavigate(`detail-${id}`)}
                          />
                          <button
                            onClick={() => removeFavorito(fav.id)}
                            className="absolute top-2 left-2 p-1.5 rounded-full bg-red-900/80 text-red-300 hover:bg-red-800 transition-colors"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'negociacoes' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Negociações Ativas</h2>
                  {negociacoes.length === 0 ? (
                    <div className="text-center py-16">
                      <MessageSquare size={40} className="text-white/20 mx-auto mb-3" />
                      <p className="text-white/40">Nenhuma negociação ativa</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {negociacoes.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => onNavigate(`negociacao-${n.id}`)}
                          className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/10 transition-colors text-left flex items-center gap-3"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[#FFDF00] font-mono text-xs bg-[#FFDF00]/10 px-2 py-0.5 rounded-full">#{n.figurinha_number}</span>
                              <span className="text-white font-bold text-sm">{n.figurinha_name}</span>
                            </div>
                            <p className="text-white/40 text-xs">{n.last_message}</p>
                          </div>
                          <div className="text-right">
                            {n.current_offer && (
                              <p className="text-[#009C3B] font-bold text-sm">{formatCurrency(n.current_offer)}</p>
                            )}
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              n.status === 'proposta_enviada' ? 'bg-amber-500/20 text-amber-300' :
                              n.status === 'aceita' ? 'bg-green-500/20 text-green-300' :
                              n.status === 'recusada' ? 'bg-red-500/20 text-red-300' :
                              'bg-blue-500/20 text-blue-300'
                            }`}>
                              {getNegotiationStatusLabel(n.status)}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'pedidos' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Meus Pedidos</h2>
                  <div className="bg-white/5 border border-white/10 rounded-2xl overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          {['Ref', 'Figurinha', 'Vendedor', 'Valor', 'Data', 'Status', 'Ações'].map((h) => (
                            <th key={h} className="px-3 py-3 text-white/40 text-[10px] uppercase tracking-widest text-left font-bold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {pedidos.length === 0 ? (
                          <tr><td colSpan={7} className="px-3 py-8 text-center text-white/30">Nenhum pedido encontrado</td></tr>
                        ) : pedidos.map((p) => (
                          <tr key={p.id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="px-3 py-3 font-mono text-white/50 text-xs">#{p.id}</td>
                            <td className="px-3 py-3 text-white text-xs">{p.figurinha_name}</td>
                            <td className="px-3 py-3 text-white/60 text-xs">{p.seller_name}</td>
                            <td className="px-3 py-3 text-[#009C3B] font-bold text-xs">{formatCurrency(p.price)}</td>
                            <td className="px-3 py-3 text-white/50 text-xs">{formatDate(p.created_at)}</td>
                            <td className="px-3 py-3">
                              <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${ORDER_STATUS_COLORS[p.status] ?? 'bg-white/10 text-white/50'}`}>
                                {getOrderStatusLabel(p.status)}
                              </span>
                            </td>
                            <td className="px-3 py-3">
                              {p.status === 'enviado' && (
                                <button
                                  onClick={() => confirmReceived(p.id)}
                                  className="flex items-center gap-1 text-green-400 text-xs font-bold hover:underline"
                                >
                                  <Check size={12} />
                                  Recebi
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'historico' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Histórico de Compras</h2>
                  <div className="space-y-3">
                    {pedidos.filter((p) => p.status === 'entregue').length === 0 ? (
                      <div className="text-center py-16">
                        <History size={40} className="text-white/20 mx-auto mb-3" />
                        <p className="text-white/40">Nenhuma compra concluída ainda</p>
                      </div>
                    ) : pedidos.filter((p) => p.status === 'entregue').map((p) => (
                      <div key={p.id} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="text-white font-bold text-sm">{p.figurinha_name}</p>
                            <p className="text-white/40 text-xs">Vendedor: {p.seller_name} • {formatDate(p.created_at)}</p>
                          </div>
                          <p className="text-[#009C3B] font-black">{formatCurrency(p.price)}</p>
                        </div>
                        <div>
                          <p className="text-white/40 text-xs mb-2">Avaliar vendedor:</p>
                          <div className="flex items-center gap-1 mb-2">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <button
                                key={i}
                                onClick={() => setRatings({ ...ratings, [p.id]: { ...(ratings[p.id] ?? { comment: '' }), rating: i + 1 } })}
                                className="transition-colors"
                              >
                                <Star
                                  size={18}
                                  className={i < (ratings[p.id]?.rating ?? 0) ? 'text-amber-400 fill-amber-400' : 'text-white/20'}
                                />
                              </button>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Comentário (opcional)"
                              value={ratings[p.id]?.comment ?? ''}
                              onChange={(e) => setRatings({ ...ratings, [p.id]: { ...(ratings[p.id] ?? { rating: 0 }), comment: e.target.value } })}
                              className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-[#009C3B]"
                            />
                            <button
                              onClick={() => submitRating(p.id)}
                              disabled={!ratings[p.id]?.rating}
                              className="px-4 py-2 rounded-xl bg-[#009C3B]/20 border border-[#009C3B]/30 text-[#009C3B] text-xs font-bold disabled:opacity-40 hover:bg-[#009C3B]/30 transition-colors"
                            >
                              Avaliar
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'config' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Configurações</h2>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-5 max-w-md">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">Nome Completo</label>
                        <input
                          type="text"
                          value={configForm.name}
                          onChange={(e) => setConfigForm({ ...configForm, name: e.target.value })}
                          className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#009C3B]"
                        />
                      </div>
                      <div>
                        <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">E-mail</label>
                        <input
                          type="email"
                          value={configForm.email}
                          onChange={(e) => setConfigForm({ ...configForm, email: e.target.value })}
                          className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#009C3B]"
                        />
                      </div>
                      <button
                        onClick={() => onToast('success', 'Informações salvas!')}
                        className="w-full py-3 rounded-xl text-white font-bold text-sm"
                        style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}
                      >
                        Gravar Informações
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
