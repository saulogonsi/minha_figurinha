import { useState } from 'react'
import { Trophy, Bell, ChevronDown, Shield, LogOut, User, ShoppingBag, Store } from 'lucide-react'
import type { User as UserType } from '../types'
import { getInitials } from '../utils/format'

interface HeaderProps {
  user: UserType | null
  currentView: string
  onNavigate: (view: string) => void
  onLogout: () => void
}

export function Header({ user, currentView, onNavigate, onLogout }: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  const notifications = [
    { id: 1, text: 'Sua proposta foi aceita!', time: '2min', unread: true },
    { id: 2, text: 'Pedido #1234 enviado', time: '1h', unread: true },
    { id: 3, text: 'Nova figurinha na sua lista', time: '3h', unread: false },
  ]

  const unreadCount = notifications.filter((n) => n.unread).length

  const getDashboardRoute = () => {
    if (!user) return 'login'
    if (user.role === 'admin') return 'admin'
    if (user.role === 'vendedor') return 'vendedor'
    if (user.role === 'ambos') return 'comprador'
    return 'comprador'
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#002776]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2 group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#009C3B] to-[#007a2f] flex items-center justify-center shadow-lg">
            <Trophy size={18} className="text-[#FFDF00]" />
          </div>
          <div className="hidden sm:block">
            <span className="text-white font-black text-base">
              MINHA{' '}
              <span className="text-[#FFDF00]">FIGURINHA</span>
            </span>
            <p className="text-white/40 text-[9px] font-medium leading-none">Marketplace da Copa</p>
          </div>
        </button>

        <nav className="hidden md:flex items-center gap-1">
          <button
            onClick={() => onNavigate('landing')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              currentView === 'landing'
                ? 'bg-white/15 text-white'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            Início
          </button>
          <button
            onClick={() => onNavigate('marketplace')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              currentView === 'marketplace'
                ? 'bg-white/15 text-white'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            Mercado
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('admin-login')}
            className="p-2 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/10 transition-colors"
            title="Acesso administrativo"
          >
            <Shield size={16} />
          </button>

          {user ? (
            <>
              <div className="relative">
                <button
                  onClick={() => {
                    setShowNotifications(!showNotifications)
                    setShowUserMenu(false)
                  }}
                  className="relative p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {showNotifications && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-[#001a4a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                    <div className="p-3 border-b border-white/10">
                      <p className="text-white font-bold text-sm">Notificações</p>
                    </div>
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3 border-b border-white/5 flex items-start gap-2 ${n.unread ? 'bg-white/5' : ''}`}
                      >
                        <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.unread ? 'bg-[#009C3B]' : 'bg-white/20'}`} />
                        <p className="text-white/80 text-xs flex-1">{n.text}</p>
                        <span className="text-white/30 text-[10px]">{n.time}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => {
                    setShowUserMenu(!showUserMenu)
                    setShowNotifications(false)
                  }}
                  className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-xl hover:bg-white/10 transition-colors"
                >
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#009C3B] to-[#002776] flex items-center justify-center text-white text-xs font-black">
                    {getInitials(user.name)}
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-white text-xs font-bold leading-none">{user.name.split(' ')[0]}</p>
                    <p className="text-white/40 text-[10px] capitalize">{user.role}</p>
                  </div>
                  <ChevronDown size={14} className="text-white/40" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-[#001a4a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                    <button
                      onClick={() => {
                        onNavigate(getDashboardRoute())
                        setShowUserMenu(false)
                      }}
                      className="w-full flex items-center gap-2 p-3 text-white/70 hover:text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      {user.role === 'vendedor' ? <Store size={15} /> : <ShoppingBag size={15} />}
                      Meu Painel
                    </button>
                    <button
                      onClick={() => {
                        onNavigate(getDashboardRoute())
                        setShowUserMenu(false)
                      }}
                      className="w-full flex items-center gap-2 p-3 text-white/70 hover:text-white hover:bg-white/10 transition-colors text-sm"
                    >
                      <User size={15} />
                      Configurações
                    </button>
                    <div className="border-t border-white/10" />
                    <button
                      onClick={() => {
                        onLogout()
                        setShowUserMenu(false)
                      }}
                      className="w-full flex items-center gap-2 p-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-sm"
                    >
                      <LogOut size={15} />
                      Sair
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <button
              onClick={() => onNavigate('login')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#009C3B] to-[#007a2f] text-white text-sm font-bold hover:from-[#007a2f] hover:to-[#006024] transition-all shadow-lg"
            >
              Entrar / Cadastrar
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
