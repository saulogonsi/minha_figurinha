import React, { useState, useMemo } from 'react';
import { User, Figurinha, Pedido, Negociacao, Faltante, GlobalState } from '../types';
import { Search, Compass, Heart, ClipboardList, RefreshCw, Star, Info, MessageSquare, ChevronRight, CheckCircle, Package, History, Settings, LogOut } from 'lucide-react';
import { StickerCard } from './StickerCard';

interface CompradorDashboardProps {
  currentUser: User;
  state: GlobalState;
  onUpdateState: (newState: GlobalState) => void;
  onNavigateToMarketplace: (search?: string, country?: string) => void;
  onOpenNegotiation: (id: string) => void;
  onViewSticker: (id: string) => void;
}

export const CompradorDashboard: React.FC<CompradorDashboardProps> = ({
  currentUser,
  state,
  onUpdateState,
  onNavigateToMarketplace,
  onOpenNegotiation,
  onViewSticker
}) => {
  const [activeTab, setActiveTab] = useState<'inicio' | 'faltantes' | 'favoritos' | 'negociacoes' | 'pedidos' | 'historico' | 'config'>('inicio');

  // Computed state details
  const myFavorites = useMemo(() => {
    // let's say favorites are simulated; let's retrieve any figurinhas whose ids are saved in some local array or just show first few
    // simple simulation: if we don't store favorited in DB, let's treat the first 2 as default favorited initially or simulate
    // We will save and restore from a simulated array or local storage
    const favIds = localStorage.getItem(`favorites_${currentUser.id}`) ? JSON.parse(localStorage.getItem(`favorites_${currentUser.id}`)!) : ['fig_1', 'fig_3'];
    return state.figurinhas.filter(f => favIds.includes(f.id));
  }, [state.figurinhas, currentUser.id]);

  const removeFavorite = (id: string) => {
    const favIds = localStorage.getItem(`favorites_${currentUser.id}`) ? JSON.parse(localStorage.getItem(`favorites_${currentUser.id}`)!) : ['fig_1', 'fig_3'];
    const updated = favIds.filter((fid: string) => fid !== id);
    localStorage.setItem(`favorites_${currentUser.id}`, JSON.stringify(updated));
    // force update
    onUpdateState({ ...state });
  };

  const myFaltantes = state.faltantes;

  const totalAlbum = myFaltantes.length;
  const encontradas = myFaltantes.filter(f => f.status === 'encontrada').length;
  const progressPercent = Math.round((encontradas / totalAlbum) * 100);

  const activeNegociacoes = useMemo(() => {
    return state.negociacoes.filter(n => n.buyerId === currentUser.id);
  }, [state.negociacoes, currentUser.id]);

  const myPedidos = useMemo(() => {
    return state.pedidos.filter(p => p.buyerId === currentUser.id);
  }, [state.pedidos, currentUser.id]);

  // Order filtration by status
  const runningPedidos = myPedidos.filter(p => p.status !== 'entregue' && p.status !== 'cancelado');
  const pastPedidos = myPedidos.filter(p => p.status === 'entregue' || p.status === 'cancelado');

  const handleUpdateFaltanteStatus = (id: string, newStatus: 'faltando' | 'encontrada' | 'pedida') => {
    const updatedFaltantes = state.faltantes.map(f => f.id === id ? { ...f, status: newStatus } : f);
    const updatedState = { ...state, faltantes: updatedFaltantes };
    onUpdateState(updatedState);
  };

  // Seller rating state
  const [ratedSellerId, setRatedSellerId] = useState<string | null>(null);
  const [tempRating, setTempRating] = useState<number>(5);
  const [successRatingMsg, setSuccessRatingMsg] = useState('');

  const submitRating = (sellerId: string) => {
    setSuccessRatingMsg('Sua avaliação foi enviada com sucesso! Obrigado.');
    setTimeout(() => {
      setSuccessRatingMsg('');
      setRatedSellerId(null);
    }, 1500);
  };

  // User Settings Info
  const [prefName, setPrefName] = useState(currentUser.name);
  const [prefEmail, setPrefEmail] = useState(currentUser.email);
  const [saveConfigSuccess, setSaveConfigSuccess] = useState(false);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUsers = state.users.map(u => u.id === currentUser.id ? { ...u, name: prefName, email: prefEmail } : u);
    const updatedState = { 
      ...state, 
      users: updatedUsers,
      currentUser: { ...currentUser, name: prefName, email: prefEmail }
    };
    onUpdateState(updatedState);
    setSaveConfigSuccess(true);
    setTimeout(() => setSaveConfigSuccess(false), 2000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'aguardando_pagamento':
        return 'bg-amber-950/50 text-amber-300 border border-amber-800/20';
      case 'enviado':
        return 'bg-blue-950/50 text-blue-300 border border-blue-800/20';
      case 'entregue':
        return 'bg-green-950/50 text-green-300 border border-green-800/20';
      default:
        return 'bg-red-950/50 text-red-300 border border-red-800/20';
    }
  };

  const getNegoStatusBadge = (status: string) => {
    switch (status) {
      case 'proposta_enviada': return 'bg-amber-600/30 text-amber-300 border-amber-500/30';
      case 'aceita': return 'bg-green-600/30 text-green-300 border-green-500/30';
      case 'recusada': return 'bg-red-650/30 text-red-300 border-red-500/30';
      case 'concluida': return 'bg-blue-600/30 text-blue-400 border-blue-500/30';
      default: return 'bg-gray-700/30 text-gray-300 border-gray-600/30';
    }
  };

  return (
    <div className="flex-1 py-8 px-4 max-w-7xl mx-auto w-full text-white">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* SIDE NAV BAR BAR */}
        <aside className="bg-white/75 backdrop-blur-md rounded-3xl p-5 border border-white/20 h-fit space-y-4 shadow-xl text-slate-800">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-10 h-10 rounded-xl object-cover border border-[#002776]/10"
              referrerPolicy="no-referrer"
            />
            <div className="truncate">
              <span className="font-extrabold text-xs block truncate text-slate-900">{currentUser.name}</span>
              <span className="text-[10px] text-[#009C3B] font-extrabold block mt-0.5">Colecionador Master</span>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            <button
              onClick={() => setActiveTab('inicio')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'inicio' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <CheckCircle className="w-4 h-4" /> Painel Inicial
            </button>

            <button
              id="tab-faltantes-trigger"
              onClick={() => setActiveTab('faltantes')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'faltantes' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <ClipboardList className="w-4 h-4" /> Minhas Faltantes
            </button>

            <button
              onClick={() => setActiveTab('favoritos')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'favoritos' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <Heart className="w-4 h-4" /> Favoritos
            </button>

            <button
              id="tab-negociacoes-trigger"
              onClick={() => setActiveTab('negociacoes')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'negociacoes' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <MessageSquare className="w-4 h-4" /> Negociações Ativas
            </button>

            <button
              onClick={() => setActiveTab('pedidos')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'pedidos' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <Package className="w-4 h-4" /> Meus Pedidos
            </button>

            <button
              onClick={() => setActiveTab('historico')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'historico' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <History className="w-4 h-4" /> Avaliar / Histórico
            </button>

            <button
              onClick={() => setActiveTab('config')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'config' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <Settings className="w-4 h-4" /> Configurações
            </button>
          </nav>
        </aside>

        {/* COMPONENT BODY */}
        <main className="lg:col-span-3 space-y-6">
          
          {activeTab === 'inicio' && (
            /* GENERAL RESUMIDO INDEX DASHBOARD */
            <div className="space-y-6">
              
              {/* ALBUM COMPLETION PROGRESS DIAL BAR */}
              <div className="p-6 bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-black uppercase text-[#FFDF00]">Seu Progresso do Álbum</h3>
                    <p className="text-xs text-gray-300">Colecionando figurinhas oficiais da Copa do Mundo</p>
                  </div>
                  <span className="text-2xl font-black text-green-400 font-mono shrink-0">{progressPercent}% Concluído</span>
                </div>

                <div className="relative w-full h-4 bg-black/40 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-green-500 via-[#FFDF00] to-blue-400 rounded-full transition-all duration-1000"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 text-center text-xs text-gray-300">
                  <div className="bg-black/30 p-2.5 rounded-xl border border-white/5">
                    <span className="block text-white font-extrabold">{encontradas}</span>
                    <span className="text-[9px] text-gray-400 uppercase font-black">Coladas</span>
                  </div>
                  <div className="bg-black/30 p-2.5 rounded-xl border border-white/5">
                    <span className="block text-white font-extrabold">{myFaltantes.filter(f => f.status === 'pedida').length}</span>
                    <span className="text-[9px] text-gray-400 uppercase font-black">A caminho</span>
                  </div>
                  <div className="bg-black/30 p-2.5 rounded-xl border border-white/5">
                    <span className="block text-white font-extrabold">{myFaltantes.filter(f => f.status === 'faltando').length}</span>
                    <span className="text-[9px] text-gray-400 uppercase font-black">Faltando</span>
                  </div>
                </div>
              </div>

              {/* OVERVIEW METRICS CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex justify-between items-center shadow-md">
                  <div>
                    <span className="block text-2xl font-black text-white">{runningPedidos.length}</span>
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Pedidos em Andamento</span>
                  </div>
                  <Package className="w-8 h-8 text-blue-500 opacity-60" />
                </div>

                <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex justify-between items-center shadow-md">
                  <div>
                    <span className="block text-2xl font-black text-white">{activeNegociacoes.length}</span>
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Negociações Ativas</span>
                  </div>
                  <MessageSquare className="w-8 h-8 text-yellow-500 opacity-60" />
                </div>
              </div>

              {/* QUICK RECENT LOG DETAILS */}
              <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 space-y-3 shadow-md">
                <h4 className="text-xs font-black uppercase text-gray-400 tracking-wider">Atividades Recentes</h4>
                <div className="space-y-2 text-xs">
                  <div className="p-3 bg-white/5 rounded-xl flex justify-between items-center">
                    <span>✉️ Você tem proposta pendente para a figurinha <b>Lionel Messi (ARG-10)</b></span>
                    <button 
                      onClick={() => setActiveTab('negociacoes')} 
                      className="text-[#FFDF00] hover:underline font-bold"
                    >
                      Ver chat →
                    </button>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl flex justify-between items-center">
                    <span>📦 Pedido nº <b>#ped_1</b> (Vinícius Júnior) foi marcado como enviado!</span>
                    <button 
                      onClick={() => setActiveTab('pedidos')} 
                      className="text-[#FFDF00] hover:underline font-bold"
                    >
                      Rastrear →
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

          {activeTab === 'faltantes' && (
            /* ALBUM LIST CHECKLIST ENGINE */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-wider">Minhas Faltantes</h3>
                  <p className="text-xs text-gray-400">Verifique os buraquinhos e mude o status para atualizar seu álbum de Copa</p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-green-500/10 text-green-300 font-extrabold uppercase font-mono">
                  {progressPercent}% Completo
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden shadow-md">
                <table className="w-full text-left text-xs">
                  <thead className="bg-black/40 text-[10px] text-gray-400 uppercase tracking-widest border-b border-white/5 font-extrabold">
                    <tr>
                      <th className="p-3">Num</th>
                      <th className="p-3">Jogador</th>
                      <th className="p-3">País</th>
                      <th className="p-3">Posição</th>
                      <th className="p-3 text-center">Estado</th>
                      <th className="p-3 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {myFaltantes.map((item) => (
                      <tr key={item.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-3 font-mono font-bold text-[#FFDF00]">{item.number}</td>
                        <td className="p-3 font-extrabold">{item.name}</td>
                        <td className="p-3 text-gray-300">{item.selection}</td>
                        <td className="p-3 text-gray-400">{item.position}</td>
                        <td className="p-3 text-center">
                          <select
                            value={item.status}
                            onChange={(e) => handleUpdateFaltanteStatus(item.id, e.target.value as any)}
                            className="bg-[#020b22] text-[10px] font-bold uppercase rounded border border-white/15 px-2 py-1 text-white focus:outline-none"
                          >
                            <option value="faltando">FALTANDO</option>
                            <option value="pedida">PEDIDA</option>
                            <option value="encontrada">COLA/FEITA</option>
                          </select>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            id={`find-ft-${item.id}`}
                            onClick={() => onNavigateToMarketplace(item.name)}
                            className="px-2 py-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-extrabold text-[9px] uppercase tracking-wider rounded transition-all cursor-pointer inline-flex items-center gap-1"
                          >
                            <Compass className="w-3 h-3" /> Buscar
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
            /* SAVED ANUNCIADOS */
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Favoritos</h3>
                <p className="text-xs text-gray-400">Figurinhas que você marcou com estrela para monitoramento de preço</p>
              </div>

              {myFavorites.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {myFavorites.map((fig) => (
                    <div key={fig.id} className="relative">
                      <StickerCard
                        figurinha={fig}
                        onViewDetails={onViewSticker}
                      />
                      <button
                        id={`del-fav-${fig.id}`}
                        onClick={() => removeFavorite(fig.id)}
                        className="absolute bottom-4 right-4 text-xs font-black bg-rose-950/80 hover:bg-rose-900 border border-rose-500/30 text-rose-300 px-3 py-1.5 rounded-xl cursor-pointer"
                      >
                        Remover
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center bg-white/5 border border-white/5 rounded-2xl">
                  <Heart className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                  <p className="text-xs text-gray-400">Nenhuma figurinha favoritada ainda. Navegue no mercado e favorite anúncios!</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'negociacoes' && (
            /* CHATS ACTIVE LINK */
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Negociações em Andamento</h3>
                <p className="text-xs text-gray-400">Clique em qualquer sala de propostas para interagir e fechar acordos de preços</p>
              </div>

              {activeNegociacoes.length > 0 ? (
                <div className="space-y-3">
                  {activeNegociacoes.map((nego) => (
                    <div 
                      key={nego.id} 
                      onClick={() => onOpenNegotiation(nego.id)}
                      className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-[#FFDF00]/30 transition-all cursor-pointer flex justify-between items-center gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center font-black text-yellow-400 font-mono text-sm">
                          {nego.figurinhaNumber}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-extrabold text-xs text-white">{nego.figurinhaName}</h4>
                            <span className={`text-[8px] px-1.5 py-0.2 rounded uppercase font-black ${getNegoStatusBadge(nego.status)}`}>
                              {nego.status}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-400 mt-1">👤 Vendedor: {nego.sellerName}</p>
                          <p className="text-[10px] text-gray-300 italic mt-0.5 truncate max-w-[280px]">“{nego.lastMessage}”</p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        {nego.currentOffer && (
                          <div className="text-xs mb-1.5">
                            <span className="text-[8px] block text-gray-400 font-bold uppercase">PROPOSTA</span>
                            <span className="font-black text-green-400 font-mono">
                              R$ {nego.currentOffer.toFixed(2).replace('.', ',')}
                            </span>
                          </div>
                        )}
                        <span className="text-xs text-[#FFDF00] font-bold inline-flex items-center gap-1">
                          Abrir Sala <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center bg-white/5 border border-white/10 rounded-2xl">
                  <MessageSquare className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                  <p className="text-xs text-gray-400">Você não possui nenhuma negociação aberta no momento.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'pedidos' && (
            /* ORDERS LOG */
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-[#FFDF00] uppercase tracking-wider">Histórico de Pedidos</h3>
                <p className="text-xs text-gray-400">Acompanhe as postagens e rastreamento de entregas</p>
              </div>

              {myPedidos.length > 0 ? (
                <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden shadow-md">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#010614] text-[9px] text-gray-400 uppercase tracking-widest font-black border-b border-white/5">
                      <tr>
                        <th className="p-3">Ref</th>
                        <th className="p-3">Item</th>
                        <th className="p-3">Vendedor</th>
                        <th className="p-3">Disparo</th>
                        <th className="p-3">Preço</th>
                        <th className="p-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {myPedidos.map((ped) => (
                        <tr key={ped.id} className="hover:bg-white/5">
                          <td className="p-3 font-mono font-bold text-gray-400">#{ped.id}</td>
                          <td className="p-3 font-extrabold">
                            {ped.figurinhaName} <span className="text-yellow-400 font-mono text-[10px] ml-1">({ped.figurinhaNumber})</span>
                          </td>
                          <td className="p-3 text-gray-400">{ped.sellerName}</td>
                          <td className="p-3 font-mono text-gray-400">{ped.date}</td>
                          <td className="p-3 font-bold text-green-400">R$ {ped.price.toFixed(2)}</td>
                          <td className="p-3 text-center">
                            <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-black uppercase ${getStatusBadge(ped.status)}`}>
                              {ped.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center bg-white/5 border border-white/5 rounded-2xl">
                  <Package className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                  <p className="text-xs text-gray-400">Nenhum pedido de compra registrado para esta conta até agora.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'historico' && (
            /* CONCLUDED ORDERS EVALUATION FEEDBACK */
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Avaliar Logística de Vendedores</h3>
                <p className="text-xs text-gray-400">Deixe seu feedback sobre transações já finalizadas</p>
              </div>

              {successRatingMsg && (
                <div className="p-3 bg-green-950/60 text-green-300 rounded-xl text-xs font-bold">
                  ✓ {successRatingMsg}
                </div>
              )}

              {pastPedidos.length > 0 ? (
                <div className="space-y-3">
                  {pastPedidos.map((ped) => (
                    <div key={ped.id} className="bg-white/5 p-4 rounded-xl border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-xs text-white">{ped.figurinhaName} ({ped.figurinhaNumber})</h4>
                          <span className="text-[9px] bg-green-950 text-green-300 px-2 py-0.5 rounded font-bold uppercase">Entregue</span>
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1">Vendedor: {ped.sellerName} • Pago R$ {ped.price.toFixed(2)}</p>
                      </div>

                      {ratedSellerId === ped.sellerId ? (
                        <div className="flex items-center gap-2 shrink-0 bg-black/40 p-2 rounded-xl border border-white/10">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <button
                                key={s}
                                onClick={() => setTempRating(s)}
                                className="p-0.5 cursor-pointer text-yellow-400"
                              >
                                <Star className={`w-4 h-4 ${tempRating >= s ? 'fill-current' : ''}`} />
                              </button>
                            ))}
                          </div>
                          <button
                            onClick={() => submitRating(ped.sellerId)}
                            className="bg-green-600 text-white text-[9px] px-2 py-1.5 rounded uppercase font-bold"
                          >
                            Enviar
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setRatedSellerId(ped.sellerId);
                            setTempRating(5);
                          }}
                          className="bg-[#FFDF00]/20 border border-[#FFDF00]/30 hover:bg-[#FFDF00]/30 text-[#FFDF00] text-[10px] px-3 py-1.5 rounded-lg font-black uppercase cursor-pointer shrink-0"
                        >
                          ⭐ Avaliar Vendedor
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center bg-white/5 border border-white/5 rounded-2xl text-gray-400 text-xs">
                  Não existem pedidos arquivados como entregues nesta conta atualmente para receber votações.
                </div>
              )}
            </div>
          )}

          {activeTab === 'config' && (
            /* CONFIG USER PREFS */
            <form onSubmit={handleSaveConfig} className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 space-y-4 shadow-lg">
              <h3 className="text-lg font-black text-white uppercase tracking-wider">Configurações de Conta</h3>
              <p className="text-xs text-gray-400">Edite as informações pessoais de entrega e e-mail de contato</p>

              {saveConfigSuccess && (
                <div className="p-3 bg-green-950/50 text-green-300 rounded-xl text-xs font-bold">
                  ✓ Configurações salvas com sucesso no localStorage.
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Nome Completo</label>
                  <input
                    type="text"
                    required
                    value={prefName}
                    onChange={(e) => setPrefName(e.target.value)}
                    className="w-full bg-black/40 border border-white/15 px-3 py-2 text-xs rounded-xl focus:outline-none focus:border-[#FFDF00]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">E-mail para Alertas</label>
                  <input
                    type="email"
                    required
                    value={prefEmail}
                    onChange={(e) => setPrefEmail(e.target.value)}
                    className="w-full bg-black/40 border border-white/15 px-3 py-2 text-xs rounded-xl focus:outline-none focus:border-[#FFDF00]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xs font-black uppercase rounded-xl transition-all cursor-pointer block"
              >
                Gravar Informações
              </button>
            </form>
          )}

        </main>
      </div>
    </div>
  );
};
