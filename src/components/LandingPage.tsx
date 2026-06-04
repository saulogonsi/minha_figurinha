import React from 'react';
import { Figurinha } from '../types';
import { StickerCard } from './StickerCard';
import { ShieldCheck, Search, Flame, Users, RefreshCw, Award, AppWindow, Trophy } from 'lucide-react';

interface LandingPageProps {
  figurinhas: Figurinha[];
  onNavigate: (view: 'landing' | 'login' | 'marketplace' | 'comprador' | 'vendedor' | 'admin' | 'negotiation') => void;
  onViewSticker: (id: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  figurinhas,
  onNavigate,
  onViewSticker
}) => {
  // Take first 4 prominent stickers (especially shiny or expensive things)
  const featured = figurinhas.slice(0, 4);

  return (
    <div className="flex-1 text-white relative">
      {/* Background Graphic Style Overlay */}
      <div className="absolute inset-0 bg-transparent z-0 pointer-events-none" />
      
      {/* Hero Section with Brazilian Stadium theme */}
      <section className="relative pt-20 pb-16 px-4 md:px-8 z-10 overflow-hidden">
        {/* Subtle glowing orbs of yellow and green */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-[#009C3B]/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-[#FFDF00]/5 blur-[120px] pointer-events-none" />
        
        <div className="max-w-4xl mx-auto text-center relative">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-xs font-bold text-[#009C3B] uppercase tracking-widest mb-6">
            <Flame className="w-4 h-4 text-amber-400 animate-bounce" /> Álbum da Copa 2026 Quase Completo!
          </span>
          
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none mb-6">
            Complete seu álbum da <br />
            <span className="bg-gradient-to-r from-green-400 via-yellow-400 to-blue-400 bg-clip-text text-transparent">
              Copa do Mundo
            </span> sem mistérios!
          </h1>
          
          <p className="text-base sm:text-lg text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            O marketplace oficial dos colecionadores brasileiros. Negocie figurinhas brilhantes, legendárias ou comuns diretamente do seu smartphone ou computador de forma garantida.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              id="hero-cta-buy"
              onClick={() => onNavigate('marketplace')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-extrabold text-sm tracking-uppercase shadow-[0_4px_20px_rgba(0,156,59,0.3)] transition-all active:scale-95 cursor-pointer block"
            >
              Encontrar Figurinhas
            </button>
            <button
              id="hero-cta-sell"
              onClick={() => onNavigate('login')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white/10 border border-white/20 hover:bg-white/15 text-white/90 font-extrabold text-sm tracking-uppercase transition-all active:scale-95 cursor-pointer block"
            >
              Quero Vender Duplicadas
            </button>
          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="relative max-w-5xl mx-auto px-4 py-8 z-10 text-slate-800">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 bg-white/75 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-xl">
          <div className="text-center p-4 border-b sm:border-b-0 sm:border-r border-slate-150">
            <span className="block text-3xl sm:text-4xl font-extrabold text-[#009C3B]">12.450+</span>
            <span className="text-xs text-slate-500 uppercase font-bold tracking-widest mt-1 block">Figurinhas Ativas</span>
          </div>
          <div className="text-center p-4 border-b sm:border-b-0 sm:border-r border-slate-150">
            <span className="block text-3xl sm:text-4xl font-extrabold text-[#002776]">1.840+</span>
            <span className="text-xs text-slate-500 uppercase font-bold tracking-widest mt-1 block">Vendedores Verificados</span>
          </div>
          <div className="text-center p-4">
            <span className="block text-3xl sm:text-4xl font-extrabold text-amber-500">4.9/5★</span>
            <span className="text-xs text-slate-500 uppercase font-bold tracking-widest mt-1 block">Avaliação Clientes</span>
          </div>
        </div>
      </section>

      {/* Como Funciona Section */}
      <section className="relative py-16 px-4 md:px-8 z-10 max-w-6xl mx-auto text-slate-800">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-black uppercase text-[#002776] tracking-wider">Como Funciona</h2>
          <p className="text-xs text-slate-550 mt-2 font-bold">Simplicidade extrema para colecionadores e vendedores</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-3xl p-6 transition-all hover:shadow-lg text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-green-50 text-[#009C3B] flex items-center justify-center mb-4 shadow-inner">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-[#002776] mb-2">1. Busque Faltantes</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Pesquise por jogador, seleção, número ou raridade correspondente aos buraquinhos que faltam no seu álbum físico.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-3xl p-6 transition-all hover:shadow-lg text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-4 shadow-inner">
              <RefreshCw className="w-6 h-6 animate-spin-slow" />
            </div>
            <h3 className="text-lg font-extrabold text-[#002776] mb-2">2. Negocie o Preço</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Fale direto com o vendedor pelo chat integrado, mande propostas, feche em valores justos para ambas as partes.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white/75 backdrop-blur-md border border-white/20 rounded-3xl p-6 transition-all hover:shadow-lg text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 shadow-inner">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-[#002776] mb-2">3. Complete Seu Álbum</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-semibold">
              Efetue o pagamento seguro, receba as figurinhas em embalagens rígidas e celebre as últimas páginas coladas.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Stickers Section */}
      <section className="relative py-16 px-4 md:px-8 z-10 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wider">Figurinhas em Destaque</h2>
            <p className="text-xs text-gray-400 mt-1">As figurinhas brilhantes mais procuradas da semana</p>
          </div>
          <button
            onClick={() => onNavigate('marketplace')}
            className="text-xs text-[#FFDF00] hover:underline font-bold mt-3 sm:mt-0 cursor-pointer block"
          >
            Ver catálogo completo →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((fig) => (
            <StickerCard
              key={fig.id}
              figurinha={fig}
              onViewDetails={onViewSticker}
              isFavorited={false}
            />
          ))}
        </div>
      </section>

      {/* Testimonials section */}
      <section className="relative py-16 px-4 md:px-8 z-10 max-w-5xl mx-auto text-slate-800">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-black text-[#002776] tracking-wider uppercase">Voz dos Torcedores</h2>
          <p className="text-xs text-slate-500 mt-2 font-bold">Colecionadores que completaram seus álbuns em tempo recorde</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <div className="p-6 rounded-3xl bg-white/75 backdrop-blur-md border border-white/20 shadow-xl relative">
            <p className="text-slate-650 italic text-sm mb-4 leading-relaxed font-semibold">
              "Faltavam apenas 5 brilhantes para completar o álbum! Encontrei todas com o vendedor José Carlos. Negociamos pelo chat com uma contraproposta justa e ele me enviou em plástico protetor rígido no mesmo dia."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-50 text-[#009C3B] border border-green-200 flex items-center justify-center font-black">M</div>
              <div>
                <h4 className="text-xs font-extrabold text-slate-900">Mateus Barbosa</h4>
                <span className="text-[10px] text-slate-500 font-bold">Colecionador de São Paulo / SP</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-white/75 backdrop-blur-md border border-white/20 shadow-xl relative">
            <p className="text-slate-650 italic text-sm mb-4 leading-relaxed font-semibold">
              "Como vendedor de Salvador, achei a plataforma excelente. Cadastrei minhas repetidas em minutos e no mesmo final de semana recebi propostas de comprador. Muito fluido e as comissões são baixinhas!"
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-50 text-[#002776] border border-blue-200 flex items-center justify-center font-black">A</div>
              <div>
                <h4 className="text-xs font-extrabold text-[#002776]">Andréa Fontes</h4>
                <span className="text-[10px] text-slate-500 font-bold">Vendedora de Salvador / BA</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-black/40 border-t border-white/10 py-12 px-4 z-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
          <div>
            <div className="flex items-center gap-2 justify-center md:justify-start mb-3">
              <div className="w-8 h-8 rounded-lg bg-green-500/20 text-[#009C3B] flex items-center justify-center">
                <Trophy className="w-5 h-5 text-[#FFDF00]" />
              </div>
              <span className="text-base font-black text-white italic">
                MINHA <span className="text-[#FFDF00]">FIGURINHA</span>
              </span>
            </div>
            <p className="text-xs text-gray-400 max-w-sm">
              Plataforma independente de colecionadores. Não possuímos vínculo oficial com a FIFA ou a editora Panini. Todas as marcas registradas pertencem aos seus detentores legais.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-8 text-xs text-gray-400">
            <div>
              <h5 className="font-bold text-white uppercase tracking-wider mb-2 text-[10px]">Políticas</h5>
              <ul className="space-y-1">
                <li><a href="#" className="hover:text-white transition-colors">Termos de Uso</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Garantia Reembolso</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-bold text-white uppercase tracking-wider mb-2 text-[10px]">Apoio</h5>
              <ul className="space-y-1">
                <li><a href="#" className="hover:text-white transition-colors">Suporte ao Cliente</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Fale Conosco</a></li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="max-w-6xl mx-auto border-t border-white/5 mt-8 pt-6 text-center text-[10px] text-gray-500">
          © 2026 Minha Figurinha Marketplace S.A. | Desenvolvido com carinho para fanáticos pela Seleção do Brasil 🇧🇷
        </div>
      </footer>
    </div>
  );
};
