import React, { useState } from 'react';
import { Figurinha, User } from '../types';
import { Star, Shield, ArrowLeft, Heart, MessageSquare, ShoppingCart, Info, Award } from 'lucide-react';
import { StickerCard } from './StickerCard';

interface DetailScreenProps {
  figurinha: Figurinha;
  allFigurinhas: Figurinha[];
  currentUser: User | null;
  favorites: string[];
  onFavoriteToggle: (id: string, isFav: boolean) => void;
  onGoBack: () => void;
  onNavigate: (view: 'landing' | 'login' | 'marketplace' | 'comprador' | 'vendedor' | 'admin' | 'negotiation') => void;
  onBuyNow: (fig: Figurinha) => void;
  onNegotiatePrice: (fig: Figurinha) => void;
  onViewSticker: (id: string) => void;
}

export const DetailScreen: React.FC<DetailScreenProps> = ({
  figurinha,
  allFigurinhas,
  currentUser,
  favorites,
  onFavoriteToggle,
  onGoBack,
  onNavigate,
  onBuyNow,
  onNegotiatePrice,
  onViewSticker,
}) => {
  const [zoomActive, setZoomActive] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const isFavorited = favorites.includes(figurinha.id);

  // Compute other stickers from this same seller
  const otherFromSeller = allFigurinhas
    .filter(f => f.sellerId === figurinha.sellerId && f.id !== figurinha.id)
    .slice(0, 3);

  // Compute similar stickers (e.g. from same team or same position)
  const similarStickers = allFigurinhas
    .filter(f => (f.selection === figurinha.selection || f.position === figurinha.position) && f.id !== figurinha.id && f.sellerId !== figurinha.sellerId)
    .slice(0, 3);

  const handleActionPrecheck = (actionCallback: () => void) => {
    if (!currentUser) {
      setShowLoginModal(true);
    } else {
      actionCallback();
    }
  };

  const getRarityTextAndBadge = (rarity: string) => {
    switch (rarity) {
      case 'brilhante':
        return { text: 'Brilhante Holográfica', bg: 'bg-yellow-400 text-yellow-950 border-yellow-300' };
      case 'rara':
        return { text: 'Rara Especial', bg: 'bg-blue-600 text-white border-blue-400' };
      default:
        return { text: 'Comum Clássica', bg: 'bg-gray-700 text-gray-200 border-gray-600' };
    }
  };

  const getFlagEmoji = (sel: string) => {
    switch (sel.toLowerCase()) {
      case 'brasil': return '🇧🇷';
      case 'argentina': return '🇦🇷';
      case 'frança':
      case 'franca': return '🇫🇷';
      case 'portugal': return '🇵🇹';
      case 'croácia':
      case 'croacia': return '🇭🇷';
      default: return '🏳️';
    }
  };

  const badgeInfo = getRarityTextAndBadge(figurinha.rarity);

  return (
    <div className="flex-1 py-8 px-4 max-w-7xl mx-auto w-full text-white">
      {/* Breadcrumb / Back button action link header */}
      <button
        id="detail-back-button"
        onClick={onGoBack}
        className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white mb-6 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar ao Mercado
      </button>

      {/* Main detail splitter */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        
        {/* LEFT COLUMN: Sticker Preview with Interactive Hover magnifier */}
        <div className="flex flex-col items-center">
          <div 
            id="sticker-interactive-zoom-container"
            onMouseEnter={() => setZoomActive(true)}
            onMouseLeave={() => setZoomActive(false)}
            className="relative w-full max-w-sm aspect-[4/5] rounded-3xl overflow-hidden border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] cursor-crosshair group bg-black/40"
          >
            {/* Hover visual scale up or custom Zoom simulation helper */}
            <div className={`w-full h-full p-4 flex flex-col justify-between transition-transform duration-500 ${zoomActive ? 'scale-110' : 'scale-100'}`}>
              <div className="flex justify-between items-start z-10">
                <span className={`px-3 py-1 font-black text-xs rounded-full uppercase tracking-widest ${badgeInfo.bg}`}>
                  {badgeInfo.text}
                </span>
                <span className="text-xs font-mono font-bold text-yellow-300 bg-black/60 px-2.5 py-1 rounded-xl">
                  {figurinha.number}
                </span>
              </div>

              {/* Player Face/Identity Center Layout */}
              <div className="flex flex-col items-center justify-center py-6 relative z-10">
                <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-[#009C3B]/60 via-[#FFDF00]/30 to-[#002776]/60 p-1 mb-3">
                  <div className="w-full h-full rounded-full bg-[#020b22] border border-white/10 flex items-center justify-center font-black text-white text-5xl">
                    {figurinha.name.charAt(0)}
                  </div>
                </div>
                
                <h2 className="text-2xl font-black text-center tracking-normal uppercase text-white shadow-sm">
                  {figurinha.name}
                </h2>
                <p className="text-xs text-yellow-400 font-bold bg-black/40 px-2.5 py-0.5 mt-1 rounded-md">
                  {figurinha.position}
                </p>
              </div>

              {/* Bottom Card Identity detail info */}
              <div className="bg-black/40 backdrop-blur-md rounded-2xl p-4 border border-white/5 z-10 flex justify-between items-center text-xs">
                <div>
                  <span className="block text-[8px] text-gray-400 font-bold uppercase tracking-widest">SELEÇÃO</span>
                  <span className="text-white font-extrabold flex items-center gap-1.5 mt-0.5">
                    {getFlagEmoji(figurinha.selection)} {figurinha.selection}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[8px] text-gray-400 font-bold uppercase tracking-widest">CONSERVAÇÃO</span>
                  <span className="text-xs text-white uppercase font-black">{figurinha.condition}</span>
                </div>
              </div>
            </div>

            {/* Dynamic Gold Overlay shimmer */}
            {figurinha.rarity === 'brilhante' && (
              <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 select-none pointer-events-none group-hover:left-full transition-all duration-1000" />
            )}
          </div>
          <span className="text-[10px] text-gray-500 mt-2 font-mono">
            * Passe o mouse em cima para simular ampliação de inspeção de bordas.
          </span>
        </div>

        {/* RIGHT COLUMN: Buying and negotiating controls, prices, seller profile */}
        <div className="space-y-6">
          
          {/* Main Title, Rarity and tags */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded font-black uppercase">
                {figurinha.condition === 'nova' ? 'PERFEITO ESTADO' : 'USADA / COM DETALHES'}
              </span>
              <span className="text-xs text-gray-400">| Disponível: {figurinha.quantity} un</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black">{figurinha.name}</h1>
            <p className="text-xs text-gray-400 mt-1">Número do Álbum: {figurinha.number} • Copa do Mundo Catar/EUA</p>
          </div>

          <div className="border-t border-b border-white/5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs text-gray-400 uppercase font-bold tracking-widest block">VALOR DO ANÚNCIO</span>
              <span className="text-3xl font-black text-green-400">
                R$ {figurinha.price.toFixed(2).replace('.', ',')}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                id="toggle-fav-detail"
                onClick={() => onFavoriteToggle(figurinha.id, !isFavorited)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  isFavorited 
                    ? 'bg-rose-500/10 text-rose-500 border-rose-500/30' 
                    : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-300'
                }`}
                title={isFavorited ? 'Remover dos favoritos' : 'Favoritar figurinha'}
              >
                <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
              </button>
              
              <button
                id="btn-detail-negotiate"
                onClick={() => handleActionPrecheck(() => onNegotiatePrice(figurinha))}
                className="px-5 py-3 rounded-2xl bg-[#FFDF00]/20 border border-[#FFDF00]/30 hover:bg-[#FFDF00]/30 text-[#FFDF00] text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" /> Negociar Preço
              </button>
            </div>
          </div>

          {/* Primary Action Button */}
          <button
            id="btn-detail-buy-now"
            onClick={() => handleActionPrecheck(() => onBuyNow(figurinha))}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white text-sm font-black uppercase tracking-wider shadow-lg hover:shadow-green-950/20 active:scale-95 transition-all text-center cursor-pointer block"
          >
            Comprar Agora
          </button>

          {/* Guest Advisory box */}
          {!currentUser && (
            <div className="p-3 bg-[#002776]/40 border border-blue-500/30 rounded-2xl text-xs text-blue-200 flex items-start gap-2.5">
              <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-blue-300">Faça login para negociar ou comprar</p>
                <p className="text-[11px] text-gray-300 mt-0.5">Use as credenciais rápidas de teste para usufruir de todas as ações de compras, simulações de chats e do painel admin de comissões.</p>
              </div>
            </div>
          )}

          {/* Detailed Description */}
          <div>
            <h4 className="text-[10px] uppercase font-extrabold tracking-widest text-[#FFDF00] mb-2">SOBRE ESTA FIGURINHA</h4>
            <p className="text-xs text-slate-800 leading-relaxed bg-white/75 backdrop-blur-sm p-4 rounded-2xl border border-white/20 shadow-sm">
              {figurinha.description}
            </p>
          </div>

          {/* Seller detailed identity block */}
          <div className="bg-white/75 backdrop-blur-md border border-white/25 rounded-3xl p-5 flex gap-4 items-center shadow-lg text-slate-800">
            <img 
              src={`https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120`}
              alt="Avatar Vendedor"
              className="w-12 h-12 rounded-xl object-cover border border-slate-200/80 shadow-inner"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm text-slate-900 block leading-none">{figurinha.sellerName}</span>
                {figurinha.sellerVerified && (
                  <span className="bg-blue-600 p-0.5 rounded-full text-white flex items-center justify-center w-4 h-4" title="Autenticação Verificada">
                    <Shield className="w-2.5 h-2.5 fill-white text-white" />
                  </span>
                )}
              </div>
              <span className="text-[10px] text-slate-500 block mt-1.5">Colecionador ativo desde Outubro 2025</span>
              
              <div className="flex items-center gap-6 mt-3 pt-2.5 border-t border-slate-100 text-[10px]">
                <span className="flex items-center gap-0.5 text-amber-600 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {figurinha.sellerRating.toFixed(1)}
                </span>
                <span className="text-slate-500">
                  📦 <b>{142}</b> Vendas Concluídas
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Guest Login Pop Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="w-full max-w-sm bg-white/80 backdrop-blur-md border border-white/25 text-slate-800 rounded-3xl p-6 text-center space-y-4 shadow-2xl relative">
            <h3 className="text-lg font-black text-[#002776] uppercase tracking-wider">Acesso Necessário</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Você precisa estar autenticado em uma conta para poder comprar, enviar propostas financeiras ou favoritar figurinhas.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                id="modal-btn-login"
                onClick={() => {
                  setShowLoginModal(false);
                  onNavigate('login');
                }}
                className="w-full py-3 bg-[#009C3B] hover:bg-green-650 text-white text-xs font-black uppercase rounded-xl cursor-pointer shadow-md transition-colors"
              >
                Logar ou Cadastrar
              </button>
              <button
                onClick={() => setShowLoginModal(false)}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-500 text-xs font-bold rounded-xl cursor-pointer transition-colors"
              >
                Continuar Navegando
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER RELATED LISTINGS */}
      <div className="mt-16 space-y-12">
        {/* Outras do vendedor */}
        {otherFromSeller.length > 0 && (
          <div>
            <h3 className="text-lg font-extrabold mb-4 flex items-center gap-1.5 py-2 border-b border-white/5">
              👤 Outros anúncios deste vendedor
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {otherFromSeller.map(oth => (
                <StickerCard
                  key={oth.id}
                  figurinha={oth}
                  onViewDetails={(id) => {onViewSticker(id); window.scrollTo({top: 0, behavior: 'smooth'});}}
                  isFavorited={favorites.includes(oth.id)}
                  onFavoriteToggle={onFavoriteToggle}
                  compact
                />
              ))}
            </div>
          </div>
        )}

        {/* Similares */}
        {similarStickers.length > 0 && (
          <div>
            <h3 className="text-lg font-extrabold mb-4 flex items-center gap-1.5 py-2 border-b border-white/5">
              ✨ Figurinhas que você pode se interessar
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {similarStickers.map(oth => (
                <StickerCard
                  key={oth.id}
                  figurinha={oth}
                  onViewDetails={(id) => {onViewSticker(id); window.scrollTo({top: 0, behavior: 'smooth'});}}
                  isFavorited={favorites.includes(oth.id)}
                  onFavoriteToggle={onFavoriteToggle}
                  compact
                />
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
