import { useState, useEffect, useRef, useCallback } from 'react'
import {
  LayoutDashboard, Package, PlusCircle, ShoppingBag, MessageSquare, BarChart3, Settings,
  Pause, Play, Trash2, Truck, X, Check, Upload,
} from 'lucide-react'
import type { User, Figurinha, Pedido, Negociacao, SellerStats } from '../../types'
import { figurinhaService } from '../../services/figurinha.service'
import { pedidoService } from '../../services/pedido.service'
import { negociacaoService } from '../../services/negociacao.service'
import { sellerService } from '../../services/seller.service'
import { Modal } from '../../components/ui/Modal'
import { formatCurrency, formatDate, getOrderStatusLabel, getNegotiationStatusLabel, getInitials } from '../../utils/format'

interface SellerDashboardProps {
  user: User
  onNavigate: (view: string) => void
  onToast: (type: 'success' | 'error', msg: string) => void
}

type TabId = 'inicio' | 'figurinhas' | 'cadastrar' | 'pedidos' | 'negociacoes' | 'faturamento' | 'config'

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'inicio', label: 'Início', icon: <LayoutDashboard size={15} /> },
  { id: 'figurinhas', label: 'Minhas Figurinhas', icon: <Package size={15} /> },
  { id: 'cadastrar', label: 'Cadastrar', icon: <PlusCircle size={15} /> },
  { id: 'pedidos', label: 'Pedidos', icon: <ShoppingBag size={15} /> },
  { id: 'negociacoes', label: 'Negociações', icon: <MessageSquare size={15} /> },
  { id: 'faturamento', label: 'Faturamento', icon: <BarChart3 size={15} /> },
  { id: 'config', label: 'Configurações', icon: <Settings size={15} /> },
]

const SELECTIONS = ['Brasil', 'Argentina', 'França', 'Portugal', 'Alemanha', 'Espanha', 'Croácia', 'Holanda', 'Uruguai', 'Inglaterra']
const POSITIONS = ['Goleiro', 'Zagueiro', 'Lateral', 'Volante', 'Meia', 'Atacante']

const emptyForm = {
  name: '', number: '', selection: '', position: '', rarity: 'comum', condition: 'nova',
  price: '', quantity: '1', description: '',
}

export function SellerDashboard({ user, onNavigate, onToast }: SellerDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabId>('inicio')
  const [stats, setStats] = useState<SellerStats | null>(null)
  const [listings, setListings] = useState<Figurinha[]>([])
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [negociacoes, setNegociacoes] = useState<Negociacao[]>([])
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const [deleteModal, setDeleteModal] = useState<number | null>(null)
  const [shipModal, setShipModal] = useState<{ id: number } | null>(null)
  const [trackingCode, setTrackingCode] = useState('')
  const [cancelModal, setCancelModal] = useState<number | null>(null)
  const [cancelReason, setCancelReason] = useState('')

  const [pixKey, setPixKey] = useState('')
  const [period, setPeriod] = useState<'week' | 'month' | 'quarter'>('month')

  const loadTab = useCallback(async (tab: TabId) => {
    setLoading(true)
    try {
      switch (tab) {
        case 'inicio':
          setStats(await sellerService.stats())
          setNegociacoes(await negociacaoService.list())
          break
        case 'figurinhas':
          setListings(await figurinhaService.myListings())
          break
        case 'pedidos':
          setPedidos(await pedidoService.sellerOrders())
          break
        case 'negociacoes':
          setNegociacoes(await negociacaoService.list())
          break
        case 'faturamento':
          setStats(await sellerService.stats())
          break
      }
    } catch {
      onToast('error', 'Erro ao carregar dados.')
    } finally {
      setLoading(false)
    }
  }, [onToast])

  useEffect(() => { loadTab(activeTab) }, [activeTab, loadTab])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const submitListing = async (e: React.FormEvent) => {
    e.preventDefault()
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    if (imageFile) fd.append('image', imageFile)
    try {
      if (editingId) {
        const updated = await figurinhaService.update(editingId, fd)
        setListings(listings.map((l) => (l.id === editingId ? updated : l)))
        onToast('success', 'Anúncio atualizado!')
      } else {
        const created = await figurinhaService.create(fd)
        setListings([created, ...listings])
        onToast('success', 'Figurinha cadastrada!')
      }
      setForm(emptyForm)
      setEditingId(null)
      setImageFile(null)
      setImagePreview(null)
      setActiveTab('figurinhas')
    } catch {
      onToast('error', 'Erro ao salvar anúncio.')
    }
  }

  const toggleListing = async (id: number) => {
    try {
      const updated = await figurinhaService.toggleStatus(id)
      setListings(listings.map((l) => (l.id === id ? updated : l)))
      onToast('success', 'Status atualizado!')
    } catch {
      onToast('error', 'Erro ao atualizar status.')
    }
  }

  const deleteListing = async (id: number) => {
    try {
      await figurinhaService.delete(id)
      setListings(listings.filter((l) => l.id !== id))
      setDeleteModal(null)
      onToast('success', 'Anúncio removido.')
    } catch {
      onToast('error', 'Erro ao remover anúncio.')
    }
  }

  const editListing = (f: Figurinha) => {
    setForm({
      name: f.name, number: f.number, selection: f.selection,
      position: f.position, rarity: f.rarity, condition: f.condition,
      price: String(f.price), quantity: String(f.quantity), description: f.description ?? '',
    })
    setEditingId(f.id)
    setActiveTab('cadastrar')
  }

  const shipOrder = async () => {
    if (!shipModal) return
    try {
      const updated = await pedidoService.markShipped(shipModal.id, trackingCode)
      setPedidos(pedidos.map((p) => (p.id === shipModal.id ? updated : p)))
      setShipModal(null)
      setTrackingCode('')
      onToast('success', 'Pedido marcado como enviado!')
    } catch {
      onToast('error', 'Erro ao marcar como enviado.')
    }
  }

  const cancelOrder = async () => {
    if (!cancelModal) return
    try {
      const updated = await pedidoService.cancel(cancelModal, cancelReason)
      setPedidos(pedidos.map((p) => (p.id === cancelModal ? updated : p)))
      setCancelModal(null)
      setCancelReason('')
      onToast('success', 'Pedido cancelado.')
    } catch {
      onToast('error', 'Erro ao cancelar pedido.')
    }
  }

  const acceptNeg = async (id: number) => {
    try {
      await negociacaoService.acceptOffer(id)
      setNegociacoes(negociacoes.map((n) => (n.id === id ? { ...n, status: 'aceita' as const } : n)))
      onToast('success', 'Proposta aceita!')
    } catch {
      onToast('error', 'Erro ao aceitar proposta.')
    }
  }

  const rejectNeg = async (id: number) => {
    try {
      await negociacaoService.rejectOffer(id)
      setNegociacoes(negociacoes.map((n) => (n.id === id ? { ...n, status: 'recusada' as const } : n)))
      onToast('success', 'Proposta recusada.')
    } catch {
      onToast('error', 'Erro ao recusar proposta.')
    }
  }

  const statusColor: Record<string, string> = {
    ativo: 'bg-green-500/20 text-green-400',
    pausado: 'bg-amber-500/20 text-amber-400',
    esgotado: 'bg-red-500/20 text-red-400',
    pendente: 'bg-blue-500/20 text-blue-400',
  }

  return (
    <div className="min-h-screen pt-16" style={{ background: 'linear-gradient(180deg, #001a4a 0%, #000d1f 100%)' }}>
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1">
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-5 sticky top-20">
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/10">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-[#002776] flex items-center justify-center text-white font-black text-lg">
                {getInitials(user.name)}
              </div>
              <div>
                <p className="text-white font-bold text-sm">{user.name}</p>
                <p className="text-amber-400 text-[10px] font-bold">Vendedor</p>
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
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Anúncios Ativos', value: stats.active_listings, color: 'text-[#009C3B]' },
                      { label: 'Pedidos Pendentes', value: stats.pending_orders, color: 'text-amber-400' },
                      { label: 'Receita do Mês', value: formatCurrency(stats.monthly_revenue), color: 'text-green-400' },
                      { label: 'Avaliação Média', value: `${stats.avg_rating.toFixed(1)}★`, color: 'text-[#FFDF00]' },
                    ].map((s) => (
                      <div key={s.label} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                        <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
                        <p className="text-white/40 text-xs mt-1">{s.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setActiveTab('cadastrar')} className="flex-1 py-3 rounded-xl bg-[#009C3B]/20 border border-[#009C3B]/30 text-[#009C3B] text-sm font-bold hover:bg-[#009C3B]/30 transition-colors">
                      + Cadastrar figurinha
                    </button>
                    <button onClick={() => setActiveTab('pedidos')} className="flex-1 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-bold hover:bg-amber-500/20 transition-colors">
                      Ver pedidos pendentes
                    </button>
                  </div>
                  {negociacoes.filter((n) => n.status === 'proposta_enviada').length > 0 && (
                    <div className="bg-[#009C3B]/10 border border-[#009C3B]/20 rounded-2xl p-4">
                      <p className="text-[#009C3B] font-bold text-sm mb-2">
                        {negociacoes.filter((n) => n.status === 'proposta_enviada').length} proposta(s) aguardando resposta
                      </p>
                      <button onClick={() => setActiveTab('negociacoes')} className="text-[#009C3B] text-xs hover:underline">
                        Responder agora →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'figurinhas' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-white font-black text-xl">Meus Anúncios</h2>
                    <button onClick={() => { setForm(emptyForm); setEditingId(null); setActiveTab('cadastrar') }}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#009C3B]/20 border border-[#009C3B]/30 text-[#009C3B] text-sm font-bold">
                      <PlusCircle size={14} />
                      Novo
                    </button>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          {['Nº', 'Jogador', 'Seleção', 'Raridade', 'Qtd', 'Preço', 'Status', 'Ações'].map((h) => (
                            <th key={h} className="px-3 py-3 text-white/40 text-[10px] uppercase tracking-widest text-left font-bold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {listings.length === 0 ? (
                          <tr><td colSpan={8} className="px-3 py-8 text-center text-white/30">Nenhum anúncio cadastrado</td></tr>
                        ) : listings.map((f) => (
                          <tr key={f.id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="px-3 py-3 font-mono text-white/50 text-xs">{f.number}</td>
                            <td className="px-3 py-3 text-white text-xs font-medium">{f.name}</td>
                            <td className="px-3 py-3 text-white/60 text-xs">{f.selection}</td>
                            <td className="px-3 py-3 text-white/50 text-xs capitalize">{f.rarity}</td>
                            <td className="px-3 py-3">
                              <span className={`text-xs font-bold px-2 py-1 rounded-full ${f.quantity > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                {f.quantity}
                              </span>
                            </td>
                            <td className="px-3 py-3 text-[#009C3B] font-bold text-xs">{formatCurrency(f.price)}</td>
                            <td className="px-3 py-3">
                              <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${statusColor[f.status] ?? 'bg-white/10 text-white/50'}`}>
                                {f.status}
                              </span>
                            </td>
                            <td className="px-3 py-3 flex items-center gap-1">
                              <button onClick={() => editListing(f)} className="p-1.5 rounded-lg bg-white/10 text-white/50 hover:text-white hover:bg-white/15 transition-colors" title="Editar">
                                <Settings size={12} />
                              </button>
                              <button onClick={() => toggleListing(f.id)} className="p-1.5 rounded-lg bg-white/10 text-white/50 hover:text-white hover:bg-white/15 transition-colors" title={f.status === 'ativo' ? 'Pausar' : 'Ativar'}>
                                {f.status === 'ativo' ? <Pause size={12} /> : <Play size={12} />}
                              </button>
                              <button onClick={() => setDeleteModal(f.id)} className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors" title="Excluir">
                                <Trash2 size={12} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'cadastrar' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">{editingId ? 'Editar Anúncio' : 'Cadastrar Figurinha'}</h2>
                  <form onSubmit={submitListing} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      {[
                        { key: 'name', label: 'Nome do jogador *', type: 'text', required: true },
                        { key: 'number', label: 'Número *', type: 'text', required: true },
                        { key: 'price', label: 'Preço (R$) *', type: 'number', required: true },
                        { key: 'quantity', label: 'Quantidade *', type: 'number', required: true },
                      ].map((f) => (
                        <div key={f.key}>
                          <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">{f.label}</label>
                          <input
                            type={f.type}
                            required={f.required}
                            min={f.type === 'number' ? 0 : undefined}
                            step={f.key === 'price' ? '0.5' : undefined}
                            value={form[f.key as keyof typeof form]}
                            onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                            className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#FFDF00]"
                          />
                        </div>
                      ))}
                      <div>
                        <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">Seleção *</label>
                        <select required value={form.selection} onChange={(e) => setForm({ ...form, selection: e.target.value })}
                          className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#FFDF00]">
                          <option value="" className="bg-[#001a4a]">Selecione...</option>
                          {SELECTIONS.map((s) => <option key={s} value={s} className="bg-[#001a4a]">{s}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">Posição</label>
                        <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })}
                          className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#FFDF00]">
                          <option value="" className="bg-[#001a4a]">Selecione...</option>
                          {POSITIONS.map((p) => <option key={p} value={p} className="bg-[#001a4a]">{p}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">Raridade</label>
                        <select value={form.rarity} onChange={(e) => setForm({ ...form, rarity: e.target.value })}
                          className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#FFDF00]">
                          <option value="comum" className="bg-[#001a4a]">Comum</option>
                          <option value="rara" className="bg-[#001a4a]">Rara</option>
                          <option value="brilhante" className="bg-[#001a4a]">Brilhante</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">Estado de conservação</label>
                        <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}
                          className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#FFDF00]">
                          <option value="nova" className="bg-[#001a4a]">Nova</option>
                          <option value="usada" className="bg-[#001a4a]">Usada</option>
                        </select>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">Descrição adicional</label>
                      <textarea
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        placeholder="Detalhes adicionais sobre a figurinha..."
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#FFDF00] h-20 resize-none"
                      />
                    </div>

                    <div className="mb-5">
                      <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">Imagem</label>
                      <input type="file" ref={fileRef} accept="image/*" className="hidden" onChange={handleImageChange} />
                      <div
                        onClick={() => fileRef.current?.click()}
                        className="border-2 border-dashed border-white/15 rounded-xl p-4 text-center cursor-pointer hover:border-white/30 transition-colors"
                      >
                        {imagePreview ? (
                          <img src={imagePreview} alt="preview" className="h-20 object-contain mx-auto rounded" />
                        ) : (
                          <>
                            <Upload size={24} className="text-white/20 mx-auto mb-2" />
                            <p className="text-white/40 text-xs">Clique para selecionar uma imagem</p>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button type="button" onClick={() => { setActiveTab('figurinhas'); setEditingId(null); setForm(emptyForm) }}
                        className="px-6 py-3 rounded-xl bg-white/10 text-white/70 font-bold text-sm">
                        Cancelar
                      </button>
                      <button type="submit" className="flex-1 py-3 rounded-xl text-white font-bold text-sm"
                        style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}>
                        {editingId ? 'Salvar alterações' : 'Cadastrar figurinha'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'pedidos' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Pedidos Recebidos</h2>
                  <div className="bg-white/5 border border-white/10 rounded-2xl overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          {['Ref', 'Comprador', 'Figurinha', 'Valor', 'Data', 'Status', 'Controles'].map((h) => (
                            <th key={h} className="px-3 py-3 text-white/40 text-[10px] uppercase tracking-widest text-left font-bold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {pedidos.length === 0 ? (
                          <tr><td colSpan={7} className="px-3 py-8 text-center text-white/30">Nenhum pedido recebido</td></tr>
                        ) : pedidos.map((p) => (
                          <tr key={p.id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="px-3 py-3 font-mono text-white/50 text-xs">#{p.id}</td>
                            <td className="px-3 py-3 text-white text-xs">{p.buyer_name}</td>
                            <td className="px-3 py-3 text-white/60 text-xs">{p.figurinha_name}</td>
                            <td className="px-3 py-3 text-[#009C3B] font-bold text-xs">{formatCurrency(p.price)}</td>
                            <td className="px-3 py-3 text-white/50 text-xs">{formatDate(p.created_at)}</td>
                            <td className="px-3 py-3">
                              <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-white/10 text-white/60">
                                {getOrderStatusLabel(p.status)}
                              </span>
                            </td>
                            <td className="px-3 py-3 flex gap-1">
                              {p.status === 'pago' && (
                                <>
                                  <button onClick={() => setShipModal({ id: p.id })}
                                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-500/20 text-blue-400 text-xs font-bold hover:bg-blue-500/30">
                                    <Truck size={11} />
                                    Despachar
                                  </button>
                                  <button onClick={() => setCancelModal(p.id)}
                                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/10 text-red-400 text-xs font-bold hover:bg-red-500/20">
                                    <X size={11} />
                                    Cancelar
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'negociacoes' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Negociações Recebidas</h2>
                  {negociacoes.length === 0 ? (
                    <div className="text-center py-16">
                      <MessageSquare size={40} className="text-white/20 mx-auto mb-3" />
                      <p className="text-white/40">Nenhuma negociação recebida</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {negociacoes.map((n) => (
                        <div key={n.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-white font-bold text-sm">{n.figurinha_name}</span>
                              <span className="text-[#FFDF00] font-mono text-xs bg-[#FFDF00]/10 px-2 py-0.5 rounded-full">#{n.figurinha_number}</span>
                            </div>
                            <p className="text-white/40 text-xs">Comprador: {n.buyer_name}</p>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-white/50 text-xs">Original: {formatCurrency(n.figurinha_price)}</span>
                              {n.current_offer && (
                                <span className="text-[#FFDF00] font-bold text-xs">Proposta: {formatCurrency(n.current_offer)}</span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              n.status === 'proposta_enviada' ? 'bg-amber-500/20 text-amber-300' :
                              n.status === 'aceita' ? 'bg-green-500/20 text-green-300' :
                              'bg-blue-500/20 text-blue-300'
                            }`}>
                              {getNegotiationStatusLabel(n.status)}
                            </span>
                            {n.status === 'proposta_enviada' && (
                              <div className="flex gap-1">
                                <button onClick={() => rejectNeg(n.id)} className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors" title="Recusar">
                                  <X size={14} />
                                </button>
                                <button onClick={() => acceptNeg(n.id)} className="p-1.5 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors" title="Aceitar">
                                  <Check size={14} />
                                </button>
                              </div>
                            )}
                            <button onClick={() => onNavigate(`negociacao-${n.id}`)} className="text-white/40 text-xs hover:text-white transition-colors">
                              Ir para chat →
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'faturamento' && stats && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                      <p className="text-white/40 text-xs uppercase tracking-widest mb-2">Saldo disponível</p>
                      <p className="text-3xl font-black text-[#009C3B]">{formatCurrency(stats.available_balance)}</p>
                      <div className="mt-4 space-y-2">
                        <input
                          type="text"
                          placeholder="Chave Pix"
                          value={pixKey}
                          onChange={(e) => setPixKey(e.target.value)}
                          className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-[#FFDF00]"
                        />
                        <button
                          onClick={() => {
                            if (!pixKey) { onToast('error', 'Informe a chave Pix.'); return }
                            sellerService.requestWithdraw(pixKey, stats.available_balance)
                              .then(() => onToast('success', 'Saque solicitado!'))
                              .catch(() => onToast('error', 'Erro ao solicitar saque.'))
                          }}
                          className="w-full py-2.5 rounded-xl font-bold text-sm text-[#002776]"
                          style={{ background: '#FFDF00' }}
                        >
                          Solicitar saque
                        </button>
                      </div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-white/40 text-xs uppercase tracking-widest">Faturamento</p>
                        <select
                          value={period}
                          onChange={(e) => setPeriod(e.target.value as typeof period)}
                          className="bg-white/5 border border-white/15 rounded-lg px-2 py-1 text-white text-xs focus:outline-none"
                        >
                          <option value="week" className="bg-[#001a4a]">Semana</option>
                          <option value="month" className="bg-[#001a4a]">Mês</option>
                          <option value="quarter" className="bg-[#001a4a]">Trimestre</option>
                        </select>
                      </div>
                      <p className="text-3xl font-black text-green-400">{formatCurrency(stats.monthly_revenue)}</p>
                      <p className="text-white/40 text-xs mt-1">Receita líquida do período</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'config' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Configurações</h2>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-5 max-w-md">
                    <p className="text-white/40 text-sm">Configurações de perfil em breve.</p>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <Modal isOpen={deleteModal !== null} onClose={() => setDeleteModal(null)} title="Confirmar exclusão" size="sm">
        <p className="text-white/60 text-sm mb-4">Tem certeza que deseja remover este anúncio? Esta ação não pode ser desfeita.</p>
        <div className="flex gap-3">
          <button onClick={() => setDeleteModal(null)} className="flex-1 py-2.5 rounded-xl bg-white/10 text-white/70 font-bold text-sm">Cancelar</button>
          <button onClick={() => deleteModal && deleteListing(deleteModal)} className="flex-1 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-sm hover:bg-red-500/30">Excluir</button>
        </div>
      </Modal>

      <Modal isOpen={shipModal !== null} onClose={() => setShipModal(null)} title="Confirmar envio" size="sm">
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Código de rastreamento"
            value={trackingCode}
            onChange={(e) => setTrackingCode(e.target.value)}
            className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#009C3B]"
          />
          <div className="flex gap-3">
            <button onClick={() => setShipModal(null)} className="flex-1 py-2.5 rounded-xl bg-white/10 text-white/70 font-bold text-sm">Cancelar</button>
            <button onClick={shipOrder} className="flex-1 py-2.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}>
              <Truck size={14} /> Confirmar envio
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={cancelModal !== null} onClose={() => setCancelModal(null)} title="Cancelar pedido" size="sm">
        <div className="space-y-3">
          <textarea
            required
            placeholder="Justificativa obrigatória..."
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-red-500 h-20 resize-none"
          />
          <div className="flex gap-3">
            <button onClick={() => setCancelModal(null)} className="flex-1 py-2.5 rounded-xl bg-white/10 text-white/70 font-bold text-sm">Voltar</button>
            <button onClick={cancelOrder} disabled={!cancelReason}
              className="flex-1 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-sm disabled:opacity-40 hover:bg-red-500/30">
              Confirmar cancelamento
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
