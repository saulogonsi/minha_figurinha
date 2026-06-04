import { useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard, Users, Package, ShoppingBag, AlertTriangle, DollarSign, Tag,
  Shield, Ban, UserCheck, Trash2, Pause, Play, Plus, X,
} from 'lucide-react'
import type { User, Figurinha, Pedido, Denuncia, AdminStats } from '../../types'
import { adminService } from '../../services/admin.service'
import { Modal } from '../../components/ui/Modal'
import { formatCurrency, formatDate, getOrderStatusLabel } from '../../utils/format'
import { getInitials } from '../../utils/format'

interface AdminDashboardProps {
  user: User
  onNavigate: (view: string) => void
  onToast: (type: 'success' | 'error', msg: string) => void
}

type TabId = 'inicio' | 'usuarios' | 'anuncios' | 'pedidos' | 'denuncias' | 'comissoes' | 'categorias'

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'inicio', label: 'Início', icon: <LayoutDashboard size={15} /> },
  { id: 'usuarios', label: 'Usuários', icon: <Users size={15} /> },
  { id: 'anuncios', label: 'Anúncios', icon: <Package size={15} /> },
  { id: 'pedidos', label: 'Pedidos', icon: <ShoppingBag size={15} /> },
  { id: 'denuncias', label: 'Denúncias', icon: <AlertTriangle size={15} /> },
  { id: 'comissoes', label: 'Comissões', icon: <DollarSign size={15} /> },
  { id: 'categorias', label: 'Categorias', icon: <Tag size={15} /> },
]

const USER_STATUS_COLORS: Record<string, string> = {
  ativo: 'bg-green-500/20 text-green-400',
  suspenso: 'bg-amber-500/20 text-amber-400',
  banido: 'bg-red-500/20 text-red-400',
}

export function AdminDashboard({ user, onNavigate: _onNavigate, onToast }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabId>('inicio')
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [listings, setListings] = useState<Figurinha[]>([])
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [denuncias, setDenuncias] = useState<Denuncia[]>([])
  const [loading, setLoading] = useState(false)
  const [userSearch, setUserSearch] = useState('')

  const [commission, setCommission] = useState(10)
  const [commissionSaved, setCommissionSaved] = useState(false)

  const [selecoes, setSelecoes] = useState<string[]>([])
  const [newSelecao, setNewSelecao] = useState('')

  const [suspendModal, setSuspendModal] = useState<User | null>(null)
  const [suspendReason, setSuspendReason] = useState('')
  const [banModal, setBanModal] = useState<User | null>(null)
  const [banReason, setBanReason] = useState('')
  const [removeListingModal, setRemoveListingModal] = useState<Figurinha | null>(null)
  const [removeReason, setRemoveReason] = useState('')

  const loadUsers = useCallback(async () => {
    setUsers(await adminService.users(userSearch))
  }, [userSearch])

  const loadTab = useCallback(async (tab: TabId) => {
    setLoading(true)
    try {
      switch (tab) {
        case 'inicio':
          setStats(await adminService.stats())
          break
        case 'usuarios':
          await loadUsers()
          break
        case 'anuncios':
          setListings(await adminService.listings())
          break
        case 'pedidos':
          setPedidos(await adminService.orders())
          break
        case 'denuncias':
          setDenuncias(await adminService.reports())
          break
        case 'comissoes': {
          const c = await adminService.getCommission()
          setCommission(c.rate)
          break
        }
        case 'categorias': {
          const s = await adminService.selecoes()
          setSelecoes(s.map((x) => x.name))
          break
        }
      }
    } catch {
      onToast('error', 'Erro ao carregar dados.')
    } finally {
      setLoading(false)
    }
  }, [onToast, loadUsers])

  useEffect(() => { loadTab(activeTab) }, [activeTab, loadTab])

  useEffect(() => {
    if (activeTab === 'usuarios') {
      const t = setTimeout(() => loadUsers(), 300)
      return () => clearTimeout(t)
    }
  }, [userSearch, activeTab, loadUsers])

  const suspendUser = async () => {
    if (!suspendModal || !suspendReason) return
    try {
      const updated = await adminService.suspendUser(suspendModal.id, suspendReason)
      setUsers(users.map((u) => (u.id === updated.id ? updated : u)))
      setSuspendModal(null)
      setSuspendReason('')
      onToast('success', 'Usuário suspenso.')
    } catch {
      onToast('error', 'Erro ao suspender usuário.')
    }
  }

  const banUser = async () => {
    if (!banModal || !banReason) return
    try {
      const updated = await adminService.banUser(banModal.id, banReason)
      setUsers(users.map((u) => (u.id === updated.id ? updated : u)))
      setBanModal(null)
      setBanReason('')
      onToast('success', 'Usuário banido.')
    } catch {
      onToast('error', 'Erro ao banir usuário.')
    }
  }

  const reactivateUser = async (id: number) => {
    try {
      const updated = await adminService.reactivateUser(id)
      setUsers(users.map((u) => (u.id === id ? updated : u)))
      onToast('success', 'Usuário reativado.')
    } catch {
      onToast('error', 'Erro ao reativar usuário.')
    }
  }

  const toggleListing = async (f: Figurinha) => {
    try {
      const action = f.status === 'ativo' ? adminService.pauseListing : adminService.approveListing
      const updated = await action(f.id)
      setListings(listings.map((l) => (l.id === f.id ? updated : l)))
      onToast('success', 'Status do anúncio atualizado.')
    } catch {
      onToast('error', 'Erro ao atualizar anúncio.')
    }
  }

  const removeListing = async () => {
    if (!removeListingModal || !removeReason) return
    try {
      await adminService.removeListing(removeListingModal.id, removeReason)
      setListings(listings.filter((l) => l.id !== removeListingModal.id))
      setRemoveListingModal(null)
      setRemoveReason('')
      onToast('success', 'Anúncio removido.')
    } catch {
      onToast('error', 'Erro ao remover anúncio.')
    }
  }

  const saveCommission = async () => {
    try {
      await adminService.updateCommission(commission)
      setCommissionSaved(true)
      setTimeout(() => setCommissionSaved(false), 3000)
      onToast('success', 'Taxa de comissão salva!')
    } catch {
      onToast('error', 'Erro ao salvar comissão.')
    }
  }

  const addSelecao = async () => {
    if (!newSelecao.trim()) return
    try {
      await adminService.createSelecao(newSelecao)
      setSelecoes([...selecoes, newSelecao])
      setNewSelecao('')
      onToast('success', 'Seleção adicionada!')
    } catch {
      onToast('error', 'Erro ao adicionar seleção.')
    }
  }

  const archiveReport = async (id: number) => {
    try {
      const updated = await adminService.archiveReport(id)
      setDenuncias(denuncias.map((d) => (d.id === id ? updated : d)))
      onToast('success', 'Denúncia arquivada.')
    } catch {
      onToast('error', 'Erro ao arquivar denúncia.')
    }
  }

  return (
    <div className="min-h-screen pt-16" style={{ background: 'linear-gradient(180deg, #001a4a 0%, #000d1f 100%)' }}>
      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1">
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-5 sticky top-20">
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/10">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FFDF00] to-amber-600 flex items-center justify-center text-[#002776] font-black text-lg">
                {getInitials(user.name)}
              </div>
              <div>
                <p className="text-white font-bold text-sm">{user.name}</p>
                <p className="text-[#FFDF00] text-[10px] font-bold">Administrador</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mb-4 p-3 bg-[#FFDF00]/10 border border-[#FFDF00]/20 rounded-xl">
              <Shield size={14} className="text-[#FFDF00]" />
              <span className="text-[#FFDF00] text-xs font-bold">Diretoria Geral</span>
            </div>
            <nav className="space-y-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    activeTab === tab.id
                      ? 'bg-[#FFDF00] text-[#002776] shadow-lg'
                      : 'text-white/50 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                  {tab.id === 'denuncias' && denuncias.filter((d) => d.status === 'pendente').length > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
                      {denuncias.filter((d) => d.status === 'pendente').length}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        <main className="lg:col-span-3 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-2 border-[#FFDF00] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {activeTab === 'inicio' && stats && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Total de Usuários', value: stats.total_users, color: 'text-blue-400' },
                      { label: 'Anúncios Ativos', value: stats.active_listings, color: 'text-[#009C3B]' },
                      { label: 'Pedidos Hoje', value: stats.orders_today, color: 'text-amber-400' },
                      { label: 'Faturamento Total', value: formatCurrency(stats.total_revenue), color: 'text-[#FFDF00]' },
                    ].map((s) => (
                      <div key={s.label} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center">
                        <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
                        <p className="text-white/40 text-xs mt-1">{s.label}</p>
                      </div>
                    ))}
                  </div>
                  {stats.pending_reports > 0 && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-center gap-3">
                      <AlertTriangle size={18} className="text-red-400" />
                      <p className="text-red-300 text-sm flex-1">
                        <strong>{stats.pending_reports}</strong> denúncia(s) pendente(s) aguardando análise.
                      </p>
                      <button onClick={() => setActiveTab('denuncias')} className="text-red-400 text-xs font-bold hover:underline">
                        Analisar →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'usuarios' && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-white font-black text-xl">Gerenciar Usuários</h2>
                    <input
                      type="text"
                      placeholder="Buscar por nome ou e-mail..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-[#FFDF00] w-56"
                    />
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          {['Nome', 'E-mail', 'Tipo', 'Cadastro', 'Status', 'Ações'].map((h) => (
                            <th key={h} className="px-3 py-3 text-white/40 text-[10px] uppercase tracking-widest text-left font-bold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {users.length === 0 ? (
                          <tr><td colSpan={6} className="px-3 py-8 text-center text-white/30">Nenhum usuário encontrado</td></tr>
                        ) : users.map((u) => (
                          <tr key={u.id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="px-3 py-3 text-white font-medium text-xs">{u.name}</td>
                            <td className="px-3 py-3 text-white/60 text-xs">{u.email}</td>
                            <td className="px-3 py-3 text-white/50 text-xs capitalize">{u.role}</td>
                            <td className="px-3 py-3 text-white/40 text-xs">{formatDate(u.created_at)}</td>
                            <td className="px-3 py-3">
                              <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${USER_STATUS_COLORS[u.status] ?? 'bg-white/10 text-white/50'}`}>
                                {u.status}
                              </span>
                            </td>
                            <td className="px-3 py-3 flex gap-1">
                              {u.status === 'ativo' && (
                                <>
                                  <button onClick={() => setSuspendModal(u)} className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20" title="Suspender">
                                    <Pause size={12} />
                                  </button>
                                  <button onClick={() => setBanModal(u)} className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20" title="Banir">
                                    <Ban size={12} />
                                  </button>
                                </>
                              )}
                              {u.status !== 'ativo' && (
                                <button onClick={() => reactivateUser(u.id)} className="p-1.5 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20" title="Reativar">
                                  <UserCheck size={12} />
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

              {activeTab === 'anuncios' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Gerenciar Anúncios</h2>
                  <div className="bg-white/5 border border-white/10 rounded-2xl overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          {['Nº', 'Jogador', 'Vendedor', 'Raridade', 'Preço', 'Status', 'Ações'].map((h) => (
                            <th key={h} className="px-3 py-3 text-white/40 text-[10px] uppercase tracking-widest text-left font-bold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {listings.length === 0 ? (
                          <tr><td colSpan={7} className="px-3 py-8 text-center text-white/30">Nenhum anúncio</td></tr>
                        ) : listings.map((f) => (
                          <tr key={f.id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="px-3 py-3 font-mono text-white/50 text-xs">{f.number}</td>
                            <td className="px-3 py-3 text-white text-xs">{f.name}</td>
                            <td className="px-3 py-3 text-white/60 text-xs">{f.seller_name}</td>
                            <td className="px-3 py-3 text-white/50 text-xs capitalize">{f.rarity}</td>
                            <td className="px-3 py-3 text-[#009C3B] font-bold text-xs">{formatCurrency(f.price)}</td>
                            <td className="px-3 py-3">
                              <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-white/10 text-white/60">
                                {f.status}
                              </span>
                            </td>
                            <td className="px-3 py-3 flex gap-1">
                              <button onClick={() => toggleListing(f)} className="p-1.5 rounded-lg bg-white/10 text-white/50 hover:bg-white/15" title={f.status === 'ativo' ? 'Pausar' : 'Ativar'}>
                                {f.status === 'ativo' ? <Pause size={12} /> : <Play size={12} />}
                              </button>
                              <button onClick={() => setRemoveListingModal(f)} className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20" title="Remover">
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

              {activeTab === 'pedidos' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Todos os Pedidos</h2>
                  <div className="bg-white/5 border border-white/10 rounded-2xl overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          {['Ref', 'Comprador', 'Vendedor', 'Figurinha', 'Valor', 'Status', 'Data'].map((h) => (
                            <th key={h} className="px-3 py-3 text-white/40 text-[10px] uppercase tracking-widest text-left font-bold">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {pedidos.length === 0 ? (
                          <tr><td colSpan={7} className="px-3 py-8 text-center text-white/30">Nenhum pedido</td></tr>
                        ) : pedidos.map((p) => (
                          <tr key={p.id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="px-3 py-3 font-mono text-white/50 text-xs">#{p.id}</td>
                            <td className="px-3 py-3 text-white text-xs">{p.buyer_name}</td>
                            <td className="px-3 py-3 text-white/60 text-xs">{p.seller_name}</td>
                            <td className="px-3 py-3 text-white/60 text-xs">{p.figurinha_name}</td>
                            <td className="px-3 py-3 text-[#009C3B] font-bold text-xs">{formatCurrency(p.price)}</td>
                            <td className="px-3 py-3">
                              <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-white/10 text-white/60">
                                {getOrderStatusLabel(p.status)}
                              </span>
                            </td>
                            <td className="px-3 py-3 text-white/40 text-xs">{formatDate(p.created_at)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'denuncias' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Fila de Denúncias</h2>
                  {denuncias.length === 0 ? (
                    <div className="text-center py-16">
                      <Shield size={40} className="text-white/20 mx-auto mb-3" />
                      <p className="text-white/40">Nenhuma denúncia pendente</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {denuncias.map((d) => (
                        <div key={d.id} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                              d.status === 'pendente' ? 'bg-amber-500/20 text-amber-400' :
                              d.status === 'arquivada' ? 'bg-white/10 text-white/40' :
                              'bg-green-500/20 text-green-400'
                            }`}>
                              {d.status}
                            </span>
                            <span className="text-white/30 text-xs">{formatDate(d.created_at)}</span>
                          </div>
                          <div className="bg-black/30 rounded-xl p-3 mb-3">
                            <p className="text-white/60 text-xs mb-1">
                              <strong className="text-white/80">{d.target_type === 'anuncio' ? 'Anúncio' : 'Usuário'}:</strong> {d.target_name}
                            </p>
                            <p className="text-white/50 text-xs">
                              <strong className="text-white/70">Motivo:</strong> {d.reason}
                            </p>
                            <p className="text-white/40 text-xs mt-1">Denunciante: {d.reporter_name}</p>
                          </div>
                          {d.status === 'pendente' && (
                            <div className="flex gap-2 justify-end">
                              <button onClick={() => archiveReport(d.id)} className="px-3 py-1.5 rounded-lg bg-white/10 text-white/60 text-xs font-bold hover:bg-white/15">
                                Arquivar
                              </button>
                              <button className="px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold hover:bg-red-500/30">
                                Punir infrator
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'comissoes' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Configuração de Comissões</h2>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-5 max-w-sm">
                    <p className="text-white/50 text-sm mb-4">
                      Define a porcentagem cobrada sobre cada transação realizada na plataforma.
                    </p>
                    <div className="mb-4">
                      <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-2">
                        Taxa de comissão (%)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={40}
                        value={commission}
                        onChange={(e) => setCommission(Number(e.target.value))}
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-4 py-3 text-white text-xl font-black focus:outline-none focus:border-[#FFDF00]"
                      />
                    </div>
                    {commissionSaved && (
                      <div className="mb-3 p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-300 text-sm">
                        ✓ Taxa salva com sucesso!
                      </div>
                    )}
                    <button
                      onClick={saveCommission}
                      className="w-full py-3 rounded-xl text-white font-bold text-sm"
                      style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}
                    >
                      Salvar configuração
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'categorias' && (
                <div>
                  <h2 className="text-white font-black text-xl mb-4">Gerenciar Categorias</h2>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                    <p className="text-white/40 text-[10px] uppercase tracking-widest mb-3">Seleções / Países</p>
                    <div className="flex gap-2 mb-4">
                      <input
                        type="text"
                        placeholder="Nome da seleção..."
                        value={newSelecao}
                        onChange={(e) => setNewSelecao(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') addSelecao() }}
                        className="flex-1 bg-black/40 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#FFDF00]"
                      />
                      <button onClick={addSelecao} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-sm text-[#002776]" style={{ background: '#FFDF00' }}>
                        <Plus size={14} />
                        Adicionar
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {selecoes.map((s) => (
                        <div key={s} className="flex items-center gap-2 bg-black/30 px-3 py-2 rounded-xl">
                          <span className="text-white/70 text-xs flex-1">{s}</span>
                          <button onClick={() => setSelecoes(selecoes.filter((x) => x !== s))} className="text-white/20 hover:text-red-400 transition-colors">
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <Modal isOpen={suspendModal !== null} onClose={() => setSuspendModal(null)} title="Suspender usuário" size="sm">
        <p className="text-white/60 text-sm mb-3">Suspender: <strong className="text-white">{suspendModal?.name}</strong></p>
        <textarea required placeholder="Motivo da suspensão..." value={suspendReason} onChange={(e) => setSuspendReason(e.target.value)}
          className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber-500 h-20 resize-none mb-3" />
        <div className="flex gap-3">
          <button onClick={() => setSuspendModal(null)} className="flex-1 py-2.5 rounded-xl bg-white/10 text-white/70 font-bold text-sm">Cancelar</button>
          <button onClick={suspendUser} disabled={!suspendReason} className="flex-1 py-2.5 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400 font-bold text-sm disabled:opacity-40 hover:bg-amber-500/30">
            Suspender
          </button>
        </div>
      </Modal>

      <Modal isOpen={banModal !== null} onClose={() => setBanModal(null)} title="Banir usuário" size="sm">
        <p className="text-white/60 text-sm mb-3">Banir permanentemente: <strong className="text-white">{banModal?.name}</strong></p>
        <textarea required placeholder="Motivo do banimento (obrigatório)..." value={banReason} onChange={(e) => setBanReason(e.target.value)}
          className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-red-500 h-20 resize-none mb-3" />
        <div className="flex gap-3">
          <button onClick={() => setBanModal(null)} className="flex-1 py-2.5 rounded-xl bg-white/10 text-white/70 font-bold text-sm">Cancelar</button>
          <button onClick={banUser} disabled={!banReason} className="flex-1 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-sm disabled:opacity-40 hover:bg-red-500/30">
            Confirmar banimento
          </button>
        </div>
      </Modal>

      <Modal isOpen={removeListingModal !== null} onClose={() => setRemoveListingModal(null)} title="Remover anúncio" size="sm">
        <p className="text-white/60 text-sm mb-3">Remover anúncio: <strong className="text-white">{removeListingModal?.name}</strong></p>
        <textarea required placeholder="Motivo da remoção..." value={removeReason} onChange={(e) => setRemoveReason(e.target.value)}
          className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-red-500 h-20 resize-none mb-3" />
        <div className="flex gap-3">
          <button onClick={() => setRemoveListingModal(null)} className="flex-1 py-2.5 rounded-xl bg-white/10 text-white/70 font-bold text-sm">Cancelar</button>
          <button onClick={removeListing} disabled={!removeReason} className="flex-1 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-sm disabled:opacity-40 hover:bg-red-500/30">
            Remover
          </button>
        </div>
      </Modal>
    </div>
  )
}
