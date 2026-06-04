import React, { useState, useMemo } from 'react';
import { User, Figurinha, Pedido, Negociacao, GlobalState, RarityType, ConditionType } from '../types';
import { PlusCircle, ClipboardList, TrendingUp, Star, Edit3, Trash2, CheckCircle, XCircle, Info, Calendar, DollarSign, Wallet, ArrowRight, Eye, ShieldCheck } from 'lucide-react';

interface VendedorDashboardProps {
  currentUser: User;
  state: GlobalState;
  onUpdateState: (newState: GlobalState) => void;
  onOpenNegotiation: (id: string) => void;
  onViewSticker: (id: string) => void;
}

export const VendedorDashboard: React.FC<VendedorDashboardProps> = ({
  currentUser,
  state,
  onUpdateState,
  onOpenNegotiation,
  onViewSticker
}) => {
  const [activeTab, setActiveTab] = useState<'inicio' | 'minhas' | 'cadastrar' | 'pedidos' | 'negociacoes' | 'faturamento' | 'config'>('inicio');

  // New Sticker Form state
  const [newName, setNewName] = useState('');
  const [newNumber, setNewNumber] = useState('');
  const [newSelection, setNewSelection] = useState('Brasil');
  const [newPosition, setNewPosition] = useState('Atacante');
  const [newRarity, setNewRarity] = useState<RarityType>('comum');
  const [newCondition, setNewCondition] = useState<ConditionType>('nova');
  const [newPrice, setNewPrice] = useState<number>(3.50);
  const [newQuantity, setNewQuantity] = useState<number>(1);
  const [newDesc, setNewDesc] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Editing state
  const [editingStickerId, setEditingStickerId] = useState<string | null>(null);

  // Computed vendor listings
  const myStickers = useMemo(() => {
    return state.figurinhas.filter(f => f.sellerId === currentUser.id);
  }, [state.figurinhas, currentUser.id]);

  const myOrdersReceived = useMemo(() => {
    return state.pedidos.filter(p => p.sellerId === currentUser.id);
  }, [state.pedidos, currentUser.id]);

  const activeNegociacoes = useMemo(() => {
    return state.negociacoes.filter(n => n.sellerId === currentUser.id);
  }, [state.negociacoes, currentUser.id]);

  // Financial aggregates
  const totalFaturamento = useMemo(() => {
    return myOrdersReceived
      .filter(p => p.status === 'entregue' || p.status === 'enviado')
      .reduce((sum, current) => sum + (current.price * current.quantity), 0);
  }, [myOrdersReceived]);

  // Simulation financial balance
  const [saldoDisponivel, setSaldoDisponivel] = useState(154.80);
  const [saqueSuccessMsg, setSaqueSuccessMsg] = useState('');

  const executeSaque = () => {
    if (saldoDisponivel <= 0) return;
    setSaqueSuccessMsg(`💸 Saque de R$ ${saldoDisponivel.toFixed(2)} efetuado via Pix com sucesso para sua chave padrão!`);
    setSaldoDisponivel(0);
    setTimeout(() => {
      setSaqueSuccessMsg('');
    }, 3000);
  };

  const handleCreateSticker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newNumber) {
      alert('Favor preencher o nome e número do jogador.');
      return;
    }

    const newFigurinha: Figurinha = {
      id: 'fig_' + Date.now(),
      name: newName,
      number: newNumber,
      selection: newSelection,
      position: newPosition,
      rarity: newRarity,
      condition: newCondition,
      price: Number(newPrice),
      quantity: Number(newQuantity),
      description: newDesc || `${newName} camisa da seleção ${newSelection}, número ${newNumber}, raridade ${newRarity}. Estado físico ${newCondition}.`,
      sellerId: currentUser.id,
      sellerName: currentUser.name,
      sellerRating: currentUser.rating,
      sellerVerified: true
    };

    const updatedState = {
      ...state,
      figurinhas: [...state.figurinhas, newFigurinha]
    };

    onUpdateState(updatedState);
    setFormSuccess('🎉 Sua figurinha foi cadastrada com sucesso no mercado!');
    
    // reset
    setNewName('');
    setNewNumber('');
    setNewDesc('');
    
    setTimeout(() => {
      setFormSuccess('');
      setActiveTab('minhas');
    }, 1500);
  };

  const deleteSticker = (id: string) => {
    if (confirm('Tem certeza que deseja remover este anúncio de figurinha?')) {
      const updatedList = state.figurinhas.filter(f => f.id !== id);
      onUpdateState({ ...state, figurinhas: updatedList });
    }
  };

  const togglePauseSticker = (id: string) => {
    const updatedList = state.figurinhas.map(f => {
      if (f.id === id) {
        // Simple toggle simulation: set quantity to 0 to pause, or toggle quantity
        const nextQty = f.quantity > 0 ? 0 : 3;
        return { ...f, quantity: nextQty };
      }
      return f;
    });
    onUpdateState({ ...state, figurinhas: updatedList });
  };

  const handleOrderAction = (orderId: string, nextStatus: 'enviado' | 'entregue' | 'cancelado') => {
    const updatedOrders = state.pedidos.map(p => {
      if (p.id === orderId) {
        return { ...p, status: nextStatus };
      }
      return p;
    });
    onUpdateState({ ...state, pedidos: updatedOrders });
  };

  const handleProposalAction = (negoId: string, action: 'aceitar' | 'recusar') => {
    const updatedNegos = state.negociacoes.map(n => {
      if (n.id === negoId) {
        const statusMap = action === 'aceitar' ? 'aceita' as const : 'recusada' as const;
        const msgText = action === 'aceitar' 
          ? `O vendedor aceitou sua proposta de R$ ${n.currentOffer?.toFixed(2)}!` 
          : `O vendedor recusou sua contraproposta.`;

        // Also push a system message in chat
        const systemMsg = {
          id: 'sm_' + Date.now(),
          senderId: currentUser.id,
          senderName: currentUser.name,
          text: msgText,
          timestamp: new Date().toISOString()
        };

        return {
          ...n,
          status: statusMap,
          lastMessage: msgText,
          messages: [...n.messages, systemMsg]
        };
      }
      return n;
    });

    onUpdateState({ ...state, negociacoes: updatedNegos });
  };

  return (
    <div className="flex-1 py-8 px-4 max-w-7xl mx-auto w-full text-white">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* SIDE BAR NAVIGATION */}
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
              <span className="text-[10px] text-amber-650 font-bold block flex items-center gap-1 mt-0.5">
                ⭐ {currentUser.rating.toFixed(1)} Vendedor Líder
              </span>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            <button
              onClick={() => setActiveTab('inicio')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'inicio' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <TrendingUp className="w-4 h-4" /> Painel Geral
            </button>

            <button
              id="tab-vendedor-figurinhas"
              onClick={() => setActiveTab('minhas')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'minhas' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <ClipboardList className="w-4 h-4" /> Minhas Figurinhas
            </button>

            <button
              id="tab-cadastrar-figurinha"
              onClick={() => setActiveTab('cadastrar')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'cadastrar' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <PlusCircle className="w-4 h-4" /> Cadastrar Figurinha
            </button>

            <button
              id="tab-pedidos-recebidos"
              onClick={() => setActiveTab('pedidos')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'pedidos' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <CheckCircle className="w-4 h-4" /> Pedidos Recebidos
            </button>

            <button
              onClick={() => setActiveTab('negociacoes')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'negociacoes' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <Star className="w-4 h-4" /> Negociações Recebidas
            </button>

            <button
              onClick={() => setActiveTab('faturamento')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'faturamento' ? 'bg-[#002776] text-white shadow-md shadow-blue-800/10' : 'text-slate-650 hover:bg-slate-50'
              }`}
            >
              <DollarSign className="w-4 h-4" /> Faturamento & Pix
            </button>
          </nav>
        </aside>

        {/* MAIN BODY COMPONENT CONTRIBS */}
        <main className="lg:col-span-3 space-y-6">
          
          {activeTab === 'inicio' && (
            /* ANALYTICS SUMMARY HOME */
            <div className="space-y-6">
              
              {/* METRIC CARD BAR GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 text-left shadow-md">
                  <span className="text-[10px] text-gray-400 block font-extrabold uppercase tracking-widest mb-1">Anúncios Ativos</span>
                  <span className="text-3xl font-black">{myStickers.length}</span>
                  <p className="text-[10px] text-green-400 mt-2 font-bold">● {myStickers.filter(s => s.quantity > 0).length} no ar no momento</p>
                </div>

                <div className="p-5 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 text-left shadow-md">
                  <span className="text-[10px] text-gray-400 block font-extrabold uppercase tracking-widest mb-1">Pedidos Pendentes</span>
                  <span className="text-3xl font-black text-[#FFDF00]">{myOrdersReceived.filter(p => p.status === 'aguardando_pagamento').length}</span>
                  <p className="text-[10px] text-gray-350 mt-2 font-medium">Aguardando confirmações</p>
                </div>

                <div className="p-5 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 text-left shadow-md">
                  <span className="text-[10px] text-gray-400 block font-extrabold uppercase tracking-widest mb-1">Faturamento Geral</span>
                  <span className="text-3xl font-black text-green-400">R$ {totalFaturamento.toFixed(2)}</span>
                  <p className="text-[10px] text-gray-350 mt-2 font-medium">Com frete incluso</p>
                </div>
              </div>

              {/* ACTION ALERT BOX */}
              <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-xs text-green-300 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white">Pronto para vender!</h4>
                  <p className="text-gray-350 text-[11px] mt-0.5">
                    Sua conta está autorizada a vender e livre de reclamações. Mantenha os envios das cartas registradas dentro das 24h úteis para obter o selo de Vendedor Premium.
                  </p>
                </div>
              </div>

              {/* LISTING OVERVIEWS */}
              <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-md">
                <h4 className="text-xs font-black uppercase text-gray-400 tracking-wider mb-3">Atividades e Propostas Recentes</h4>
                <div className="space-y-2 text-xs">
                  {activeNegociacoes.slice(0, 2).map(na => (
                    <div key={na.id} className="p-3 bg-white/5 rounded-xl flex items-center justify-between">
                      <span>💬 Proposta recebida de R$ <b>{na.currentOffer?.toFixed(2)}</b> para <b>{na.figurinhaName}</b></span>
                      <button 
                        onClick={() => setActiveTab('negociacoes')} 
                        className="text-xs text-[#FFDF00] hover:underline font-bold"
                      >
                        Avaliar & Responder
                      </button>
                    </div>
                  ))}
                  {activeNegociacoes.length === 0 && (
                    <p className="text-gray-500 italic">Sem propostas pendentes de aprovação no momento.</p>
                  )}
                </div>
              </div>

            </div>
          )}

          {activeTab === 'minhas' && (
            /* STOCK CONTROLS TABLE */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-wider">Seu Estoque</h3>
                  <p className="text-xs text-gray-400 font-medium">Pause, edite ou remova anúncios duplicados</p>
                </div>
                <button
                  id="vendedor-cadastrar-shortcut"
                  onClick={() => setActiveTab('cadastrar')}
                  className="px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white font-extrabold text-[10px] uppercase rounded-xl flex items-center gap-1 cursor-pointer"
                >
                  🔋 Novo Cadastro
                </button>
              </div>

              <div className="bg-[#020b22]/60 border border-white/10 rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#010614] border-b border-white/5 text-[9px] text-gray-400 uppercase tracking-widest font-black">
                    <tr>
                      <th className="p-3">Num</th>
                      <th className="p-3">Jogador</th>
                      <th className="p-3">Seleção</th>
                      <th className="p-3">Raridade</th>
                      <th className="p-3 text-center">Volume</th>
                      <th className="p-3">Preço</th>
                      <th className="p-3 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-gray-300">
                    {myStickers.map((st) => (
                      <tr key={st.id} className="hover:bg-white/5">
                        <td className="p-3 font-mono font-bold text-yellow-500">{st.number}</td>
                        <td className="p-3 font-extrabold text-white">
                          <button onClick={() => onViewSticker(st.id)} className="hover:underline flex items-center gap-1.5 cursor-pointer text-left">
                            {st.name} <Eye className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                          </button>
                        </td>
                        <td className="p-3">{st.selection}</td>
                        <td className="p-3 uppercase font-extrabold text-xs">{st.rarity}</td>
                        <td className="p-3 text-center font-bold">
                          <span className={`px-1.5 py-0.5 rounded ${st.quantity > 0 ? 'bg-green-950 text-green-300' : 'bg-red-950 text-red-300'}`}>
                            {st.quantity > 0 ? `${st.quantity} un` : 'Pausada'}
                          </span>
                        </td>
                        <td className="p-3 font-bold text-green-400">R$ {st.price.toFixed(2)}</td>
                        <td className="p-3 text-right space-x-1.5 shrink-0">
                          <button
                            id={`pause-st-${st.id}`}
                            onClick={() => togglePauseSticker(st.id)}
                            className="px-2 py-1 bg-white/5 hover:bg-white/10 text-gray-300 font-bold text-[9px] uppercase border border-white/10 rounded cursor-pointer"
                          >
                            {st.quantity > 0 ? 'Pausar' : 'Reativar'}
                          </button>
                          <button
                            id={`del-st-${st.id}`}
                            onClick={() => deleteSticker(st.id)}
                            className="px-2 py-1 bg-rose-955/50 hover:bg-rose-900 text-rose-300 font-bold text-[9px] uppercase rounded cursor-pointer"
                          >
                            Excluir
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
            /* CREATE STICKER FORM GRID */
            <form onSubmit={handleCreateSticker} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Cadastrar Nova Figurinha</h3>
                <p className="text-xs text-gray-400 font-medium">Preencha os metadados do jogador para divulgar na listagem principal</p>
              </div>

              {formSuccess && (
                <div className="p-3 bg-green-950/60 text-green-300 text-xs rounded-xl font-bold">
                  {formSuccess}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                  <label className="block text-gray-400 mb-1">Jogador</label>
                  <input
                    id="new-st-name"
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ex: Gabriel Martinelli, Casemiro"
                    className="w-full bg-black/40 border border-white/15 px-3 py-2 text-white rounded-xl focus:outline-none focus:border-[#FFDF00]"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Número do Álbum</label>
                  <input
                    id="new-st-number"
                    type="text"
                    required
                    value={newNumber}
                    onChange={(e) => setNewNumber(e.target.value)}
                    placeholder="Ex: BRA-11, ARG-05"
                    className="w-full bg-black/40 border border-white/15 px-3 py-2 text-white rounded-xl focus:outline-none focus:border-[#FFDF00]"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Seleção / País</label>
                  <select
                    value={newSelection}
                    onChange={(e) => setNewSelection(e.target.value)}
                    className="w-full bg-[#020b22] border border-white/15 px-3 py-2 text-white rounded-xl focus:outline-none focus:border-[#FFDF00]"
                  >
                    <option value="Brasil">Brasil 🇧🇷</option>
                    <option value="Argentina">Argentina 🇦🇷</option>
                    <option value="França">França 🇫🇷</option>
                    <option value="Portugal">Portugal 🇵🇹</option>
                    <option value="Croácia">Croácia 🇭🇷</option>
                    <option value="Uruguai">Uruguai 🇺🇾</option>
                    <option value="Espanha">Espanha 🇪🇸</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Posição</label>
                  <select
                    value={newPosition}
                    onChange={(e) => setNewPosition(e.target.value)}
                    className="w-full bg-[#020b22] border border-white/15 px-3 py-2 text-white rounded-xl focus:outline-none"
                  >
                    <option value="Atacante">Atacante</option>
                    <option value="Meio-Campo">Meio-Campo</option>
                    <option value="Defensor">Defensor</option>
                    <option value="Goleiro">Goleiro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Raridade</label>
                  <select
                    value={newRarity}
                    onChange={(e) => setNewRarity(e.target.value as any)}
                    className="w-full bg-[#020b22] border border-white/15 px-3 py-2 text-white rounded-xl focus:outline-none"
                  >
                    <option value="comum">Comum</option>
                    <option value="rara">Rara (Borda Bronze)</option>
                    <option value="brilhante">Brilhante (Holográfica)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Conservação</label>
                  <select
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value as any)}
                    className="w-full bg-[#020b22] border border-white/15 px-3 py-2 text-white rounded-xl focus:outline-none"
                  >
                    <option value="nova">Nova (Impecável)</option>
                    <option value="usada">Usada (Com marcas)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Preço unitário (R$)</label>
                  <input
                    id="new-st-price"
                    type="number"
                    step="0.05"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full bg-black/40 border border-white/15 px-3 py-2 text-white rounded-xl focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1">Quantidade em Estoque</label>
                  <input
                    id="new-st-qty"
                    type="number"
                    required
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(Number(e.target.value))}
                    className="w-full bg-black/40 border border-white/15 px-3 py-2 text-white rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-450 mb-1 text-xs">Informações adicionais/Descrição</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Ex: Item conservado em sleeve rígido, livre de poeira."
                  className="w-full bg-black/40 border border-white/15 px-3 py-2 text-xs text-white rounded-xl h-20 focus:outline-none focus:border-[#FFDF00]"
                />
              </div>

              <button
                id="btn-register-sticker-submit"
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xs font-black uppercase rounded-xl transition-all cursor-pointer block"
              >
                Cadastrar Figurinha
              </button>
            </form>
          )}

          {activeTab === 'pedidos' && (
            /* INCOMING ORDERS DISPATCH LOADS */
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Pedidos Recebidos</h3>
                <p className="text-xs text-gray-400 font-medium">Confirme o envio postal informando o andamento das figurinhas de Copa</p>
              </div>

              {myOrdersReceived.length > 0 ? (
                <div className="bg-[#020b22]/60 rounded-2xl border border-white/10 overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-[#010614] border-b border-white/5 text-[9px] text-gray-450 uppercase tracking-widest font-extrabold">
                      <tr>
                        <th className="p-3">Ref</th>
                        <th className="p-3">Comprador</th>
                        <th className="p-3">Figurinha</th>
                        <th className="p-3">Valor</th>
                        <th className="p-3 text-center">Estado</th>
                        <th className="p-3 text-right">Controles</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-gray-300">
                      {myOrdersReceived.map((ord) => (
                        <tr key={ord.id} className="hover:bg-white/5">
                          <td className="p-3 font-mono text-gray-500">#{ord.id}</td>
                          <td className="p-3 font-bold">{ord.buyerName}</td>
                          <td className="p-3 font-extrabold">
                            {ord.figurinhaName} <span className="text-[10px] text-gray-500">({ord.figurinhaNumber})</span>
                          </td>
                          <td className="p-3 font-bold text-green-400">R$ {ord.price.toFixed(2)}</td>
                          <td className="p-3 text-center">
                            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-white/5 border border-white/10">
                              {ord.status}
                            </span>
                          </td>
                          <td className="p-3 text-right space-x-1 shrink-0">
                            {ord.status === 'aguardando_pagamento' && (
                              <>
                                <button
                                  onClick={() => handleOrderAction(ord.id, 'enviado')}
                                  className="px-2 py-1 bg-green-600 hover:bg-green-500 text-white text-[9px] uppercase font-bold rounded cursor-pointer"
                                >
                                  Despachar
                                </button>
                                <button
                                  onClick={() => handleOrderAction(ord.id, 'cancelado')}
                                  className="px-2 py-1 bg-red-952/50 hover:bg-red-900 text-red-300 text-[9px] uppercase font-bold rounded cursor-pointer"
                                >
                                  Recusar
                                </button>
                              </>
                            )}
                            {ord.status === 'enviado' && (
                              <button
                                onClick={() => handleOrderAction(ord.id, 'entregue')}
                                className="px-2 py-1 bg-teal-600 hover:bg-teal-500 text-white text-[9px] uppercase font-bold rounded cursor-pointer"
                              >
                                Marcar Entregue
                              </button>
                            )}
                            {ord.status === 'entregue' && (
                              <span className="text-[9px] text-[#009C3B] font-black">✓ CONCLUÍDO</span>
                            )}
                            {ord.status === 'cancelado' && (
                              <span className="text-[9px] text-red-400 font-extrabold">RECUSADO</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center bg-white/5 border border-white/5 rounded-2xl text-gray-400 text-xs">
                  Sem encomendas recebidas atualmente na conta.
                </div>
              )}
            </div>
          )}

          {activeTab === 'negociacoes' && (
            /* PENDING OFFERS */
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-[#FFDF00] uppercase tracking-wider">Negociações e Propostas Recebidas</h3>
                <p className="text-xs text-gray-400">Analise ofertas financeiras enviadas por compradores ativos</p>
              </div>

              {activeNegociacoes.length > 0 ? (
                <div className="space-y-3">
                  {activeNegociacoes.map((nego) => (
                    <div key={nego.id} className="p-4 bg-white/5 border border-white/10 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-white">{nego.figurinhaName} ({nego.figurinhaNumber})</h4>
                          <span className="text-[9px] bg-white/10 uppercase py-0.5 px-2 rounded">{nego.status}</span>
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1">
                          Comprador: André Silva • Preço original: R$ {nego.figurinhaPrice.toFixed(2)}
                        </p>
                        <p className="text-[10px] text-yellow-300 font-mono font-bold mt-1">
                          Oferta Atual: R$ {nego.currentOffer?.toFixed(2)}
                        </p>
                      </div>

                      <div className="flex gap-2 shrink-0">
                        {nego.status === 'proposta_enviada' && (
                          <>
                            <button
                              id={`nego-accept-${nego.id}`}
                              onClick={() => handleProposalAction(nego.id, 'aceitar')}
                              className="px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white font-extrabold rounded uppercase text-[9px] cursor-pointer"
                            >
                              Aceitar
                            </button>
                            <button
                              onClick={() => handleProposalAction(nego.id, 'recusar')}
                              className="px-3 py-1.5 bg-red-651/40 hover:bg-red-800 text-red-250 font-extrabold rounded uppercase text-[9px] cursor-pointer"
                            >
                              Recusar
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => onOpenNegotiation(nego.id)}
                          className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 font-bold rounded uppercase text-[9px] cursor-pointer"
                        >
                          Ir para o Chat
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center bg-white/5 border border-white/10 rounded-2xl text-gray-400 text-xs">
                  Sem novas propostas recebidas de lances.
                </div>
              )}
            </div>
          )}

          {activeTab === 'faturamento' && (
            /* FINANCIAL REPORT DEPOSIT AND PIX WITHDRAWAL */
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Available balance card */}
                <div className="p-6 bg-gradient-to-tr from-[#002776]/50 to-blue-900/35 border border-white/15 rounded-3xl relative overflow-hidden">
                  <Wallet className="w-12 h-12 text-[#FFDF00] opacity-35 absolute right-4 bottom-4" />
                  <span className="text-[10px] font-black tracking-widest text-[#FFDF00] uppercase block">Saldo Disponível para Saque</span>
                  <span className="text-3xl font-black text-white block mt-2">
                    R$ {saldoDisponivel.toFixed(2)}
                  </span>
                  <button
                    onClick={executeSaque}
                    disabled={saldoDisponivel <= 0}
                    className="mt-4 px-4 py-2 bg-[#FFDF00] text-[#002776] text-xs font-black uppercase rounded-xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Resgatar via Pix
                  </button>
                </div>

                <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                  <span className="text-[10px] font-black tracking-widest text-gray-400 uppercase block">Total do Mês</span>
                  <span className="text-3xl font-black text-green-400 block mt-2">
                    R$ {(totalFaturamento + 154.80).toFixed(2)}
                  </span>
                  <p className="text-[11px] text-gray-450 mt-3 leading-relaxed">Taxas retidas de comissão da plataforma: 12%. O restante é depositado na sua carteira assim que o comprador recebe.</p>
                </div>
              </div>

              {saqueSuccessMsg && (
                <div className="p-3 bg-green-950/60 text-green-300 text-xs rounded-xl font-bold">
                  {saqueSuccessMsg}
                </div>
              )}

              {/* Transactions log history */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase text-gray-400 tracking-wider">Histórico de Sacados e Transações</h4>
                <div className="bg-[#020b22]/50 border border-white/5 rounded-2xl p-4 text-xs space-y-3 font-mono">
                  <div className="flex justify-between items-center text-gray-400 border-b border-white/5 pb-2">
                    <span>Copa-Transfer - CPF **.152.*-12</span>
                    <span className="text-red-400">- R$ 120,00</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-400 border-b border-white/5 pb-2">
                    <span>Venda Figurinha BRA-11 Vinícius</span>
                    <span className="text-green-400">+ R$ 32,00</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};
