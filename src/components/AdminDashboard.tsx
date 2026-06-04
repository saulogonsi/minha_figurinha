import React, { useState, useMemo } from 'react';
import { User, Figurinha, Pedido, Denuncia, GlobalState } from '../types';
import { Shield, Users, Trophy, Percent, LayoutGrid, AlertOctagon, HelpCircle, UserX, Trash2, CheckCircle, Flame, Plus, Settings } from 'lucide-react';

interface AdminDashboardProps {
  currentUser: User;
  state: GlobalState;
  onUpdateState: (newState: GlobalState) => void;
  onViewSticker: (id: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  state,
  onUpdateState,
  onViewSticker
}) => {
  const [activeTab, setActiveTab] = useState<'inicio' | 'usuarios' | 'anuncios' | 'pedidos' | 'denuncias' | 'comissoes' | 'categorias'>('inicio');

  // Commissions state config
  const [localCommRate, setLocalCommRate] = useState<number>(state.commissionRate);
  const [saveCommSuccess, setSaveCommSuccess] = useState(false);

  // New Category Meta State Creator
  const [countriesList, setCountriesList] = useState<string[]>(['Brasil 🇧🇷', 'Argentina 🇦🇷', 'França 🇫🇷', 'Portugal 🇵🇹', 'Croácia 🇭🇷']);
  const [newCountryName, setNewCountryName] = useState('');

  // Computed global stats for the cards
  const totalUsersCount = state.users.length;
  const totalStickersCount = state.figurinhas.length;
  const totalPedidosCount = state.pedidos.length;
  
  const totalCommissionsEarned = useMemo(() => {
    return state.pedidos
      .filter(p => p.status === 'entregue' || p.status === 'enviado')
      .reduce((sum, current) => sum + (current.price * (state.commissionRate / 100)), 0);
  }, [state.pedidos, state.commissionRate]);

  const handleUpdateUserStatus = (userId: string, targetStatus: 'ativo' | 'suspenso' | 'banido') => {
    const updatedUsers = state.users.map(u => u.id === userId ? { ...u, status: targetStatus } : u);
    onUpdateState({ ...state, users: updatedUsers });
  };

  const handleStickerAction = (stickerId: string, action: 'remover' | 'pausar' | 'aprovar') => {
    if (action === 'remover') {
      const updatedList = state.figurinhas.filter(f => f.id !== stickerId);
      onUpdateState({ ...state, figurinhas: updatedList });
    } else {
      const updatedList = state.figurinhas.map(f => {
        if (f.id === stickerId) {
          // simple quantity simulation to toggle active/pause
          const nextQty = action === 'pausar' ? 0 : 3;
          return { ...f, quantity: nextQty };
        }
        return f;
      });
      onUpdateState({ ...state, figurinhas: updatedList });
    }
  };

  const handleResolveDenuncia = (denIndexId: string, actionType: 'arquivar' | 'resolvida') => {
    const updatedDenuncias = state.denuncias.map(d => {
      if (d.id === denIndexId) {
        return { ...d, status: actionType === 'arquivar' ? 'arquivada' as const : 'resolvida' as const };
      }
      return d;
    });
    // If punir was selected, let's also remove/pause associated target if found
    const targetRep = state.denuncias.find(d => d.id === denIndexId);
    let updatedStickers = state.figurinhas;
    if (actionType === 'resolvida' && targetRep) {
      updatedStickers = state.figurinhas.filter(f => f.id !== targetRep.targetId);
    }

    onUpdateState({ 
      ...state, 
      denuncias: updatedDenuncias,
      figurinhas: updatedStickers
    });
  };

  const saveCommissionConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateState({
      ...state,
      commissionRate: localCommRate
    });
    setSaveCommSuccess(true);
    setTimeout(() => setSaveCommSuccess(false), 2000);
  };

  const addCountryMetatag = () => {
    if (!newCountryName.trim()) return;
    setCountriesList([...countriesList, newCountryName]);
    setNewCountryName('');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ativo': return 'bg-green-950/40 text-green-300 border border-green-800/10';
      case 'suspenso': return 'bg-amber-955/40 text-amber-300 border border-amber-800/10';
      default: return 'bg-rose-955/40 text-rose-300 border border-rose-800/10';
    }
  };

  return (
    <div className="flex-1 py-8 px-4 max-w-7xl mx-auto w-full text-white">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* SIDEBAR COMPONENT LINKERS */}
        <aside className="bg-white/10 backdrop-blur-xl rounded-3xl p-5 border border-white/20 h-fit space-y-4 shadow-xl">
          <div className="flex items-center gap-3 pb-4 border-b border-white/5">
            <div className="p-2.5 rounded-xl bg-yellow-400 text-blue-950 flex items-center justify-center shadow-lg">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-xs block">Diretoria Geral</span>
              <span className="text-[10px] text-yellow-300 font-bold block">Controle Administrativo</span>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            <button
              onClick={() => setActiveTab('inicio')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'inicio' ? 'bg-[#FFDF00] text-blue-950' : 'text-gray-300 hover:bg-white/5'
              }`}
            >
              <LayoutGrid className="w-4 h-4" /> Visão Geral
            </button>

            <button
              id="tab-admin-usuarios"
              onClick={() => setActiveTab('usuarios')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'usuarios' ? 'bg-[#FFDF00] text-blue-950' : 'text-gray-300 hover:bg-white/5'
              }`}
            >
              <Users className="w-4 h-4" /> Gestão de Usuários
            </button>

            <button
              id="tab-admin-anuncios"
              onClick={() => setActiveTab('anuncios')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'anuncios' ? 'bg-[#FFDF00] text-blue-950' : 'text-gray-300 hover:bg-white/5'
              }`}
            >
              <Trophy className="w-4 h-4" /> Gestão de Anúncios
            </button>

            <button
              onClick={() => setActiveTab('pedidos')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'pedidos' ? 'bg-[#FFDF00] text-blue-950' : 'text-gray-300 hover:bg-white/5'
              }`}
            >
              <Users className="w-4 h-4" opacity={0.6} /> Auditoria Pedidos
            </button>

            <button
              id="tab-admin-denuncias"
              onClick={() => setActiveTab('denuncias')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'denuncias' ? 'bg-[#FFDF00] text-blue-950' : 'text-gray-300 text-rose-300 hover:bg-white/5'
              }`}
            >
              <AlertOctagon className="w-4 h-4 text-rose-400" /> Denúncias Pendentes
            </button>

            <button
              onClick={() => setActiveTab('comissoes')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'comissoes' ? 'bg-[#FFDF00] text-blue-950' : 'text-gray-300 hover:bg-white/5'
              }`}
            >
              <Percent className="w-4 h-4" /> Comissões Site
            </button>

            <button
              onClick={() => setActiveTab('categorias')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === 'categorias' ? 'bg-[#FFDF00] text-blue-950' : 'text-gray-300 hover:bg-white/5'
              }`}
            >
              <LayoutGrid className="w-4 h-4" /> Metadados / Catálogos
            </button>
          </nav>
        </aside>

        {/* CONTAINER AND SUBVIEW RENDERING */}
        <main className="lg:col-span-3 space-y-6">
          
          {activeTab === 'inicio' && (
            /* GENERAL VISÃO GERAL STATS INDEX CARD */
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="p-5 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-md animate-fade-in">
                  <span className="text-[9px] uppercase tracking-wider text-gray-400 font-extrabold block">Cadastro Usuários</span>
                  <span className="text-3xl font-black block mt-1">{totalUsersCount}</span>
                </div>
                <div className="p-5 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-md animate-fade-in">
                  <span className="text-[9px] uppercase tracking-wider text-gray-400 font-extrabold block">Figurinhas Ativas</span>
                  <span className="text-3xl font-black block mt-1">{totalStickersCount}</span>
                </div>
                <div className="p-5 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-md animate-fade-in">
                  <span className="text-[9px] uppercase tracking-wider text-gray-400 font-extrabold block">Vendas Intermediadas</span>
                  <span className="text-3xl font-black block mt-1 text-[#FFDF00]">{totalPedidosCount}</span>
                </div>
                <div className="p-5 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-md animate-fade-in">
                  <span className="text-[9px] uppercase tracking-wider text-gray-400 font-extrabold block">Lucro Comissão ({state.commissionRate}%)</span>
                  <span className="text-3xl font-black block mt-1 text-green-400">R$ {totalCommissionsEarned.toFixed(2)}</span>
                </div>
              </div>

              {/* REPORT ALERTS BOX */}
              {state.denuncias.filter(d => d.status === 'pendente').length > 0 && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 rounded-2xl flex items-start gap-3">
                  <AlertOctagon className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
                  <div>
                    <h4 className="font-extrabold text-white">Alerta de Denúncias no Ar!</h4>
                    <p className="text-[11px] text-gray-300 mt-0.5">Existem denúncias de fotos de figurinhas rasgadas ou preços abusivos pendentes de mediação.</p>
                    <button 
                      onClick={() => setActiveTab('denuncias')} 
                      className="mt-2 text-rose-400 font-bold hover:underline"
                    >
                      Processar Denúncias pendentes agora →
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

          {activeTab === 'usuarios' && (
            /* USER DIRECTORY SUSPEND BAN */
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Gestão de Usuários</h3>
                <p className="text-xs text-gray-400">Suspenda ou bana logins de compradores ou vendedores com reclamações excessivas</p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden text-xs shadow-lg">
                <table className="w-full text-left">
                  <thead className="bg-black/30 border-b border-white/10 text-[9px] text-gray-400 uppercase tracking-widest font-black">
                    <tr>
                      <th className="p-3">Colecionador</th>
                      <th className="p-3">E-mail</th>
                      <th className="p-3">Tipo Conta</th>
                      <th className="p-3 text-center">Cadastro</th>
                      <th className="p-3 text-center">Estado</th>
                      <th className="p-3 text-right">Controles</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-gray-300">
                    {state.users.map((u) => (
                      <tr key={u.id} className="hover:bg-white/5">
                        <td className="p-3 font-bold">{u.name}</td>
                        <td className="p-3 font-mono">{u.email}</td>
                        <td className="p-3 uppercase font-extrabold text-[10px] text-yellow-300">{u.role}</td>
                        <td className="p-3 text-center font-mono text-gray-400">{u.joinDate}</td>
                        <td className="p-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded text-[8px] uppercase font-black ${getStatusBadge(u.status)}`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="p-3 text-right space-x-1 shrink-0">
                          {u.status === 'ativo' ? (
                            <>
                              <button
                                onClick={() => handleUpdateUserStatus(u.id, 'suspenso')}
                                className="px-2 py-1 bg-amber-600/30 text-amber-300 text-[9px] font-bold uppercase rounded cursor-pointer"
                              >
                                Suspender
                              </button>
                              <button
                                onClick={() => handleUpdateUserStatus(u.id, 'banido')}
                                className="px-2 py-1 bg-red-650/40 text-red-300 text-[9px] font-bold uppercase rounded cursor-pointer"
                              >
                                Banir
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => handleUpdateUserStatus(u.id, 'ativo')}
                              className="px-2 py-1 bg-green-600/30 text-green-300 text-[9px] font-bold uppercase rounded cursor-pointer"
                            >
                              Reativar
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
            /* ACTIVES STICKERS CONTROL AUDIT */
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Gestão de Anúncios Gerais</h3>
                <p className="text-xs text-gray-400">Aprove, pause ou suspenda anúncios suspeitos da banca</p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden text-xs shadow-lg">
                <table className="w-full text-left">
                  <thead className="bg-black/30 border-b border-white/10 text-[9px] text-gray-400 uppercase tracking-widest font-black">
                    <tr>
                      <th className="p-3">Num</th>
                      <th className="p-3">Sticker</th>
                      <th className="p-3">Vendedor</th>
                      <th className="p-3">Tipo Rara</th>
                      <th className="p-3">Preço</th>
                      <th className="p-3 text-right">Mediação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-gray-300">
                    {state.figurinhas.map((fig) => (
                      <tr key={fig.id} className="hover:bg-white/5">
                        <td className="p-3 font-mono font-bold text-yellow-300">{fig.number}</td>
                        <td className="p-3 font-extrabold">{fig.name}</td>
                        <td className="p-3 text-gray-400">{fig.sellerName}</td>
                        <td className="p-3 uppercase font-extrabold text-[9px]">{fig.rarity}</td>
                        <td className="p-3 text-green-400 font-bold">R$ {fig.price.toFixed(2)}</td>
                        <td className="p-3 text-right space-x-1 shrink-0">
                          <button
                            onClick={() => handleStickerAction(fig.id, 'pausar')}
                            className="px-2 py-1 bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 text-[9px] font-bold uppercase rounded cursor-pointer"
                          >
                            Pausar
                          </button>
                          <button
                            onClick={() => handleStickerAction(fig.id, 'remover')}
                            className="px-2 py-1 bg-rose-955 hover:bg-rose-950 text-rose-300 text-[9px] font-bold uppercase rounded cursor-pointer"
                          >
                            Remover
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
            /* ALL TRANSACTIONS LOG AUDITS */
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Auditoria de Pedidos Intermediados</h3>
                <p className="text-xs text-gray-400 font-medium">Relatório total das vendas e tracking dos envios correios do site</p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden text-xs shadow-lg">
                <table className="w-full text-left">
                  <thead className="bg-black/30 border-b border-white/10 text-[9px] text-gray-450 uppercase tracking-widest font-black">
                    <tr>
                      <th className="p-3">Ref</th>
                      <th className="p-3">Comprador</th>
                      <th className="p-3">Vendedor</th>
                      <th className="p-3">Sticker</th>
                      <th className="p-3">Valor</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-gray-300">
                    {state.pedidos.map((ped) => (
                      <tr key={ped.id} className="hover:bg-white/5">
                        <td className="p-3 font-mono font-bold text-gray-450">#{ped.id}</td>
                        <td className="p-3 font-bold">{ped.buyerName}</td>
                        <td className="p-3">{ped.sellerName}</td>
                        <td className="p-3 font-mono">{ped.figurinhaName} ({ped.figurinhaNumber})</td>
                        <td className="p-3 font-bold text-green-400">R$ {ped.price.toFixed(2)}</td>
                        <td className="p-3 uppercase text-[9px] font-black">{ped.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'denuncias' && (
            /* FRAUD DISPUTES REPORTS MEDIATORS */
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Denúncias Recebidas</h3>
                <p className="text-xs text-gray-400">Mediação e julgamento de queixas enviadas pelos usuários</p>
              </div>

              {state.denuncias.length > 0 ? (
                <div className="space-y-4">
                  {state.denuncias.map((den) => (
                    <div key={den.id} className="p-5 bg-white/5 border border-white/10 rounded-2xl text-xs space-y-3">
                      <div className="flex justify-between items-baseline">
                        <h4 className="font-extrabold text-rose-400 uppercase tracking-wider">⚠️ {den.targetType === 'anuncio' ? 'Anúncio sob Queixa' : 'Estelionato de Usuário'}</h4>
                        <span className="text-[10px] text-gray-500 font-mono">Enviado em: {den.date}</span>
                      </div>

                      <div className="bg-black/35 p-3 rounded-xl border border-white/5">
                        <p className="font-extrabold text-white text-[11px]">Item Denunciado: {den.targetName} ({den.targetId})</p>
                        <p className="text-gray-300 mt-1 font-medium">📜 Motivo alegado: “{den.reason}”</p>
                        <p className="text-[10px] text-gray-500 mt-1.5 font-mono">Denunciante: {den.reporterName}</p>
                      </div>

                      <div className="flex items-center justify-between text-[11px] border-t border-white/5 pt-2.5">
                        <span className="text-gray-450 font-bold uppercase">Estado: <b>{den.status}</b></span>
                        
                        {den.status === 'pendente' ? (
                          <div className="flex gap-2.5">
                            <button
                              id={`den-punir-${den.id}`}
                              onClick={() => handleResolveDenuncia(den.id, 'resolvida')}
                              className="px-3 py-1.5 bg-red-600 hover:bg-red-500 rounded text-white font-extrabold uppercase text-[9px] cursor-pointer"
                            >
                              Banir Anúncio / Punir
                            </button>
                            <button
                              onClick={() => handleResolveDenuncia(den.id, 'arquivar')}
                              className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-gray-400 font-bold uppercase text-[9px] cursor-pointer"
                            >
                              Arquivar Reclamação
                            </button>
                          </div>
                        ) : (
                          <span className="text-emerald-400 font-black">✓ CASO ARQUIVADO / INTEGRALMENTE CONCLUÍDO</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center bg-white/5 border border-white/5 rounded-2xl text-gray-400 text-xs">
                  Nenhuma queixa de usuário registrada atualmente no sistema.
                </div>
              )}
            </div>
          )}

          {activeTab === 'comissoes' && (
            /* CONFIG RATE AND LEDGER TABLE */
            <div className="space-y-6">
              
              <form onSubmit={saveCommissionConfig} className="p-6 bg-white/5 border border-white/10 rounded-2xl space-y-4">
                <h4 className="text-sm font-black text-white uppercase tracking-wider">Ajuste de Alíquota da Plataforma</h4>
                <p className="text-xs text-gray-450 font-medium">As taxas são retidas automaticamente de cada transação de figurinha concluída no marketplace.</p>

                {saveCommSuccess && (
                  <div className="p-3 bg-green-950/60 text-green-300 text-xs font-bold rounded-xl">
                    ✓ Taxa de intermediação ajustada com sucesso no sistema.
                  </div>
                )}

                <div className="max-w-xs space-y-2">
                  <div className="flex items-center gap-3">
                    <input
                      id="comm-rate-input"
                      type="number"
                      required
                      min="1"
                      max="40"
                      value={localCommRate}
                      onChange={(e) => setLocalCommRate(Number(e.target.value))}
                      className="bg-black/50 border border-white/15 rounded-xl px-4 py-2 text-sm text-white font-mono font-bold w-24 text-center focus:outline-none"
                    />
                    <span className="text-sm font-black text-[#FFDF00]">% por transação</span>
                  </div>
                </div>

                <button
                  id="btn-admin-comm-save"
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xs font-black uppercase rounded-xl transition-all cursor-pointer"
                >
                  Salvar Nova Alíquota
                </button>
              </form>

            </div>
          )}

          {activeTab === 'categorias' && (
            /* METADATA CRUD SELECT CLASSIFIER */
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
              <h4 className="text-sm font-black text-white uppercase tracking-wider">Tabelas Auxiliares de Copa / Países</h4>
              <p className="text-xs text-gray-400 font-medium">Adicione ou classifique federações participantes para os filtros de busca</p>

              <div className="flex gap-2">
                <input
                  id="new-country-name-input"
                  type="text"
                  value={newCountryName}
                  onChange={(e) => setNewCountryName(e.target.value)}
                  placeholder="Ex: Itália 🇮🇹, Alemanha 🇩🇪"
                  className="bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white max-w-xs focus:outline-none focus:border-[#FFDF00]"
                />
                <button
                  id="btn-add-metatag-country"
                  type="button"
                  onClick={addCountryMetatag}
                  className="px-4 py-2 bg-[#FFDF00] hover:bg-yellow-400 text-blue-955 text-xs font-extrabold rounded-xl uppercase transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Cadastrar País
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-4">
                {countriesList.map((country, idx) => (
                  <div key={idx} className="bg-black/40 p-2.5 rounded-xl border border-white/10 text-xs font-extrabold text-gray-300">
                    {country}
                  </div>
                ))}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};
