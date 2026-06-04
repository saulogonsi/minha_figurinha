import { useState, useEffect } from 'react'
import { ArrowLeft, Star, Shield, Package } from 'lucide-react'
import type { Figurinha } from '../types'
import { StickerCard } from '../components/StickerCard'
import { SkeletonCard } from '../components/ui/SkeletonCard'
import { figurinhaService } from '../services/figurinha.service'
import { getInitials } from '../utils/format'

interface SellerProfileScreenProps {
  sellerId: number
  onNavigate: (view: string) => void
}

export function SellerProfileScreen({ sellerId, onNavigate }: SellerProfileScreenProps) {
  const [listings, setListings] = useState<Figurinha[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    figurinhaService.bySeller(sellerId)
      .then(setListings)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [sellerId])

  const seller = listings[0] ?? null

  return (
    <div className="min-h-screen pt-16" style={{ background: 'linear-gradient(180deg, #001a4a 0%, #000d1f 100%)' }}>
      <div className="max-w-6xl mx-auto px-4 py-6">
        <button
          onClick={() => onNavigate('marketplace')}
          className="flex items-center gap-2 text-white/50 hover:text-white text-sm mb-6 transition-colors"
        >
          <ArrowLeft size={16} />
          Voltar ao marketplace
        </button>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <>
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#009C3B] to-[#002776] flex items-center justify-center text-white font-black text-3xl flex-shrink-0">
                {seller ? getInitials(seller.seller_name) : '?'}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-white font-black text-2xl">
                    {seller?.seller_name ?? 'Vendedor'}
                  </h1>
                  {seller?.seller_verified && (
                    <Shield size={18} className="text-[#FFDF00]" />
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Star size={14} className="text-amber-400 fill-amber-400" />
                    <span className="text-white font-bold">{seller?.seller_rating?.toFixed(1) ?? '5.0'}</span>
                    <span className="text-white/40">avaliação</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Package size={14} className="text-white/40" />
                    <span className="text-white font-bold">{seller?.seller_sales_count ?? 0}</span>
                    <span className="text-white/40">vendas</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[#009C3B] font-bold">{listings.length}</span>
                    <span className="text-white/40">anúncios ativos</span>
                  </div>
                </div>
              </div>
            </div>

            {listings.length === 0 ? (
              <div className="text-center py-20">
                <Package size={48} className="text-white/20 mx-auto mb-3" />
                <p className="text-white/40 text-lg">Este vendedor não tem anúncios ativos no momento.</p>
              </div>
            ) : (
              <>
                <h2 className="text-white font-black text-xl mb-4">
                  Figurinhas disponíveis ({listings.length})
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {listings.map(f => (
                    <StickerCard
                      key={f.id}
                      figurinha={f}
                      onViewDetails={id => onNavigate(`detail-${id}`)}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
