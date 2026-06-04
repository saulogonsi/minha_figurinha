import { useState, useEffect, useRef } from 'react'
import { Search, RefreshCw, ShieldCheck, Star, ArrowRight, Trophy, Instagram, MessageCircle, Twitter } from 'lucide-react'
import type { Figurinha } from '../types'
import { StickerCard } from './StickerCard'

interface LandingPageProps {
  onNavigate: (view: string) => void
  featuredFigures: Figurinha[]
}

interface CounterProps {
  target: number
  suffix?: string
  prefix?: string
}

function AnimatedCounter({ target, suffix = '', prefix = '' }: CounterProps) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true
          const duration = 2000
          const steps = 60
          const increment = target / steps
          let current = 0
          const timer = setInterval(() => {
            current += increment
            if (current >= target) {
              setCount(target)
              clearInterval(timer)
            } else {
              setCount(Math.floor(current))
            }
          }, duration / steps)
        }
      },
      { threshold: 0.3 },
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [target])

  return (
    <span ref={ref}>
      {prefix}{count.toLocaleString('pt-BR')}{suffix}
    </span>
  )
}

const testimonials = [
  {
    avatar: 'MR',
    name: 'Marcos Ribeiro',
    city: 'São Paulo, SP',
    text: 'Finalmente completei meu álbum depois de anos tentando! A plataforma é incrível, negociei direto com o vendedor e o preço ficou ótimo.',
  },
  {
    avatar: 'AC',
    name: 'Ana Carolina',
    city: 'Belo Horizonte, MG',
    text: 'Vendi mais de 200 figurinhas repetidas aqui. O processo é super simples e os pagamentos chegam rápido. Super recomendo!',
  },
  {
    avatar: 'PF',
    name: 'Pedro Fernandes',
    city: 'Porto Alegre, RS',
    text: 'Encontrei as 3 figurinhas brilhantes que faltavam no meu álbum em menos de 1 hora. Negócio feito com segurança total.',
  },
]

export function LandingPage({ onNavigate, featuredFigures }: LandingPageProps) {

  return (
    <div className="min-h-screen">
      <div
        className="relative overflow-hidden min-h-screen flex flex-col justify-center pt-16"
        style={{
          background: 'linear-gradient(135deg, #001a4a 0%, #002776 40%, #003a1a 100%)',
        }}
      >
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-20 blur-3xl"
          style={{ background: '#009C3B' }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-15 blur-3xl"
          style={{ background: '#FFDF00' }} />
        <div className="absolute top-1/3 right-1/3 w-64 h-64 rounded-full opacity-10 blur-3xl"
          style={{ background: '#002776' }} />

        <div className="relative max-w-5xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-8">
            <Trophy size={14} className="text-[#FFDF00]" />
            <span className="text-white/80 text-sm font-medium">Marketplace Oficial da Copa do Mundo 2026</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white leading-tight mb-6">
            Complete seu Álbum{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(135deg, #009C3B, #FFDF00)' }}
            >
              da Copa
            </span>
          </h1>

          <p className="text-white/70 text-xl md:text-2xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Conectamos colecionadores de todo o Brasil. Compre, venda e negocie figurinhas com segurança e rapidez.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onNavigate('marketplace')}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-white font-black text-lg shadow-2xl transition-all hover:scale-105 active:scale-100"
              style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}
            >
              <Search size={20} />
              Encontrar Figurinhas
            </button>
            <button
              onClick={() => onNavigate('register-seller')}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 text-white font-black text-lg hover:bg-white/20 transition-all"
            >
              Quero Vender
              <ArrowRight size={20} />
            </button>
          </div>

          <div className="mt-16 bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 max-w-2xl mx-auto">
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-3xl font-black text-[#009C3B]">
                  <AnimatedCounter target={12450} suffix="+" />
                </p>
                <p className="text-white/60 text-sm mt-1">Figurinhas Ativas</p>
              </div>
              <div className="text-center border-x border-white/10">
                <p className="text-3xl font-black text-[#002776]" style={{ color: '#4d7fff' }}>
                  <AnimatedCounter target={1840} suffix="+" />
                </p>
                <p className="text-white/60 text-sm mt-1">Vendedores Ativos</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-black text-[#FFDF00]">
                  <AnimatedCounter target={4} suffix=".9★" />
                </p>
                <p className="text-white/60 text-sm mt-1">Avaliação Média</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className="py-20 px-4"
        style={{ background: 'linear-gradient(180deg, #002776 0%, #001a4a 100%)' }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-black text-white mb-3">Como Funciona</h2>
            <p className="text-white/50 text-lg">Três passos simples para completar seu álbum</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <Search size={28} />,
                color: 'from-[#009C3B]/30 to-emerald-700/20',
                iconBg: 'bg-[#009C3B]/20',
                iconColor: 'text-[#009C3B]',
                step: '01',
                title: 'Buscar Figurinha',
                desc: 'Pesquise por nome do jogador, país, número ou raridade. Filtros avançados para encontrar exatamente o que você precisa.',
              },
              {
                icon: <RefreshCw size={28} />,
                color: 'from-orange-600/30 to-amber-700/20',
                iconBg: 'bg-orange-500/20',
                iconColor: 'text-orange-400',
                step: '02',
                title: 'Negociar com o Vendedor',
                desc: 'Chat direto com o vendedor para propor o melhor preço. Negocie com segurança e confiança.',
              },
              {
                icon: <ShieldCheck size={28} />,
                color: 'from-blue-700/30 to-blue-900/20',
                iconBg: 'bg-blue-500/20',
                iconColor: 'text-blue-400',
                step: '03',
                title: 'Completar o Álbum',
                desc: 'Pagamento seguro, entrega rastreada e avaliação do vendedor. Acompanhe cada pedido em tempo real.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className={`bg-gradient-to-b ${item.color} border border-white/10 rounded-3xl p-6 backdrop-blur-sm`}
              >
                <div className={`w-14 h-14 rounded-2xl ${item.iconBg} ${item.iconColor} flex items-center justify-center mb-4`}>
                  {item.icon}
                </div>
                <span className="text-white/20 font-black text-4xl">{item.step}</span>
                <h3 className="text-white font-black text-xl mt-1 mb-2">{item.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {featuredFigures.length > 0 && (
        <div
          className="py-20 px-4"
          style={{ background: '#001a4a' }}
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-4xl font-black text-white">Figurinhas em Destaque</h2>
                <p className="text-white/50 mt-1">As mais buscadas pelos colecionadores</p>
              </div>
              <button
                onClick={() => onNavigate('marketplace')}
                className="hidden sm:flex items-center gap-2 text-[#FFDF00] font-bold hover:text-white transition-colors"
              >
                Ver catálogo completo
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {featuredFigures.slice(0, 8).map((f) => (
                <StickerCard
                  key={f.id}
                  figurinha={f}
                  onViewDetails={(id) => onNavigate(`detail-${id}`)}
                />
              ))}
            </div>

            <div className="text-center mt-8 sm:hidden">
              <button
                onClick={() => onNavigate('marketplace')}
                className="text-[#FFDF00] font-bold hover:text-white transition-colors flex items-center gap-2 mx-auto"
              >
                Ver catálogo completo <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className="py-20 px-4"
        style={{ background: 'linear-gradient(180deg, #001a4a 0%, #002776 100%)' }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-black text-white mb-3">O que dizem nossos usuários</h2>
            <p className="text-white/50 text-lg">Milhares de colecionadores satisfeitos</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-6"
              >
                <div className="flex items-center gap-2 mb-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-white/70 text-sm leading-relaxed mt-3 mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#009C3B] to-[#002776] flex items-center justify-center text-white text-xs font-black">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">{t.name}</p>
                    <p className="text-white/40 text-xs">{t.city}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer
        className="py-12 px-4 border-t border-white/10"
        style={{ background: '#000d1f' }}
      >
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#009C3B] to-[#007a2f] flex items-center justify-center">
                  <Trophy size={18} className="text-[#FFDF00]" />
                </div>
                <span className="text-white font-black">MINHA <span className="text-[#FFDF00]">FIGURINHA</span></span>
              </div>
              <p className="text-white/40 text-xs leading-relaxed">
                Plataforma não oficial. Produto independente sem vínculo com a FIFA ou CBF.
              </p>
            </div>
            <div>
              <p className="text-white/70 font-bold text-sm mb-3">Plataforma</p>
              <div className="space-y-2">
                {['Sobre nós', 'Como funciona', 'FAQ'].map((link) => (
                  <button key={link} className="block text-white/40 text-sm hover:text-white/70 transition-colors">
                    {link}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-white/70 font-bold text-sm mb-3">Legal</p>
              <div className="space-y-2">
                {['Termos de uso', 'Política de privacidade', 'Contato'].map((link) => (
                  <button key={link} className="block text-white/40 text-sm hover:text-white/70 transition-colors">
                    {link}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-white/70 font-bold text-sm mb-3">Redes Sociais</p>
              <div className="flex gap-3">
                {[
                  { icon: <Instagram size={18} />, label: 'Instagram' },
                  { icon: <MessageCircle size={18} />, label: 'WhatsApp' },
                  { icon: <Twitter size={18} />, label: 'X/Twitter' },
                ].map((social) => (
                  <button
                    key={social.label}
                    className="w-9 h-9 rounded-xl bg-white/10 text-white/50 hover:text-white hover:bg-white/20 flex items-center justify-center transition-colors"
                    title={social.label}
                  >
                    {social.icon}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-white/30 text-xs">
              CNPJ: 00.000.000/0001-00 — © 2026 Minha Figurinha. Todos os direitos reservados.
            </p>
            <p className="text-white/20 text-xs">Feito com ❤️ para colecionadores brasileiros</p>
          </div>
        </div>
      </footer>

      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 p-3 bg-gradient-to-t from-black to-transparent pointer-events-none">
        <button
          onClick={() => onNavigate('login')}
          className="w-full py-3 rounded-2xl text-white font-black text-base shadow-2xl pointer-events-auto"
          style={{ background: 'linear-gradient(135deg, #009C3B, #002776)' }}
        >
          Criar conta grátis →
        </button>
      </div>
    </div>
  )
}

