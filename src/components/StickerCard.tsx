import React from 'react';
import { Figurinha } from '../types';
import { Shield, Sparkles, Star, Award, MapPin } from 'lucide-react';

interface StickerCardProps {
  figurinha: Figurinha;
  onViewDetails: (id: string) => void;
  onFavoriteToggle?: (id: string, isFav: boolean) => void;
  isFavorited?: boolean;
  compact?: boolean;
}

export const StickerCard: React.FC<StickerCardProps> = ({
  figurinha,
  onViewDetails,
  onFavoriteToggle,
  isFavorited = false,
  compact = false
}) => {
  const getRarityStyles = (rarity: string) => {
    switch (rarity) {
      case 'brilhante':
        return {
          cardBg: 'bg-gradient-to-br from-amber-50/75 via-white/85 to-yellow-50/60 backdrop-blur-md',
          borderColor: 'border-yellow-400/40 shadow-[0_4px_20px_rgba(250,204,21,0.15)] hover:border-yellow-400',
          badgeBg: 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-900 font-black',
          badgeText: '★ BRILHANTE',
          separatorColor: 'border-yellow-400/40 group-hover:border-yellow-400 transition-colors duration-300'
        };
      case 'rara':
        return {
          cardBg: 'bg-gradient-to-br from-indigo-50/75 via-white/85 to-blue-50/70 backdrop-blur-md',
          borderColor: 'border-blue-300/40 shadow-[0_4px_20px_rgba(0,39,118,0.08)] hover:border-blue-400',
          badgeBg: 'bg-[#002776] text-white font-extrabold',
          badgeText: '⚡ RARA',
          separatorColor: 'border-blue-300/40 group-hover:border-blue-400 transition-colors duration-300'
        };
      default:
        return {
          cardBg: 'bg-white/75 backdrop-blur-md',
          borderColor: 'border-slate-200 hover:border-slate-400 shadow-sm',
          badgeBg: 'bg-slate-200 text-slate-700 text-xs font-black border border-slate-300/35',
          badgeText: 'COMUM',
          separatorColor: 'border-slate-200 group-hover:border-slate-300 transition-colors duration-300'
        };
    }
  };

  const rarity = getRarityStyles(figurinha.rarity);

  const getSelectionFlag = (sel: string) => {
    switch (sel.toLowerCase()) {
      case 'brasil':
        return { emoji: '🇧🇷', color: 'from-green-600 to-yellow-500' };
      case 'argentina':
        return { emoji: '🇦🇷', color: 'from-sky-400 to-white' };
      case 'frança':
      case 'franca':
        return { emoji: '🇫🇷', color: 'from-blue-600 to-red-600' };
      case 'portugal':
        return { emoji: '🇵🇹', color: 'from-red-600 to-green-600' };
      case 'croácia':
      case 'croacia':
        return { emoji: '🇭🇷', color: 'from-red-600 to-white' };
      default:
        return { emoji: '🏳️', color: 'from-gray-550 to-gray-300' };
    }
  };

  const countryInfo = getSelectionFlag(figurinha.selection);

  return (
    <div 
      id={`sticker-card-${figurinha.id}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onViewDetails(figurinha.id);
          const voiceNarrativa = `Selecionado figurinha ddo jogador ${figurinha.name}. Seleção ${figurinha.selection}. Preço R$ ${figurinha.price.toFixed(2)}`;
          window.dispatchEvent(new CustomEvent('a11y-announce', { detail: { text: voiceNarrativa } }));
        }
      }}
      onClick={() => {
        const voiceNarrativa = `Inspecionando figurinha ${figurinha.name}, número da Copa ${figurinha.number}.`;
        window.dispatchEvent(new CustomEvent('a11y-announce', { detail: { text: voiceNarrativa } }));
        onViewDetails(figurinha.id);
      }}
      className={`group relative rounded-2xl border ${rarity.borderColor} ${rarity.cardBg} transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl focus:ring-4 focus:ring-[#FFDF00] overflow-hidden flex flex-col p-0.5 cursor-pointer`}
      aria-label={`Figurinha de ${figurinha.name}, número ${figurinha.number} do ${figurinha.selection}. Preço: R$ ${figurinha.price.toFixed(2)}. Estado: ${figurinha.condition === 'nova' ? 'Perfeita' : 'Usada'}. Clique para ver detalhes.`}
    >
      {/* Dynamic Shiny Overlay for legendary cards */}
      {figurinha.rarity === 'brilhante' && (
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-[#FFDF00]/5 to-transparent pointer-events-none group-hover:animate-pulse" />
      )}

      {/* Header of the sticker card */}
      <div className="pt-2 px-3 pb-1 flex justify-between items-start z-10">
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] tracking-wider font-extrabold shadow-sm ${rarity.badgeBg}`}>
          {rarity.badgeText}
        </span>
        
        {onFavoriteToggle && (
          <button
            id={`fav-btn-${figurinha.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onFavoriteToggle(figurinha.id, !isFavorited);
            }}
            className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 transition-all cursor-pointer"
            aria-label={isFavorited ? "Remover figurinha do painel de favoritos" : "Adicionar figurinha ao painel de favoritos"}
          >
            <Star className={`w-3.5 h-3.5 ${isFavorited ? 'fill-yellow-400 text-yellow-400' : 'text-slate-400'}`} />
          </button>
        )}
      </div>

      {/* Sticker main graphic container */}
      <div className="relative mx-3 mt-1.5 bg-slate-50 rounded-xl overflow-hidden aspect-[4/5] min-h-[160px] border border-slate-200 flex flex-col justify-between pt-2.5 px-3 pb-3 text-slate-800">
        {/* Holographic sparkle background element */}
        {figurinha.rarity === 'brilhante' && (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,223,0,0.1),transparent_60%)] animate-pulse" />
        )}

        {/* Top bar with selection flag and player position */}
        <div className="flex justify-between items-center z-10">
          <div className="flex items-center gap-1 bg-white px-1.5 py-0.5 rounded-md border border-slate-200">
            <span className="text-xs leading-none" role="img" aria-label={figurinha.selection}>
              {countryInfo.emoji}
            </span>
            <span className="text-[8px] font-bold text-slate-700 tracking-wider uppercase">
              {figurinha.selection}
            </span>
          </div>
          <span className="text-[9px] font-mono font-bold text-[#002776] bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
            {figurinha.number}
          </span>
        </div>

        {/* Player Portrait mockup using high-quality sports graphic outline or initial */}
        <div className="flex-1 flex items-center justify-center relative my-1">
          <div className="relative">
            {/* Visual gradient light behind player silhouette */}
            <div className={`absolute -inset-2 rounded-full bg-gradient-to-r ${countryInfo.color} opacity-20 blur-md`} />
            <div className="w-12 h-12 rounded-full border border-slate-200 bg-white flex items-center justify-center overflow-hidden z-10 shadow-sm relative">
              <span className="text-lg font-black text-slate-700 select-none">{figurinha.name.charAt(0)}</span>
            </div>
            
            {/* Badge overlays */}
            {figurinha.sellerVerified && (
              <div className="absolute -right-1 -bottom-0.5 bg-blue-600 rounded-full p-0.5 text-white shadow-md z-20 border border-white" title="Vendedor Verificado">
                <Shield className="w-2 h-2 fill-current" />
              </div>
            )}
          </div>
        </div>

        {/* Player Name and position on sticker */}
        <div className="text-center z-10">
          <h4 className="text-[11px] font-extrabold text-slate-800 tracking-wide uppercase truncate leading-tight">
            {figurinha.name}
          </h4>
          <span className="text-[8px] text-slate-500 font-bold block mt-0.5 leading-none">
            {figurinha.position}
          </span>
        </div>
      </div>

      {/* Pricing and Action Details section */}
      <div className={`p-3.5 pt-2 mt-auto flex flex-col gap-2 z-10 text-slate-800 bg-white/75 backdrop-blur-md rounded-b-2xl border-t border-solid ${rarity.separatorColor}`}>
        <div className="flex items-baseline justify-between">
          <div className="text-left">
            <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">PREÇO</span>
            <span className="text-sm font-black text-[#009C3B]">
              R$ {figurinha.price.toFixed(2).replace('.', ',')}
            </span>
          </div>
          
          <div className="text-right">
            <span className="text-[9px] text-slate-400 block uppercase font-bold tracking-wider">ESTADO</span>
            <span className={`text-[9px] px-1.5 py-0.2 rounded font-extrabold uppercase ${
              figurinha.condition === 'nova' ? 'bg-green-50 text-[#009C3B] border border-green-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}>
              {figurinha.condition}
            </span>
          </div>
        </div>

        {!compact && (
          <div className="pt-1.5 border-t border-slate-100 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10px] text-slate-600">
              <span className="truncate max-w-[100px] text-slate-500 font-medium">
                👤 {figurinha.sellerName}
              </span>
              <span className="flex items-center text-amber-500 font-semibold gap-0.5 shrink-0">
                <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> {figurinha.sellerRating.toFixed(1)}
              </span>
            </div>
            
            <button
               id={`detai-btn-${figurinha.id}`}
               onClick={(e) => {
                 e.stopPropagation();
                 onViewDetails(figurinha.id);
               }}
               className="w-full py-2 bg-[#002776] hover:bg-blue-800 text-white font-extrabold text-xs rounded-xl transition-all duration-200 cursor-pointer text-center shadow-md shadow-blue-800/10"
            >
              Ver Detalhes
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
