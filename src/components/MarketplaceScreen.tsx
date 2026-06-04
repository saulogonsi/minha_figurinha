import React, { useState, useMemo, useEffect } from 'react';
import { Figurinha, RarityType, ConditionType } from '../types';
import { StickerCard } from './StickerCard';
import { Search, Filter, RefreshCw, X, ChevronRight, Award, Trophy, ArrowUpDown } from 'lucide-react';

interface MarketplaceScreenProps {
  figurinhas: Figurinha[];
  onViewSticker: (id: string) => void;
  favorites: string[];
  onFavoriteToggle: (id: string, isFav: boolean) => void;
  initialSearchQuery?: string;
  initialCountryQuery?: string;
}

export const MarketplaceScreen: React.FC<MarketplaceScreenProps> = ({
  figurinhas,
  onViewSticker,
  favorites,
  onFavoriteToggle,
  initialSearchQuery = '',
  initialCountryQuery = ''
}) => {
  // Filter States
  const [search, setSearch] = useState(initialSearchQuery);
  const [selectedCountry, setSelectedCountry] = useState(initialCountryQuery);
  const [selectedPosition, setSelectedPosition] = useState('');
  const [selectedRarity, setSelectedRarity] = useState<string>('');
  const [selectedCondition, setSelectedCondition] = useState<string>('');
  const [priceRange, setPriceRange] = useState<number>(75);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'priceAsc' | 'priceDesc' | 'rating'>('recent');

  // Handle quick position keys 1 to 4 and '/' to search (Improvement #12 & #9)
  useEffect(() => {
    const handleKeys = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

      if (e.key === '1') {
        setSelectedPosition('Atacante');
        window.dispatchEvent(new CustomEvent('a11y-announce', { detail: { text: "Filtro de Posição: Atacante" } }));
      } else if (e.key === '2') {
        setSelectedPosition('Meio-campo');
        window.dispatchEvent(new CustomEvent('a11y-announce', { detail: { text: "Filtro de Posição: Meio-campo" } }));
      } else if (e.key === '3') {
        setSelectedPosition('Defensor');
        window.dispatchEvent(new CustomEvent('a11y-announce', { detail: { text: "Filtro de Posição: Defensor" } }));
      } else if (e.key === '4') {
        setSelectedPosition('Goleiro');
        window.dispatchEvent(new CustomEvent('a11y-announce', { detail: { text: "Filtro de Posição: Goleiro" } }));
      } else if (e.key === '/') {
        e.preventDefault();
        const inp = document.getElementById('search-input-field');
        if (inp) {
          inp.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, []);

  // Promotional Banner slider
  const promoBanners = [
    { title: '🇧🇷 PROMO SELEÇÃO BRASILEIRA', desc: 'Compre 3 figurinhas comuns do Brasil e ganhe 15% de desconto no frete!', color: 'from-green-600 to-yellow-500' },
    { title: '✨ BRILHANTES DA COPA', desc: 'Garanta figurinhas brilhantes raras com frete grátis via carta registrada.', color: 'from-[#002776] to-[#009C3B]' }
  ];
  const [promoIndex, setPromoIndex] = useState(0);

  // Derive available countries and positions dynamically
  const countries = useMemo(() => {
    return Array.from(new Set(figurinhas.map(f => f.selection))).sort();
  }, [figurinhas]);

  const positions = useMemo(() => {
    return Array.from(new Set(figurinhas.map(f => f.position))).sort();
  }, [figurinhas]);

  // Combined Searching, Filtering and Sorting logic
  const filteredFigurinhas = useMemo(() => {
    let result = [...figurinhas];

    // Search query match (name, number)
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(f => 
        f.name.toLowerCase().includes(q) || 
        f.number.toLowerCase().includes(q) || 
        f.selection.toLowerCase().includes(q)
      );
    }

    // Country selection
    if (selectedCountry) {
      result = result.filter(f => f.selection === selectedCountry);
    }

    // Position selection
    if (selectedPosition) {
      result = result.filter(f => f.position === selectedPosition);
    }

    // Rarity selection
    if (selectedRarity) {
      result = result.filter(f => f.rarity === selectedRarity);
    }

    // Condition selection
    if (selectedCondition) {
      result = result.filter(f => f.condition === selectedCondition);
    }

    // Max Price slide matcher
    result = result.filter(f => f.price <= priceRange);

    // Availability matcher
    if (onlyAvailable) {
      result = result.filter(f => f.quantity > 0);
    }

    // Apply Sorting logic
    if (sortBy === 'priceAsc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'priceDesc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.sellerRating - a.sellerRating);
    } else {
      // 'recent' logic: default mock sorted id desc sort
      result.sort((a, b) => b.id.localeCompare(a.id));
    }

    return result;
  }, [figurinhas, search, selectedCountry, selectedPosition, selectedRarity, selectedCondition, priceRange, onlyAvailable, sortBy]);

  // Synchronise filtered figurinhas total to the auditory announcer (Improvement #14 & #18)
  useEffect(() => {
    const text = `Filtros de mercado atualizados. Encontramos ${filteredFigurinhas.length} figurinhas no álbum de trocas da Copa.`;
    window.dispatchEvent(new CustomEvent('a11y-announce', { detail: { text } }));
  }, [filteredFigurinhas.length]);

  const clearFilters = () => {
    setSearch('');
    setSelectedCountry('');
    setSelectedPosition('');
    setSelectedRarity('');
    setSelectedCondition('');
    setPriceRange(75);
    setOnlyAvailable(false);
  };

  return (
    <div className="flex-1 py-8 px-4 max-w-7xl mx-auto w-full text-white">
      
      {/* Dynamic Promotion Banner Slider header */}
      <div className={`mb-8 p-6 rounded-3xl bg-gradient-to-r ${promoBanners[promoIndex].color} relative overflow-hidden shadow-2xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-500`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.1),transparent_50%)] pointer-events-none" />
        <div className="z-10">
          <span className="text-[10px] font-black tracking-widest bg-black/40 px-3 py-1 rounded-full text-yellow-300">
            DESTAQUE DO DIA
          </span>
          <h3 className="text-xl font-black mt-2 italic text-white leading-none">
            {promoBanners[promoIndex].title}
          </h3>
          <p className="text-xs text-white/90 mt-1 max-w-lg">
            {promoBanners[promoIndex].desc}
          </p>
        </div>
        <button
          onClick={() => setPromoIndex((promoIndex + 1) % promoBanners.length)}
          className="z-10 px-4 py-2 bg-black/30 hover:bg-black/50 border border-white/10 text-xs font-bold rounded-xl transition-all cursor-pointer self-start sm:self-center"
        >
          Próxima Oferta
        </button>
      </div>

      {/* Main Grid Layout for filters and cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* SIDE BAR FILTERS */}
        <aside className="bg-white/75 backdrop-blur-md border border-white/20 hover:bg-white/80 transition-all rounded-3xl p-6 h-fit space-y-6 shadow-xl text-slate-800">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-black uppercase text-[#002776] tracking-wider flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-[#002776]" /> Filtros de Busca
            </h3>
            <button
              onClick={clearFilters}
              className="text-[10px] text-slate-400 hover:text-slate-600 transition-colors cursor-pointer flex items-center gap-1 font-bold"
            >
              <RefreshCw className="w-3 h-3" /> Limpar
            </button>
          </div>

          {/* Keyword search filter */}
          <div>
            <label htmlFor="search-input-field" className="block text-[10px] uppercase font-bold tracking-widest text-[#002776] mb-1">
              Nome ou Número do Jogador
            </label>
            <span className="text-[9px] text-slate-400 block mb-1.5 font-medium leading-none">Pressione "/" para focar este campo rapidamente</span>
            <div className="relative">
              <input
                id="search-input-field"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ex: Neymar, BRA-10..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#002776] focus:bg-white focus:ring-2 focus:ring-[#002776]/10"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3.5" />
            </div>

            {/* Quick click popular tags / chips (UX Improvement #19) */}
            <div className="mt-2 flex flex-wrap gap-1">
              <span className="text-[8px] text-slate-400 font-bold mr-1 self-center">Sugestões:</span>
              {[
                { label: '🇧🇷 Brasil', type: 'country', val: 'Brasil' },
                { label: '🇦🇷 Argentina', type: 'country', val: 'Argentina' },
                { label: '✨ Brilhantes', type: 'rarity', val: 'brilhante' },
                { label: '🏆 Neymar', type: 'search', val: 'Neymar' },
                { label: '👑 Messi', type: 'search', val: 'Messi' }
              ].map((tag, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (tag.type === 'country') {
                      setSelectedCountry(tag.val);
                    } else if (tag.type === 'rarity') {
                      setSelectedRarity(tag.val);
                    } else if (tag.type === 'search') {
                      setSearch(tag.val);
                    }
                    window.dispatchEvent(new CustomEvent('a11y-announce', { detail: { text: `Filtro rápido ativado: ${tag.val}` } }));
                  }}
                  className="px-1.5 py-0.5 text-[8px] font-black uppercase rounded bg-slate-100 hover:bg-[#002776] hover:text-white border border-slate-200 text-slate-700 transition-colors cursor-pointer"
                  title={`Buscar por ${tag.val}`}
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>

          {/* Country list drop-down */}
          <div>
            <label className="block text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1.5">
              Seleção / País
            </label>
            <select
              id="country-filter-select"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#002776] focus:bg-white cursor-pointer"
            >
              <option value="">Todas as Seleções</option>
              {countries.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Position Selection */}
          <div>
            <label className="block text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1.5">
              Posição do Jogador
            </label>
            <select
              id="position-filter-select"
              value={selectedPosition}
              onChange={(e) => setSelectedPosition(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#002776] focus:bg-white cursor-pointer"
            >
              <option value="">Todas as Posições</option>
              {positions.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {/* Rarity filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1.5">
              Raridade da Figurinha
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['comum', 'rara', 'brilhante'].map((rar) => (
                <button
                  key={rar}
                  onClick={() => setSelectedRarity(selectedRarity === rar ? '' : rar)}
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-bold uppercase border transition-all cursor-pointer truncate ${
                    selectedRarity === rar
                      ? 'bg-[#002776] text-white border-[#002776]'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  {rar}
                </button>
              ))}
            </div>
          </div>

          {/* Physical Condition filter */}
          <div>
            <label className="block text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1.5">
              Conservação
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['nova', 'usada'].map((cond) => (
                <button
                  key={cond}
                  onClick={() => setSelectedCondition(selectedCondition === cond ? '' : cond)}
                  className={`py-1.5 px-2 rounded-lg text-[10px] font-bold uppercase border transition-all cursor-pointer ${
                    selectedCondition === cond
                      ? 'bg-[#009C3B] text-white border-[#009C3B]'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  {cond}
                </button>
              ))}
            </div>
          </div>

          {/* Prices Slider filter (Improvement #11 & #16) */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="price-range-num-input" className="block text-[10px] uppercase font-bold tracking-widest text-[#002776]">
                Preço Máximo (R$)
              </label>
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-[10px] text-slate-400 font-bold">R$</span>
                <input
                  id="price-range-num-input"
                  type="number"
                  min="2"
                  max="150"
                  value={priceRange}
                  onChange={(e) => setPriceRange(Math.max(2, Math.min(150, Number(e.target.value) || 2)))}
                  className="w-16 px-1.5 py-1 text-center text-xs text-green-700 font-extrabold font-mono bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#002776] focus:bg-white"
                  aria-label="Digitar preço limite máximo em Reias"
                />
              </div>
            </div>
            <input
              id="price-range-slider"
              type="range"
              min="2"
              max="75"
              step="1"
              value={priceRange > 75 ? 75 : priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full accent-[#009C3B] cursor-pointer"
            />
            <div className="flex justify-between text-[8px] text-slate-400 font-mono mt-1">
              <span>R$ 2,00</span>
              <span>R$ 75,00+</span>
            </div>
          </div>

          {/* Availability checkbox Toggle */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100 font-extrabold text-slate-700">
            <input
              id="available-toggle-chk"
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="accent-[#009C3B] rounded border-slate-300 w-4 h-4 cursor-pointer"
            />
            <label htmlFor="available-toggle-chk" className="text-[10px] uppercase font-bold text-slate-600 cursor-pointer">
              Somente Disponíveis
            </label>
          </div>
        </aside>

        {/* CONTAINER AND GRID CATALOG OR EMPTY STATES (Improvement #17 Skip-To-Content anchor) */}
        <main id="main-content-anchor" className="lg:col-span-3 space-y-6">
          
          {/* Header of results & sorting dropdown info */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/75 backdrop-blur-md p-4 rounded-2xl border border-white/20 shadow-md text-slate-800">
            <p className="text-xs text-slate-600 font-bold">
              Mostrando <span className="text-slate-900 font-extrabold">{filteredFigurinhas.length}</span> figurinhas correspondentes na Copa
            </p>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider flex items-center gap-1">
                <ArrowUpDown className="w-3.5 h-3.5" /> Ordenar por:
              </span>
              <select
                id="sorting-dropdown-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-[#002776] cursor-pointer"
              >
                <option value="recent">Mais Recentes</option>
                <option value="priceAsc">Menor Preço primeiro</option>
                <option value="priceDesc">Maior Preço primeiro</option>
                <option value="rating">Melhor Avaliação Vendedor</option>
              </select>
            </div>
          </div>

          {/* Figurinhas responsive grid */}
          {filteredFigurinhas.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFigurinhas.map((fig) => (
                <StickerCard
                  key={fig.id}
                  figurinha={fig}
                  onViewDetails={onViewSticker}
                  isFavorited={favorites.includes(fig.id)}
                  onFavoriteToggle={onFavoriteToggle}
                />
              ))}
            </div>
          ) : (
            /* Elegant Empty state visual */
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-16 text-center space-y-4 shadow-lg">
              <div className="w-16 h-16 rounded-2xl bg-white/5 text-gray-500 flex items-center justify-center mx-auto border border-white/5">
                <Trophy className="w-8 h-8 text-gray-600" />
              </div>
              <h4 className="text-base font-extrabold text-white">Nenhuma figurinha localizada</h4>
              <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
                Não encontramos correspondência para os seus filtros atuais de pesquisa na nossa banca. Tente limpar os filtros de seleção ou use palavras-chave genéricas.
              </p>
              <button
                onClick={clearFilters}
                className="px-5 py-2.5 bg-green-600 hover:bg-green-500 text-white font-extrabold text-xs rounded-xl cursor-pointer transition-colors"
              >
                Resetar Filtros de Busca
              </button>
            </div>
          )}

          {/* Floating Mobile Banner for quick alerts */}
          <div className="sm:hidden p-4 rounded-xl bg-[#009C3B] text-white flex justify-between items-center text-xs font-bold shadow-lg">
            <span>✨ Complete todo o seu álbum mais rápido!</span>
            <button
              onClick={clearFilters}
              className="px-2 py-1 bg-blue-950 text-white text-[9px] rounded uppercase font-black"
            >
              Ver Tudo
            </button>
          </div>
        </main>
      </div>
    </div>
  );
};
