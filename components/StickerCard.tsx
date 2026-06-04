import { Star, Shield, Sparkles, Award, Heart } from 'lucide-react'
import type { Figurinha } from '../types'
import { formatCurrency, getFlagEmoji, getInitials } from '../utils/format'

interface StickerCardProps {
  figurinha: Figurinha
  onViewDetails: (id: number) => void
  onFavoriteToggle?: (id: number) => void
  isFavorited?: boolean
  compact?: boolean
}

const rarityConfig = {
  brilhante: {
    bg: 'from-amber-500/30 to-yellow-500/20',
    border: 'border-amber-400/40',
    badge: 'bg-amber-500/80 text-amber-950',
    label: '✨ Brilhante',
  },
  rara: {
    bg: 'from-blue-600/30 to-purple-600/20',
    border: 'border-blue-400/40',
    badge: 'bg-blue-500/80 text-white',
    label: '💎 Rara',
  },
  comum: {
    bg: 'from-white/10 to-white/5',
    border: 'border-white/15',
    badge: 'bg-white/20 text-white/80',
    label: 'Comum',
  },
}

export function StickerCard({
  figurinha,
  onViewDetails,
  onFavoriteToggle,
  isFavorited = false,
  compact = false,
}: StickerCardProps) {
  const rarity = rarityConfig[figurinha.rarity]

  return (
    <div
      className={`relative bg-gradient-to-b ${rarity.bg} border ${rarity.border} rounded-2xl overflow-hidden cursor-pointer group transition-all duration-200 hover:scale-[1.02] hover:shadow-xl hover:shadow-black/30 backdrop-blur-sm`}
      onClick={() => onViewDetails(figurinha.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onViewDetails(figurinha.id)
      }}
      tabIndex={0}
      role="button"
      aria-label={`Ver detalhes de ${figurinha.name}`}
    >
      {figurinha.rarity === 'brilhante' && (
        <div className="absolute inset-0 bg-gradient-to-br from-amber-400/10 via-transparent to-yellow-300/10 pointer-events-none" />
      )}

      {onFavoriteToggle && (
        <button
          className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-black/40 backdrop-blur-sm text-white/60 hover:text-red-400 transition-colors"
          onClick={(e) => {
            e.stopPropagation()
            onFavoriteToggle(figurinha.id)
          }}
          aria-label={isFavorited ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
        >
          <Heart size={14} fill={isFavorited ? '#ef4444' : 'none'} stroke={isFavorited ? '#ef4444' : 'currentColor'} />
        </button>
      )}

      <div className={`${compact ? 'p-3' : 'p-4'}`}>
        <div className="flex items-center justify-between mb-3">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${rarity.badge}`}>
            {rarity.label}
          </span>
          <span className="text-white/50 font-mono text-xs">#{figurinha.number}</span>
        </div>

        <div className={`${compact ? 'h-20' : 'h-28'} flex items-center justify-center mb-3`}>
          {figurinha.image_url ? (
            <img
              src={figurinha.image_url}
              alt={figurinha.name}
              className="h-full object-contain rounded-lg"
            />
          ) : (
            <div className="h-full aspect-square rounded-xl bg-white/10 flex items-center justify-center">
              <span className={`text-white font-black ${compact ? 'text-xl' : 'text-3xl'}`}>
                {getInitials(figurinha.name)}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-1 mb-3">
          <p className={`text-white font-bold truncate ${compact ? 'text-sm' : 'text-base'}`}>
            {figurinha.name}
          </p>
          <p className="text-white/60 text-xs flex items-center gap-1">
            <span>{getFlagEmoji(figurinha.selection)}</span>
            <span>{figurinha.selection}</span>
            <span className="text-white/30">•</span>
            <span>{figurinha.position}</span>
          </p>
        </div>

        <div className="flex items-center justify-between">
          <span className={`text-[#009C3B] font-black ${compact ? 'text-base' : 'text-lg'}`}>
            {formatCurrency(figurinha.price)}
          </span>
          {figurinha.rarity === 'brilhante' ? (
            <Sparkles size={14} className="text-amber-400" />
          ) : figurinha.rarity === 'rara' ? (
            <Award size={14} className="text-blue-400" />
          ) : null}
        </div>

        {!compact && (
          <div className="mt-2 pt-2 border-t border-white/10 flex items-center gap-1.5">
            {figurinha.seller_verified && (
              <Shield size={10} className="text-[#FFDF00]" />
            )}
            <span className="text-white/50 text-xs truncate flex-1">{figurinha.seller_name}</span>
            <div className="flex items-center gap-0.5">
              <Star size={10} className="text-amber-400 fill-amber-400" />
              <span className="text-white/50 text-xs">{figurinha.seller_rating.toFixed(1)}</span>
            </div>
          </div>
        )}

        {!compact && (
          <button
            className="mt-3 w-full py-2 rounded-xl bg-[#009C3B]/20 border border-[#009C3B]/30 text-[#009C3B] text-xs font-bold hover:bg-[#009C3B]/30 transition-colors"
            onClick={(e) => {
              e.stopPropagation()
              onViewDetails(figurinha.id)
            }}
          >
            Ver detalhes
          </button>
        )}
      </div>
    </div>
  )
}
