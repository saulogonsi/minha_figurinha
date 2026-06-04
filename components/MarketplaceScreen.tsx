import { useState, useEffect, useCallback } from 'react'
import { Search, SlidersHorizontal, X, ChevronDown, RefreshCw, Trophy } from 'lucide-react'
import type { Figurinha, PaginatedResponse } from '../types'
import { StickerCard } from './StickerCard'
import { SkeletonCard } from './ui/SkeletonCard'
import { figurinhaService, type FigurinhaFilters } from '../services/figurinha.service'

interface MarketplaceScreenProps {
  onNavigate: (view: string) => void
  isAuthenticated: boolean
  favoritedIds?: number[]
  onFavoriteToggle?: (id: number) => void
}

const POSITIONS = ['Goleiro', 'Zagueiro', 'Lateral', 'Volante', 'Meia', 'Atacante']
const RARITIES = ['comum', 'rara', 'brilhante'] as const
const CONDITIONS = ['nova', 'usada'] as const
const SORT_OPTIONS = [
  { value: 'recent', label: 'Mais recentes' },
  { value: 'price_asc', label: 'Menor preço' },
  { value: 'price_desc', label: 'Maior preço' },
  { value: 'rating', label: 'Melhor avaliação' },
]

const BANNERS = [
  { title: '🏆 Copa do Mundo 2026', subtitle: 'Encontre sua figurinha favorita', bg: 'from-[#009C3B]/70 to-[#002776]/70' },
  { title: '⭐ Figurinhas Brilhantes em Oferta', subtitle: 'Raridades com preços especiais hoje', bg: 'from-amber-600/60 to-orange-700/60' },
  { title: '🇧🇷 Seleção Brasileira Completa', subtitle: 'Todos os jogadores disponíveis', bg: 'from-[#002776]/70 to-purple-800/60' },
]

export function MarketplaceScreen({
  onNavigate,
  isAuthenticated,
  favoritedIds = [],
  onFavoriteToggle,
}: MarketplaceScreenProps) {
  const [result, setResult] = useState<PaginatedResponse<Figurinha> | null>(null)
  const [loading, setLoading] = useState(true)
  const [bannerIdx, setBannerIdx] = useState(0)
  const [showFilters, setShowFilters] = useState(false)

  const [filters, setFilters] = useState<FigurinhaFilters>({
    search: '',
    selection: '',
    position: '',
    rarity: '',
    condition: '',
    min_price: 0,
    max_price: 200,
    in_stock: false,
    sort: 'recent',
    page: 1,
    per_page: 12,
  })

  const loadFigurhinhas = useCallback(async () => {
    setLoading(true)
    try {
      const data = await figurinhaService.list(filters)
      setResult(data)
    } catch {
      setResult({ data: [], current_page: 1, last_page: 1, per_page: 12, total: 0 })
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    const debounce = setTimeout(loadFigurhinhas, 300)
    return () => clearTimeout(debounce)
  }, [loadFigurhinhas])

  useEffect(() => {
    const t = setInterval(() => setBannerIdx((i) => (i + 1) % BANNERS.length), 5000)
    return () => clearInterval(t)
  }, [])

  const clearFilters = () => {
    setFilters({
      search: '',
      selection: '',
      position: '',
      rarity: '',
      condition: '',
      min_price: 0,
      max_price: 200,
      in_stock: false,
      sort: 'recent',
      page: 1,
      per_page: 12,
    })
  }

  const hasActiveFilters =
    filters.search ||
    filters.selection ||
    filters.position ||
    filters.rarity ||
    filters.condition ||
    filters.in_stock ||
    (filters.min_price ?? 0) > 0 ||
    (filters.max_price ?? 200) < 200

  const banner = BANNERS[bannerIdx]

  return (
    <div className="min-h-screen pt-16" style={{ background: 'linear-gradient(180deg, #001a4a 0%, #000d1f 100%)' }}>
      <div
        className={`relative overflow-hidden bg-gradient-to-r ${banner.bg} backdrop-blur-sm`}
        style={{ minHeight: 120 }}
      >
        <div className="max-w-7xl mx-auto px-4 py-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-white">{banner.title}</h1>
            <p className="text-white/60 text-sm mt-1">{banner.subtitle}</p>
          </div>
          <div className="flex gap-2">
            {BANNERS.map((_, i) => (
              <button
                key={i}
                onClick={() => setBannerIdx(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === bannerIdx ? 'bg-white w-6' : 'bg-white/30'}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-3 mb-4">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder="Buscar por jogador, seleção, número..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              className="w-full bg-white/5 border border-white/15 rounded-xl pl-9 pr-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#009C3B]"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-bold transition-colors ${
              showFilters
                ? 'bg-[#009C3B]/20 border-[#009C3B]/40 text-[#009C3B]'
                : 'bg-white/5 border-white/15 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            <SlidersHorizontal size={16} />
            <span className="hidden sm:inline">Filtros</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-[#009C3B]" />
            )}
          </button>
          <div className="relative">
            <select
              value={filters.sort}
              onChange={(e) => setFilters({ ...filters, sort: e.target.value as FigurinhaFilters['sort'], page: 1 })}
              className="appearance-none bg-white/5 border border-white/15 rounded-xl px-4 py-3 pr-8 text-white/60 text-sm focus:outline-none focus:border-[#009C3B] cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-[#001a4a]">
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
          </div>
        </div>

        {showFilters && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2">Seleção</label>
              <input
                type="text"
                placeholder="Ex: Brasil, Argentina..."
                value={filters.selection}
                onChange={(e) => setFilters({ ...filters, selection: e.target.value, page: 1 })}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#009C3B]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2">Posição</label>
              <div className="flex flex-wrap gap-1">
                {POSITIONS.map((pos) => (
                  <button
                    key={pos}
                    onClick={() => setFilters({ ...filters, position: filters.position === pos ? '' : pos, page: 1 })}
                    className={`px-2 py-1 rounded-lg text-xs font-bold transition-colors ${
                      filters.position === pos
                        ? 'bg-[#009C3B] text-white'
                        : 'bg-white/10 text-white/50 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2">Raridade</label>
              <div className="flex gap-1">
                {RARITIES.map((r) => (
                  <button
                    key={r}
                    onClick={() => setFilters({ ...filters, rarity: filters.rarity === r ? '' : r, page: 1 })}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold capitalize transition-colors ${
                      filters.rarity === r
                        ? r === 'brilhante'
                          ? 'bg-amber-500 text-amber-950'
                          : r === 'rara'
                          ? 'bg-blue-500 text-white'
                          : 'bg-white/40 text-slate-900'
                        : 'bg-white/5 text-white/50 hover:bg-white/10'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-white/40 mb-2">
                Preço: R$ {filters.min_price} – R$ {filters.max_price}
              </label>
              <input
                type="range"
                min={0}
                max={200}
                value={filters.max_price}
                onChange={(e) => setFilters({ ...filters, max_price: Number(e.target.value), page: 1 })}
                className="w-full accent-[#009C3B]"
              />
              <div className="flex gap-2 mt-2">
                {CONDITIONS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setFilters({ ...filters, condition: filters.condition === c ? '' : c, page: 1 })}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                      filters.condition === c
                        ? 'bg-[#009C3B] text-white'
                        : 'bg-white/5 text-white/50 hover:bg-white/10'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 mt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.in_stock}
                  onChange={(e) => setFilters({ ...filters, in_stock: e.target.checked, page: 1 })}
                  className="accent-[#009C3B]"
                />
                <span className="text-xs text-white/50">Apenas em estoque</span>
              </label>
            </div>

            {hasActiveFilters && (
              <div className="sm:col-span-2 md:col-span-4 flex justify-end">
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500/20 transition-colors"
                >
                  <X size={14} />
                  Limpar filtros
                </button>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between mb-4">
          <p className="text-white/50 text-sm">
            {loading ? 'Buscando...' : `${result?.total ?? 0} figurinha${(result?.total ?? 0) !== 1 ? 's' : ''} encontrada${(result?.total ?? 0) !== 1 ? 's' : ''}`}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : result && result.data.length > 0 ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {result.data.map((f) => (
                <StickerCard
                  key={f.id}
                  figurinha={f}
                  onViewDetails={(id) => onNavigate(`detail-${id}`)}
                  onFavoriteToggle={isAuthenticated ? onFavoriteToggle : undefined}
                  isFavorited={favoritedIds.includes(f.id)}
                />
              ))}
            </div>

            {result.last_page > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <button
                  disabled={result.current_page <= 1}
                  onClick={() => setFilters({ ...filters, page: (filters.page ?? 1) - 1 })}
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/15 text-white/50 text-sm disabled:opacity-30 hover:bg-white/10 hover:text-white transition-colors"
                >
                  Anterior
                </button>
                <span className="px-4 py-2 text-white/50 text-sm">
                  {result.current_page} / {result.last_page}
                </span>
                <button
                  disabled={result.current_page >= result.last_page}
                  onClick={() => setFilters({ ...filters, page: (filters.page ?? 1) + 1 })}
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/15 text-white/50 text-sm disabled:opacity-30 hover:bg-white/10 hover:text-white transition-colors"
                >
                  Próxima
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4">
              <Trophy size={36} className="text-white/20" />
            </div>
            <h3 className="text-white font-bold text-xl mb-2">Nenhuma figurinha encontrada</h3>
            <p className="text-white/40 text-sm mb-6 max-w-sm">
              Tente ampliar sua busca removendo alguns filtros ou pesquisando por outros termos.
            </p>
            <button
              onClick={clearFilters}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#009C3B]/20 border border-[#009C3B]/30 text-[#009C3B] font-bold text-sm hover:bg-[#009C3B]/30 transition-colors"
            >
              <RefreshCw size={16} />
              Limpar filtros
            </button>
          </div>
        )}
      </div>

      {!isAuthenticated && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 p-3 bg-gradient-to-t from-black to-transparent pointer-events-none">
          <button
            onClick={() => onNavigate('login')}
            className="w-full py-3 rounded-2xl text-white font-black text-base shadow-2xl pointer-events-auto"
            style={{ background: 'linear-gradient(135deg, #009C3B, #002776)' }}
          >
            Cadastre-se para comprar →
          </button>
        </div>
      )}
    </div>
  )
}
