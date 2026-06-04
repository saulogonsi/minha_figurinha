import { useState, useEffect } from 'react'
import { Star, Shield, Heart, ArrowLeft, ShoppingCart, MessageSquare, Package, AlertCircle } from 'lucide-react'
import type { Figurinha } from '../types'
import { StickerCard } from './StickerCard'
import { Modal } from './ui/Modal'
import { figurinhaService } from '../services/figurinha.service'
import { formatCurrency, getFlagEmoji, getInitials, getRarityLabel, getConditionLabel } from '../utils/format'

interface DetailScreenProps {
  figurinhaId: number
  onNavigate: (view: string) => void
  isAuthenticated: boolean
  onFavoriteToggle?: (id: number) => void
  isFavorited?: boolean
  onCheckout?: (figurinhaId: number) => void
}

export function DetailScreen({
  figurinhaId,
  onNavigate,
  isAuthenticated,
  onFavoriteToggle,
  isFavorited = false,
  onCheckout,
}: DetailScreenProps) {
  const [figurinha, setFigurinha] = useState<Figurinha | null>(null)
  const [sellerListings, setSellerListings] = useState<Figurinha[]>([])
  const [similar, setSimilar] = useState<Figurinha[]>([])
  const [loading, setLoading] = useState(true)
  const [zoomed, setZoomed] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [loginAction, setLoginAction] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [fig, sim] = await Promise.all([
          figurinhaService.get(figurinhaId),
          figurinhaService.similar(figurinhaId),
        ])
        setFigurinha(fig)
        setSimilar(sim)
        const seller = await figurinhaService.bySeller(fig.seller_id)
        setSellerListings(seller.filter((s) => s.id !== figurinhaId).slice(0, 6))
      } catch {
        onNavigate('marketplace')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [figurinhaId, onNavigate])

  const requireAuth = (action: string) => {
    if (!isAuthenticated) {
      setLoginAction(action)
      setShowLoginModal(true)
      return false
    }
    return true
  }

  if (loading || !figurinha) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center" style={{ background: '#001a4a' }}>
        <div className="w-8 h-8 border-2 border-[#009C3B] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const rarityColors = {
    brilhante: { bg: 'from-amber-500/30 to-yellow-500/20', badge: 'bg-amber-500/80 text-amber-950' },
    rara: { bg: 'from-blue-600/30 to-purple-600/20', badge: 'bg-blue-500/80 text-white' },
    comum: { bg: 'from-white/10 to-white/5', badge: 'bg-white/20 text-white/80' },
  }
  const rc = rarityColors[figurinha.rarity]

  return (
    <div className="min-h-screen pt-16" style={{ background: 'linear-gradient(180deg, #001a4a 0%, #000d1f 100%)' }}>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <nav className="flex items-center gap-2 text-white/40 text-sm mb-6">
          <button onClick={() => onNavigate('marketplace')} className="hover:text-white transition-colors flex items-center gap-1">
            <ArrowLeft size={14} />
            Marketplace
          </button>
          <span>/</span>
          <span className="text-white/70">{figurinha.selection}</span>
          <span>/</span>
          <span className="text-white font-medium">{figurinha.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <div
              className={`relative max-w-xs mx-auto aspect-[4/5] rounded-3xl bg-gradient-to-b ${rc.bg} border border-white/10 shadow-2xl overflow-hidden cursor-zoom-in transition-transform duration-500 ${zoomed ? 'scale-110' : 'hover:scale-105'}`}
              onClick={() => setZoomed(!zoomed)}
            >
              {figurinha.rarity === 'brilhante' && (
                <div className="absolute inset-0 bg-gradient-to-br from-amber-400/20 via-transparent to-yellow-300/20 pointer-events-none animate-pulse" />
              )}

              <div className="absolute top-4 left-4">
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${rc.badge}`}>
                  {getRarityLabel(figurinha.rarity)}
                </span>
              </div>
              <div className="absolute top-4 right-4 bg-black/40 rounded-full px-2 py-1">
                <span className="text-white/70 font-mono text-xs">#{figurinha.number}</span>
              </div>

              <div className="h-full flex flex-col items-center justify-center p-6">
                {figurinha.image_url ? (
                  <img src={figurinha.image_url} alt={figurinha.name} className="h-48 object-contain" />
                ) : (
                  <div className="w-36 h-36 rounded-full bg-white/10 flex items-center justify-center">
                    <span className="text-white font-black text-5xl">{getInitials(figurinha.name)}</span>
                  </div>
                )}
                <h2 className="text-white font-black text-2xl mt-4 text-center">{figurinha.name}</h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className="bg-white/20 px-3 py-1 rounded-full text-white/80 text-sm">{figurinha.position}</span>
                </div>
                <div className="flex items-center gap-2 mt-3 text-white/60 text-sm">
                  <span>{getFlagEmoji(figurinha.selection)}</span>
                  <span>{figurinha.selection}</span>
                  <span className="text-white/30">•</span>
                  <span className="capitalize">{getConditionLabel(figurinha.condition)}</span>
                </div>
              </div>
            </div>
            <p className="text-center text-white/30 text-xs mt-2">Clique para ampliar</p>
          </div>

          <div className="space-y-4">
            {!isAuthenticated && (
              <div className="flex items-center gap-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
                <AlertCircle size={18} className="text-amber-400 flex-shrink-0" />
                <p className="text-amber-300 text-sm">
                  <button onClick={() => onNavigate('login')} className="font-bold hover:underline">Faça login</button>{' '}
                  para comprar ou negociar esta figurinha.
                </p>
              </div>
            )}

            <div>
              <h1 className="text-3xl font-black text-white">{figurinha.name}</h1>
              <div className="flex items-center gap-2 mt-1 text-white/50 text-sm">
                <span>{getFlagEmoji(figurinha.selection)} {figurinha.selection}</span>
                <span>•</span>
                <span>{figurinha.position}</span>
                <span>•</span>
                <span className="capitalize">{getConditionLabel(figurinha.condition)}</span>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
              <p className="text-white/40 text-xs uppercase tracking-widest mb-1">Valor do anúncio</p>
              <p className="text-5xl font-black text-[#009C3B]">{formatCurrency(figurinha.price)}</p>
              <div className="flex items-center gap-2 mt-2">
                <Package size={14} className="text-white/40" />
                <p className="text-white/50 text-sm">
                  {figurinha.quantity > 0
                    ? `${figurinha.quantity} unidade${figurinha.quantity > 1 ? 's' : ''} disponível${figurinha.quantity > 1 ? 'is' : ''}`
                    : 'Esgotado'}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  if (requireAuth('favoritar')) onFavoriteToggle?.(figurinha.id)
                }}
                className={`p-3 rounded-xl border transition-colors ${
                  isFavorited
                    ? 'bg-red-500/20 border-red-500/30 text-red-400'
                    : 'bg-white/5 border-white/15 text-white/50 hover:text-red-400 hover:border-red-500/30'
                }`}
              >
                <Heart size={20} fill={isFavorited ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={() => {
                  if (requireAuth('negociar')) onNavigate(`negociacao-${figurinha.id}`)
                }}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-[#FFDF00]/30 bg-[#FFDF00]/10 text-[#FFDF00] font-bold hover:bg-[#FFDF00]/20 transition-colors"
              >
                <MessageSquare size={18} />
                Negociar preço
              </button>
            </div>

            <button
              onClick={() => {
                if (requireAuth('comprar')) onCheckout?.(figurinha.id)
              }}
              disabled={figurinha.quantity === 0}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-white font-black text-lg shadow-2xl transition-all hover:scale-[1.02] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}
            >
              <ShoppingCart size={20} />
              {figurinha.quantity === 0 ? 'Esgotado' : 'Comprar agora'}
            </button>

            {figurinha.description && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                <p className="text-[#FFDF00] text-[10px] font-bold uppercase tracking-widest mb-2">Descrição</p>
                <p className="text-white/60 text-sm leading-relaxed">{figurinha.description}</p>
              </div>
            )}

            <div
              className="bg-white/5 border border-white/10 rounded-2xl p-4 cursor-pointer hover:bg-white/10 transition-colors"
              onClick={() => onNavigate(`seller-${figurinha.seller_id}`)}
            >
              <p className="text-white/40 text-[10px] uppercase tracking-widest mb-3">Vendedor</p>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#009C3B] to-[#002776] flex items-center justify-center text-white font-black">
                  {getInitials(figurinha.seller_name)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-white font-bold">{figurinha.seller_name}</span>
                    {figurinha.seller_verified && (
                      <Shield size={14} className="text-[#FFDF00]" />
                    )}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star size={12} className="text-amber-400 fill-amber-400" />
                    <span className="text-white/50 text-xs">{figurinha.seller_rating.toFixed(1)}</span>
                    <span className="text-white/30 text-xs">• {figurinha.seller_sales_count} vendas</span>
                  </div>
                </div>
                <span className="text-white/30 text-xs">Ver perfil →</span>
              </div>
            </div>
          </div>
        </div>

        {sellerListings.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-black text-white mb-4">Mais figurinhas de {figurinha.seller_name}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {sellerListings.map((f) => (
                <StickerCard
                  key={f.id}
                  figurinha={f}
                  onViewDetails={(id) => onNavigate(`detail-${id}`)}
                  compact
                />
              ))}
            </div>
          </div>
        )}

        {similar.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-black text-white mb-4">Figurinhas similares</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {similar.map((f) => (
                <StickerCard
                  key={f.id}
                  figurinha={f}
                  onViewDetails={(id) => onNavigate(`detail-${id}`)}
                  compact
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} size="sm">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-[#009C3B]/20 flex items-center justify-center mx-auto mb-4">
            <Shield size={28} className="text-[#009C3B]" />
          </div>
          <h3 className="text-white font-black text-xl mb-2">Login necessário</h3>
          <p className="text-white/50 text-sm mb-6">
            Faça login ou crie uma conta gratuita para {loginAction} esta figurinha.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowLoginModal(false)}
              className="flex-1 py-3 rounded-xl bg-white/10 text-white/70 font-bold text-sm hover:bg-white/15 transition-colors"
            >
              Agora não
            </button>
            <button
              onClick={() => { setShowLoginModal(false); onNavigate('login') }}
              className="flex-1 py-3 rounded-xl text-white font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}
            >
              Entrar / Cadastrar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
