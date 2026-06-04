import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Shield, LogOut, Bell, Compass, Trophy, Settings, ShieldCheck, User as UserIcon } from 'lucide-react';

interface HeaderProps {
  currentUser: User | null;
  onNavigate: (view: 'landing' | 'login' | 'marketplace' | 'comprador' | 'vendedor' | 'admin' | 'negotiation') => void;
  onLogout: () => void;
  activeView: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onNavigate,
  onLogout,
  activeView
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotify, setShowNotify] = useState(false);

  const mockNotifications = [
    { id: 1, text: '🎉 Bem-vindo ao Minha Figurinha!', read: false },
    { id: 2, text: '💬 Você tem uma nova mensagem de proposta!', read: false },
  ];

  const getRoleDisplayName = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'vendedor': return 'Vendedor';
      case 'comprador': return 'Comprador';
      case 'ambos': return 'Membro Master';
      default: return 'Usuário';
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo Header */}
        <div 
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2 cursor-pointer group"
          id="header-logo-container"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#009C3B] via-[#FFDF00] to-[#002776] flex items-center justify-center shadow-md transform group-hover:scale-105 transition-all">
            <Trophy className="w-6 h-6 text-white animate-bounce-slow" />
          </div>
          <div>
            <span className="text-xl font-black italic tracking-tight text-[#002776] block leading-none">
              MINHA <span className="text-[#009C3B]">FIGURINHA</span>
            </span>
            <span className="text-[9px] text-[#002776]/70 font-extrabold tracking-widest uppercase block mt-1">
              Copa do Mundo Hub
            </span>
          </div>
        </div>

        {/* Global Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          <button
            onClick={() => onNavigate('landing')}
            className={`text-sm font-black transition-all px-3 py-1.5 rounded-lg cursor-pointer flex items-center gap-1.5 ${
              activeView === 'landing' ? 'bg-slate-100 text-[#002776]' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            Início
          </button>
          
          <button
            onClick={() => onNavigate('marketplace')}
            className={`text-sm font-black transition-all px-3 py-1.5 rounded-lg cursor-pointer flex items-center gap-1.5 ${
              activeView === 'marketplace' ? 'bg-slate-100 text-[#002776]' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Compass className="w-4 h-4 text-[#009C3B]" />
            Mercado
          </button>
        </nav>

        {/* Controls, Notifications and Profiles */}
        <div className="flex items-center gap-3">
          
          {/* Quick Admin Access (Shield, discrete item top right as required) */}
          <button
            id="quick-admin-link"
            onClick={() => onNavigate('admin')}
            title="Painel Administrativo"
            className={`p-2 rounded-xl transition-all border cursor-pointer ${
              activeView === 'admin' 
                ? 'bg-[#002776] text-white border-[#002776]' 
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Shield className="w-5 h-5" />
          </button>

          {currentUser ? (
            <>
              {/* Notification Bell */}
              <div className="relative">
                <button
                  id="notif-bell-btn"
                  onClick={() => setShowNotify(!showNotify)}
                  className="p-2 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer relative"
                >
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                </button>

                {showNotify && (
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-2xl p-3 shadow-2xl z-50 text-xs text-slate-800">
                    <div className="flex justify-between items-center mb-2 border-b border-slate-100 pb-2">
                      <span className="font-bold text-[#002776] uppercase tracking-wider text-[10px]">Notificações</span>
                      <button 
                        onClick={() => setShowNotify(false)}
                        className="text-slate-400 hover:text-slate-700 font-bold"
                      >
                        Fechar
                      </button>
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {mockNotifications.map((n) => (
                        <div key={n.id} className="p-2 rounded-lg bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors">
                          <p className="font-medium text-[11px]">{n.text}</p>
                          <span className="text-[8px] text-slate-400 block mt-1">Agora</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* User Identity / Avatar Dropdown */}
              <div className="relative">
                <button
                  id="user-profile-menu-trigger"
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-all text-left cursor-pointer text-slate-800"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="hidden sm:block text-xs">
                    <span className="font-extrabold text-[#002776] block max-w-[110px] truncate leading-none">
                      {currentUser.name.split(' ')[0]}
                    </span>
                    <span className="text-[10px] text-slate-500 block mt-1 leading-none font-bold">
                      {getRoleDisplayName(currentUser.role)}
                    </span>
                  </div>
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl py-2 shadow-2xl z-50 ring-1 ring-black/5 flex flex-col text-slate-800">
                    <div className="px-4 py-2 border-b border-slate-100 mb-1">
                      <span className="text-slate-900 font-extrabold text-xs block truncate">{currentUser.name}</span>
                      <span className="text-[10px] text-slate-500 block truncate font-medium">{currentUser.email}</span>
                    </div>

                    {/* Access appropriate dashboard depending on role */}
                    {(currentUser.role === 'comprador' || currentUser.role === 'ambos') && (
                      <button
                        onClick={() => {
                          setShowDropdown(false);
                          onNavigate('comprador');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer flex items-center gap-2"
                      >
                        <UserIcon className="w-4 h-4 text-[#009C3B]" />
                        Painel do Comprador
                      </button>
                    )}

                    {(currentUser.role === 'vendedor' || currentUser.role === 'ambos') && (
                      <button
                        onClick={() => {
                          setShowDropdown(false);
                          onNavigate('vendedor');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer flex items-center gap-2"
                      >
                        <Settings className="w-4 h-4 text-[#002776]" />
                        Painel do Vendedor
                      </button>
                    )}

                    {currentUser.role === 'admin' && (
                      <button
                        onClick={() => {
                          setShowDropdown(false);
                          onNavigate('admin');
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer flex items-center gap-2"
                      >
                        <ShieldCheck className="w-4 h-4 text-blue-600" />
                        Painel Admin
                      </button>
                    )}

                    <div className="border-t border-slate-100 my-1" />

                    <button
                      id="logout-dropdown-btn"
                      onClick={() => {
                        setShowDropdown(false);
                        onLogout();
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700 transition-all cursor-pointer flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sair da Conta
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <button
              id="header-login-trigger"
              onClick={() => onNavigate('login')}
              className="px-4 py-2.5 text-xs font-black tracking-wider uppercase rounded-xl bg-gradient-to-r from-[#009C3B] to-[#FFDF00] text-slate-900 shadow-md cursor-pointer hover:opacity-95"
            >
              Entrar / Cadastrar
            </button>
          )}

        </div>
      </div>
    </header>
  );
};
