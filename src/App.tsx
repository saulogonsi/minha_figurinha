import React, { useState, useEffect } from 'react';
import { GlobalState, User, Figurinha, Negociacao, Pedido } from './types';
import { getSavedState, saveState } from './data';

// Component modules
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { LoginScreen } from './components/LoginScreen';
import { MarketplaceScreen } from './components/MarketplaceScreen';
import { DetailScreen } from './components/DetailScreen';
import { CompradorDashboard } from './components/CompradorDashboard';
import { VendedorDashboard } from './components/VendedorDashboard';
import { NegotiationScreen } from './components/NegotiationScreen';
import { AdminDashboard } from './components/AdminDashboard';
import { CentralMelhorias } from './components/CentralMelhorias';
import { PainelAcessibilidade, A11yConfig, playAcousticAlert } from './components/PainelAcessibilidade';

// Visual icon indicators for transactional checkout alerts
import { ShieldCheck, Info, CheckCircle, Smartphone, Award, Trophy, CreditCard } from 'lucide-react';

export default function App() {
  const [state, setState] = useState<GlobalState>(() => getSavedState());

  const [a11y, setA11y] = useState<A11yConfig>(() => {
    try {
      const stored = localStorage.getItem('minha_figurinha_a11y');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return {
      highContrast: false,
      textSize: 'standard',
      dyslexicSpacing: false,
      colorBlindFilter: 'none',
      reduceMotion: false,
      thickFocus: true,
      voiceSynthesizer: false,
      helperHints: true,
      soundAlerts: true,
      zoomedCromos: true
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem('minha_figurinha_a11y', JSON.stringify(a11y));
    } catch (e) {}
  }, [a11y]);

  // Views options: 'landing' | 'login' | 'marketplace' | 'detail' | 'comprador' | 'vendedor' | 'negotiation' | 'admin'
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'marketplace' | 'detail' | 'comprador' | 'vendedor' | 'negotiation' | 'admin'>('landing');

  // Sub-detail target references
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [selectedNegotiationId, setSelectedNegotiationId] = useState<string | null>(null);

  // Deep search parameters for interactive search triggers
  const [searchQuery, setSearchQuery] = useState('');
  const [countryQuery, setCountryQuery] = useState('');

  // Favorites tracking (per user or local session)
  const [favorites, setFavorites] = useState<string[]>([]);

  // Toast dynamic notification stack
  const [toastText, setToastText] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'info'>('success');

  // Checkout modal simulation state variables
  const [checkoutActive, setCheckoutActive] = useState(false);
  const [checkoutSticker, setCheckoutSticker] = useState<Figurinha | null>(null);
  const [checkoutNegotiation, setCheckoutNegotiation] = useState<Negociacao | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card'>('pix');
  const [buyerCpf, setBuyerCpf] = useState('');
  const [buyerCardNum, setBuyerCardNum] = useState('');
  const [paymentDone, setPaymentDone] = useState(false);

  // Sync to database
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync favorites on user switch
  useEffect(() => {
    const userId = state.currentUser?.id || 'visitor';
    const savedFavs = localStorage.getItem(`favorites_${userId}`);
    if (savedFavs) {
      setFavorites(JSON.parse(savedFavs));
    } else {
      setFavorites([]);
    }
  }, [state.currentUser]);

  const triggerToast = (text: string, type: 'success' | 'info' = 'success') => {
    setToastText(text);
    setToastType(type);
    
    // Auto voice announce & sound alert Integration
    window.dispatchEvent(new CustomEvent('a11y-announce', { detail: { text } }));
    if (a11y.soundAlerts) {
      playAcousticAlert(type === 'success' ? 'success' : 'info');
    }

    setTimeout(() => {
      setToastText(null);
    }, 4000);
  };

  const handleFavoriteToggle = (id: string, isFav: boolean) => {
    let nextFavs = [...favorites];
    if (isFav) {
      if (!nextFavs.includes(id)) nextFavs.push(id);
      triggerToast('★ Figurinha adicionada aos seus favoritos!');
    } else {
      nextFavs = nextFavs.filter(fid => fid !== id);
      triggerToast('Figurinha removida dos seus favoritos.', 'info');
    }
    setFavorites(nextFavs);
    const userId = state.currentUser?.id || 'visitor';
    localStorage.setItem(`favorites_${userId}`, JSON.stringify(nextFavs));
  };

  const handleLoginSuccess = (user: User) => {
    setState(prev => ({ ...prev, currentUser: user }));
    triggerToast(`Olá ${user.name}! Login efetuado com sucesso.`);
    
    // Redirect appropriately
    if (user.role === 'admin') {
      setCurrentView('admin');
    } else if (user.role === 'vendedor') {
      setCurrentView('vendedor');
    } else {
      setCurrentView('comprador');
    }
  };

  const handleRegisterSuccess = (newUser: User) => {
    setState(prev => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUser: newUser
    }));
    triggerToast('Conta criada com sucesso! Boas trocas.');
    setCurrentView('comprador');
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, currentUser: null }));
    triggerToast('Você saiu da sua conta.', 'info');
    setCurrentView('landing');
  };

  // Navigations route switcher
  const handleNavigate = (view: typeof currentView) => {
    setSearchQuery('');
    setCountryQuery('');
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToMarketplace = (search?: string, country?: string) => {
    if (search) setSearchQuery(search);
    if (country) setCountryQuery(country);
    setCurrentView('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewSticker = (id: string) => {
    setSelectedStickerId(id);
    setCurrentView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenNegotiation = (id: string) => {
    setSelectedNegotiationId(id);
    setCurrentView('negotiation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Action links from details
  const handleBuyNow = (fig: Figurinha) => {
    setCheckoutSticker(fig);
    setCheckoutNegotiation(null);
    setBuyerCpf('');
    setBuyerCardNum('');
    setPaymentDone(false);
    setCheckoutActive(true);
  };

  const handleNegotiatePrice = (fig: Figurinha) => {
    if (!state.currentUser) return;

    // Check if an existing negotiation already exists between this buyer and seller for this sticker
    const existing = state.negociacoes.find(n => 
      n.buyerId === state.currentUser?.id && 
      n.sellerId === fig.sellerId && 
      n.figurinhaId === fig.id
    );

    if (existing) {
      handleOpenNegotiation(existing.id);
    } else {
      // Create new proposal negotiation setup
      const newNegoId = 'nego_' + Date.now();
      const firstMsgText = `Olá! Tenho interesse na sua figurinha do ${fig.name} número ${fig.number}. Podemos negociar?`;
      
      const firstMessage = {
        id: 'msg1_' + Date.now(),
        senderId: state.currentUser.id,
        senderName: state.currentUser.name,
        text: firstMsgText,
        timestamp: new Date().toISOString()
      };

      const newNego: Negociacao = {
        id: newNegoId,
        buyerId: state.currentUser.id,
        buyerName: state.currentUser.name,
        sellerId: fig.sellerId,
        sellerName: fig.sellerName,
        figurinhaId: fig.id,
        figurinhaName: fig.name,
        figurinhaNumber: fig.number,
        figurinhaSelection: fig.selection,
        figurinhaPrice: fig.price,
        currentOffer: fig.price,
        status: 'em_andamento',
        lastMessage: firstMsgText,
        messages: [firstMessage]
      };

      setState(prev => ({
        ...prev,
        negociacoes: [newNego, ...prev.negociacoes]
      }));

      triggerToast('💬 Canal de negociação criado! Pergunte ao vendedor.');
      handleOpenNegotiation(newNegoId);
    }
  };

  const handlePaymentCheckoutComplete = (nego: Negociacao) => {
    const matchingSticker = state.figurinhas.find(f => f.id === nego.figurinhaId);
    if (matchingSticker) {
      setCheckoutSticker({
        ...matchingSticker,
        price: nego.currentOffer || matchingSticker.price
      });
    } else {
      // backup
      setCheckoutSticker({
        id: nego.figurinhaId,
        name: nego.figurinhaName,
        number: nego.figurinhaNumber,
        selection: nego.figurinhaSelection,
        position: 'Jogador',
        rarity: 'comum',
        condition: 'nova',
        price: nego.currentOffer || 10,
        quantity: 1,
        description: '',
        sellerId: nego.sellerId,
        sellerName: nego.sellerName,
        sellerRating: 5,
        sellerVerified: true
      });
    }
    setCheckoutNegotiation(nego);
    setBuyerCpf('');
    setBuyerCardNum('');
    setPaymentDone(false);
    setCheckoutActive(true);
  };

  // Submit actual payment trigger simulation
  const handleProcessPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutSticker) return;

    // Create a new Order in Database
    const newOrderId = 'ped_' + Date.now().toString().slice(-4);
    const orderItem: Pedido = {
      id: newOrderId,
      buyerId: state.currentUser?.id || 'guest',
      buyerName: state.currentUser?.name || 'Comprador Anon',
      sellerId: checkoutSticker.sellerId,
      sellerName: checkoutSticker.sellerName,
      figurinhaId: checkoutSticker.id,
      figurinhaName: checkoutSticker.name,
      figurinhaNumber: checkoutSticker.number,
      figurinhaSelection: checkoutSticker.selection,
      price: checkoutSticker.price,
      quantity: 1,
      status: 'aguardando_pagamento',
      date: new Date().toISOString().split('T')[0]
    };

    let updatedFigurinhasList = state.figurinhas;
    // Decrement stock quantity
    updatedFigurinhasList = state.figurinhas.map(f => {
      if (f.id === checkoutSticker.id) {
        const nextQty = Math.max(0, f.quantity - 1);
        return { ...f, quantity: nextQty };
      }
      return f;
    });

    let updatedNegosList = state.negociacoes;
    if (checkoutNegotiation) {
      // Mark negotiation as concluded
      updatedNegosList = state.negociacoes.map(n => {
        if (n.id === checkoutNegotiation.id) {
          const finishedMsg = {
            id: 'm_con_' + Date.now(),
            senderId: 'sistema',
            senderName: 'Minha Figurinha Sistema',
            text: `✓ Compra concluída com sucesso! Referência do Pedido Postal: #${newOrderId}. Obrigado por negociar no Minha Figurinha.`,
            timestamp: new Date().toISOString()
          };
          return {
            ...n,
            status: 'concluida' as const,
            lastMessage: 'Compra realizada com sucesso.',
            messages: [...n.messages, finishedMsg]
          };
        }
        return n;
      });
    }

    setState(prev => ({
      ...prev,
      pedidos: [orderItem, ...prev.pedidos],
      figurinhas: updatedFigurinhasList,
      negociacoes: updatedNegosList
    }));

    setPaymentDone(true);
    triggerToast(`🎉 Compra efetuada do jogador ${checkoutSticker.name}!`);
  };

  const activeSticker = selectedStickerId ? state.figurinhas.find(f => f.id === selectedStickerId) : null;

  return (
    <div 
      className="min-h-screen font-sans text-white antialiased flex flex-col relative overflow-x-hidden"
      style={{ background: 'radial-gradient(circle at 10% 10%, #002776 0%, #009C3B 50%, #FFDF00 120%)' }}
    >
      {/* Keyboard Accessibility: Skip Header focus facilitator */}
      <a 
        href="#main-content-anchor" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 bg-[#FFDF00] text-[#002776] px-4 py-2.5 rounded-xl text-xs font-black border-2 border-[#002776] shadow-2xl focus:ring-4 focus:ring-emerald-400"
      >
        Atalho: Pular para o Conteúdo de Figurinhas ⚽
      </a>

      {/* Hidden ARIA Live region announcing dynamic catalog details automatically for screen readers */}
      <div id="a11y-live-region" className="sr-only" aria-live="polite"></div>
      
      {/* Ambient Mesh Glows */}
      <div className="absolute top-[-100px] right-[-100px] w-96 h-96 bg-blue-600 rounded-full blur-[120px] opacity-40 pointer-events-none z-0" />
      <div className="absolute bottom-[-100px] left-[-100px] w-96 h-96 bg-yellow-400 rounded-full blur-[120px] opacity-35 pointer-events-none z-0" />

      {/* Decorative soccer stadium grid background line patterns */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />
      
      <Header
        currentUser={state.currentUser}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        activeView={currentView}
      />

      <CentralMelhorias />

      {/* Dynamic Toast Alerts banner element */}
      {toastText && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-2xl border transition-all duration-300 transform translate-y-0 flex items-center gap-3 max-w-sm ${
          toastType === 'success' 
            ? 'bg-gradient-to-r from-green-950 to-emerald-950 text-green-200 border-green-500/40' 
            : 'bg-blue-950 text-blue-100 border-blue-500/40'
        }`}>
          <div className="p-1.5 rounded-xl bg-black/40 text-emerald-400">
            <CheckCircle className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-wider">Aviso da Banca</p>
            <p className="text-[11px] text-gray-300 mt-0.5">{toastText}</p>
          </div>
        </div>
      )}

      {/* Primary Route Switcher Layer */}
      <div className="flex-1 relative z-10 flex flex-col">
        {currentView === 'landing' && (
          <LandingPage
            figurinhas={state.figurinhas}
            onNavigate={handleNavigate}
            onViewSticker={handleViewSticker}
          />
        )}

        {currentView === 'login' && (
          <LoginScreen
            users={state.users}
            onLoginSuccess={handleLoginSuccess}
            onRegisterSuccess={handleRegisterSuccess}
          />
        )}

        {currentView === 'marketplace' && (
          <MarketplaceScreen
            figurinhas={state.figurinhas}
            onViewSticker={handleViewSticker}
            favorites={favorites}
            onFavoriteToggle={handleFavoriteToggle}
            initialSearchQuery={searchQuery}
            initialCountryQuery={countryQuery}
          />
        )}

        {currentView === 'detail' && activeSticker && (
          <DetailScreen
            figurinha={activeSticker}
            allFigurinhas={state.figurinhas}
            currentUser={state.currentUser}
            favorites={favorites}
            onFavoriteToggle={handleFavoriteToggle}
            onGoBack={() => handleNavigate('marketplace')}
            onNavigate={handleNavigate}
            onBuyNow={handleBuyNow}
            onNegotiatePrice={handleNegotiatePrice}
          />
        )}

        {currentView === 'comprador' && state.currentUser && (
          <CompradorDashboard
            currentUser={state.currentUser}
            state={state}
            onUpdateState={setState}
            onNavigateToMarketplace={handleNavigateToMarketplace}
            onOpenNegotiation={handleOpenNegotiation}
            onViewSticker={handleViewSticker}
          />
        )}

        {currentView === 'vendedor' && state.currentUser && (
          <VendedorDashboard
            currentUser={state.currentUser}
            state={state}
            onUpdateState={setState}
            onOpenNegotiation={handleOpenNegotiation}
            onViewSticker={handleViewSticker}
          />
        )}

        {currentView === 'negotiation' && state.currentUser && selectedNegotiationId && (
          <NegotiationScreen
            currentUser={state.currentUser}
            state={state}
            negotiationId={selectedNegotiationId}
            onUpdateState={setState}
            onGoBack={() => {
              if (state.currentUser?.role === 'vendedor') {
                setCurrentView('vendedor');
              } else {
                setCurrentView('comprador');
              }
            }}
            onPaymentCheckoutComplete={handlePaymentCheckoutComplete}
          />
        )}

        {currentView === 'admin' && state.currentUser && (
          <AdminDashboard
            currentUser={state.currentUser}
            state={state}
            onUpdateState={setState}
            onViewSticker={handleViewSticker}
          />
        )}
      </div>

      {/* CHECKOUT SIMULATION PIX/CC MODAL OVERLAY */}
      {checkoutActive && checkoutSticker && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-white border border-slate-200 text-slate-800 rounded-3xl p-6 shadow-2xl relative space-y-4">
            
            <button
              onClick={() => setCheckoutActive(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 font-extrabold text-sm cursor-pointer"
            >
              ✕
            </button>

            {!paymentDone ? (
              /* BEFORE PYT */
              <form onSubmit={handleProcessPaymentSubmit} className="space-y-4 text-slate-850">
                <div className="text-center">
                  <span className="text-[#002776] uppercase font-black text-[10px] tracking-widest bg-[#002776]/5 px-3.5 py-1 rounded-full">
                    Sessão Segura de Pagamento
                  </span>
                  <h3 className="text-xl font-black mt-2.5 text-slate-900">Fechar pedido de figurinha</h3>
                  <p className="text-xs text-slate-500">Garanta suas duplicadas com envio intermediado</p>
                </div>

                {/* Sticker Review Card */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center font-black text-green-800 text-xs font-mono border border-green-200">
                    {checkoutSticker.number}
                  </div>
                  <div className="flex-1 text-xs">
                    <h4 className="font-extrabold text-slate-900">{checkoutSticker.name}</h4>
                    <span className="text-slate-500 block mt-0.5">Vendedor: {checkoutSticker.sellerName}</span>
                  </div>
                  <div className="text-right text-xs shrink-0 font-mono">
                    <span className="block text-[8px] text-slate-400 uppercase font-black">VALOR</span>
                    <span className="font-extrabold text-green-700">
                      R$ {checkoutSticker.price.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                </div>

                {/* Payment methodology tab select */}
                <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('pix')}
                    className={`py-2 text-xs font-extrabold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      paymentMethod === 'pix' ? 'bg-[#002776] text-white' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" /> Pix Copia e Cola
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`py-2 text-xs font-extrabold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      paymentMethod === 'card' ? 'bg-[#002776] text-white' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" /> Cartão de Crédito
                  </button>
                </div>

                {paymentMethod === 'pix' ? (
                  /* PIX COPIA COLA DETS */
                  <div className="space-y-3 bg-slate-50 p-4 rounded-2xl text-center border border-slate-200">
                    {/* Simulated visual QR Code outline */}
                    <div className="w-32 h-32 bg-white rounded-xl mx-auto flex items-center justify-center shadow-inner relative border border-slate-200 overflow-hidden">
                      {/* Pix Logo element representation inside qr */}
                      <span className="text-xs font-black text-[#002776] tracking-tight">PIX COPA HUB</span>
                    </div>
                    <p className="text-[10px] text-slate-500">
                      Aponte a câmera do seu celular no QR Code acima ou confirme seus dados para simular a liquidação virtual imediata.
                    </p>

                    <div className="text-left">
                      <label className="block text-[8px] font-black uppercase text-slate-400 mb-1">CPF DO COMPRADOR</label>
                      <input
                        type="text"
                        required
                        value={buyerCpf}
                        onChange={(e) => setBuyerCpf(e.target.value)}
                        placeholder="Ex: 123.456.789-10"
                        className="w-full bg-white border border-slate-200 px-3 py-2 text-xs rounded-xl focus:outline-none focus:border-[#002776]"
                      />
                    </div>
                  </div>
                ) : (
                  /* CREDIT CARD DETS */
                  <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                    <div>
                      <label className="block text-[8px] font-black uppercase text-slate-400 mb-1">DÍGITOS DO CARTÃO</label>
                      <input
                        type="text"
                        required
                        value={buyerCardNum}
                        onChange={(e) => setBuyerCardNum(e.target.value)}
                        placeholder="Ex: 4000 1234 5678 9010"
                        className="w-full bg-white border border-slate-200 px-3 py-2 text-xs rounded-xl focus:outline-none focus:border-[#002776]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[8px] font-black uppercase text-slate-500 mb-1">VENCIMENTO</label>
                        <input type="text" required placeholder="MM/AA" className="w-full bg-white border border-slate-200 px-3 py-2 text-xs rounded-xl focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-[8px] font-black uppercase text-slate-500 mb-1">CVV</label>
                        <input type="text" required placeholder="123" className="w-full bg-white border border-[#444] px-3 py-2 text-xs rounded-xl focus:outline-none" />
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-[#009C3B] hover:bg-green-650 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer block text-center shadow-md shadow-green-600/10"
                >
                  Confirmar Pagamento Simulado
                </button>
              </form>
            ) : (
              /* AFTER PYT */
              <div className="text-center p-4 space-y-4 text-slate-800">
                <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full border border-green-250 flex items-center justify-center mx-auto shadow-md">
                  <ShieldCheck className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-xl font-black uppercase text-[#002776]">Transação Concluída!</h3>
                <p className="text-xs text-slate-500">
                  Parabéns! O pagamento simulado foi processado corretamente pela nossa compensação de testes em tempo real.
                </p>
                <div className="bg-slate-50 p-4 rounded-xl text-[11px] text-slate-600 font-mono space-y-1.5 border border-slate-200 text-left">
                  <p>📦 <b>REMETENTE:</b> {checkoutSticker.sellerName}</p>
                  <p>🚚 <b>MÉTODO:</b> Envio via Correios Carta Registrada</p>
                  <p>📅 <b>PRAZO:</b> Entrega estimada em 3 a 5 dias úteis</p>
                </div>
                <button
                  onClick={() => {
                    setCheckoutActive(false);
                    // Redirect to Buyer Dashboard log
                    setCurrentView('comprador');
                  }}
                  className="w-full py-3 bg-[#009C3B] hover:bg-green-650 text-white text-xs font-black uppercase rounded-xl transition-colors cursor-pointer block"
                >
                  Ir para Meu Painel de Compras
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* PAUX (Painel Universal de Acessibilidade e Facilitações) Integration Element */}
      <PainelAcessibilidade
        config={a11y}
        onUpdateConfig={setA11y}
        onTriggerToast={triggerToast}
        activeView={currentView}
        onNavigate={handleNavigate}
      />

      {/* Dynamic Accessible Style overrides injection based on PAUX Configuration */}
      <style>{`
        ${a11y.highContrast ? `
          * {
            border-color: #000000 !important;
          }
          .bg-white, .bg-slate-50, .bg-slate-100 {
            background-color: #000000 !important;
            color: #ffffff !important;
          }
          .text-slate-800, .text-slate-900, .text-slate-700, .text-slate-600 {
            color: #ffffff !important;
          }
          input, select, textarea {
            background-color: #222222 !important;
            color: #ffffff !important;
            border: 2px solid #ffffff !important;
          }
        ` : ''}
        ${a11y.textSize === 'large' ? `
          html, body, p, span, button, input, select, label {
            font-size: 104% !important;
          }
        ` : a11y.textSize === 'huge' ? `
          html, body, p, span, button, input, select, label {
            font-size: 112% !important;
          }
        ` : ''}
        ${a11y.dyslexicSpacing ? `
          html, body, p, span, div, button, input, select, label {
            letter-spacing: 0.1em !important;
            line-height: 1.8 !important;
            word-spacing: 0.12em !important;
          }
        ` : ''}
        ${a11y.thickFocus ? `
          *:focus-visible, input:focus, select:focus, button:focus {
            outline: 3px solid #ffdf00 !important;
            outline-offset: 2px !important;
            box-shadow: 0 0 10px #ffdf00 !important;
          }
        ` : ''}
        ${a11y.reduceMotion ? `
          *, *::before, *::after {
            animation-duration: 0.01s !important;
            animation-delay: 0s !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01s !important;
            scroll-behavior: auto !important;
          }
          .animate-bounce, .animate-bounce-slow, .animate-pulse, .animate-ping {
            animation: none !important;
          }
        ` : ''}
        ${a11y.colorBlindFilter === 'protanopia' ? `
          body {
            filter: url('#protanopia-filter') !important;
          }
        ` : ''}
        ${a11y.colorBlindFilter === 'deuteranopia' ? `
          body {
            filter: url('#deuteranopia-filter') !important;
          }
        ` : ''}
        ${a11y.colorBlindFilter === 'tritanopia' ? `
          body {
            filter: url('#tritanopia-filter') !important;
          }
        ` : ''}
        ${a11y.colorBlindFilter === 'grayscale' ? `
          body {
            filter: grayscale(100%) !important;
          }
        ` : ''}
      `}</style>

      {/* SVG-based color matrix filters for client-side color-blind simulator support */}
      <svg style={{ display: 'none' }}>
        <defs>
          <filter id="protanopia-filter">
            <feColorMatrix type="matrix" values="0.567, 0.433, 0, 0, 0, 0.558, 0.442, 0, 0, 0, 0, 0.242, 0.758, 0, 0, 0, 0, 0, 1, 0" />
          </filter>
          <filter id="deuteranopia-filter">
            <feColorMatrix type="matrix" values="0.625, 0.375, 0, 0, 0, 0.7, 0.3, 0, 0, 0, 0, 0.3, 0.7, 0, 0, 0, 0, 0, 1, 0" />
          </filter>
          <filter id="tritanopia-filter">
            <feColorMatrix type="matrix" values="0.95, 0.05, 0, 0, 0, 0, 0.433, 0.567, 0, 0, 0, 0, 0.475, 0.525, 0, 0, 0, 0, 1, 0" />
          </filter>
        </defs>
      </svg>

    </div>
  );
}
