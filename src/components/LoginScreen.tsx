import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Mail, Lock, UserPlus, Key, Info, HelpCircle } from 'lucide-react';

interface LoginScreenProps {
  users: User[];
  onLoginSuccess: (user: User) => void;
  onRegisterSuccess: (newUser: User) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  users,
  onLoginSuccess,
  onRegisterSuccess
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('comprador');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email || !password) {
      setErrorMsg('Por favor, preencha todos os campos.');
      return;
    }

    // Match simulated user
    const foundUser = users.find(u => u.email.toLowerCase().trim() === email.toLowerCase().trim());
    if (!foundUser) {
      setErrorMsg('E-mail não encontrado na base simulada de testes.');
      return;
    }

    if (password !== '123456') {
      setErrorMsg('Senha incorreta! Use a senha padrão "123456" para testes.');
      return;
    }

    if (foundUser.status === 'suspenso' || foundUser.status === 'banido') {
      setErrorMsg(`Sua conta está ${foundUser.status}. Entre em contato com a administração.`);
      return;
    }

    setSuccessMsg(`Bem-vindo de volta, ${foundUser.name}!`);
    setTimeout(() => {
      onLoginSuccess(foundUser);
    }, 800);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!regName || !regEmail || !regPassword || !regConfirmPassword) {
      setErrorMsg('Por favor, preencha todos os campos do cadastro.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMsg('As senhas não coincidem.');
      return;
    }

    // Check existing
    const alreadyExists = users.some(u => u.email.toLowerCase().trim() === regEmail.toLowerCase().trim());
    if (alreadyExists) {
      setErrorMsg('Este e-mail já está sendo utilizado por outro usuário.');
      return;
    }

    const newUser: User = {
      id: 'user_' + Date.now(),
      name: regName,
      email: regEmail,
      role: regRole,
      status: 'ativo',
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 99999)}?auto=format&fit=crop&q=80&w=120`,
      rating: 5.0,
      salesCount: 0,
      joinDate: new Date().toISOString().split('T')[0]
    };

    setSuccessMsg('Conta criada com sucesso! Redirecionando...');
    setTimeout(() => {
      onRegisterSuccess(newUser);
    }, 1000);
  };

  const prefill = (role: 'comprador' | 'vendedor' | 'admin') => {
    setActiveTab('login');
    setErrorMsg('');
    if (role === 'comprador') {
      setEmail('comprador@teste.com');
    } else if (role === 'vendedor') {
      setEmail('vendedor@teste.com');
    } else {
      setEmail('admin@teste.com');
    }
    setPassword('123456');
  };

  return (
    <div className="flex-1 py-16 px-4 flex flex-col items-center justify-center relative min-h-[80vh]">
      {/* Background Orbs */}
      <div className="absolute top-10 left-10 w-96 h-96 rounded-full bg-blue-700/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-yellow-400/5 blur-[120px] pointer-events-none" />

      {/* Main Professional Sober Sheet Card */}
      <div className="w-full max-w-md bg-white/75 backdrop-blur-md text-slate-800 rounded-3xl overflow-hidden shadow-2xl border border-white/25 relative z-10 animate-fade-in">
        
        {/* Banner header inside card */}
        <div className="bg-gradient-to-r from-[#002776] via-[#009C3B] to-[#FFDF00]/80 p-6 flex flex-col items-center text-center">
          <span className="text-white text-[10px] font-black uppercase tracking-widest bg-black/30 px-3.5 py-1 rounded-full mb-1.5 animate-pulse">
            ⚽ COPA DO MUNDO MARKETPLACE
          </span>
          <h2 className="text-xl font-black text-white italic drop-shadow">
            ÁLBUM 2026 COMPACT
          </h2>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-slate-100/60">
          <button
            onClick={() => { setActiveTab('login'); setErrorMsg(''); }}
            className={`flex-1 py-3.5 text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'login' ? 'text-[#002776] border-b-2 border-[#002776] bg-white/60 font-black' : 'text-slate-500 hover:text-slate-750 bg-slate-100/20'
            }`}
          >
            Entrar
          </button>
          <button
            onClick={() => { setActiveTab('register'); setErrorMsg(''); }}
            className={`flex-1 py-3.5 text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'register' ? 'text-[#002776] border-b-2 border-[#002776] bg-white/60 font-black' : 'text-slate-500 hover:text-slate-750 bg-slate-100/20'
            }`}
          >
            Criar Conta
          </button>
        </div>

        <div className="p-6">
          {/* Status Alert Windows */}
          {errorMsg && (
            <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs flex gap-2 font-medium">
              <span className="shrink-0 font-bold block">❌</span> {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3.5 bg-green-50 border border-green-200 rounded-xl text-green-800 text-xs flex gap-2 font-medium">
              <span className="shrink-0 font-bold block">✓</span> {successMsg}
            </div>
          )}

          {activeTab === 'login' ? (
            /* Login Form */
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                  E-mail do Colecionador
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    id="login-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="comprador@teste.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#002776] focus:bg-white focus:ring-2 focus:ring-[#002776]/10"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1.5">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    Chave de Acesso (Senha)
                  </label>
                  <a href="#" className="text-[10px] text-[#002776] hover:underline hover:text-blue-800 font-bold">
                    Esqueci minha senha
                  </a>
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    id="login-password-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#002776] focus:bg-white focus:ring-2 focus:ring-[#002776]/10"
                  />
                </div>
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                className="w-full py-3 bg-[#009C3B] hover:bg-green-600 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all duration-200 shadow-md shadow-green-600/10 cursor-pointer"
              >
                Logar na Plataforma
              </button>
            </form>
          ) : (
            /* Register Form */
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                  Nome Completo
                </label>
                <input
                  id="reg-name-input"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Seu nome completo"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#002776] focus:bg-white focus:ring-2 focus:ring-[#002776]/10"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                  E-mail
                </label>
                <input
                  id="reg-email-input"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="exemplo@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#002776] focus:bg-white focus:ring-2 focus:ring-[#002776]/10"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                  Tipo de Atuação
                </label>
                <select
                  id="reg-role-select"
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value as UserRole)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-[#002776] focus:bg-white focus:ring-2 focus:ring-[#002776]/10"
                >
                  <option value="comprador">Quero apenas Comprar Figurinhas</option>
                  <option value="vendedor">Quero apenas Vender Duplicadas</option>
                  <option value="ambos">Ambos (Comprar & Vender)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                    Senha
                  </label>
                  <input
                    id="reg-password-input"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min. 6 dgt"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#002776] focus:bg-white focus:ring-2 focus:ring-[#002776]/10"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                    Confirmar Senha
                  </label>
                  <input
                    id="reg-confirm-input"
                    type="password"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Min. 6 dgt"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:outline-none focus:border-[#002776] focus:bg-white focus:ring-2 focus:ring-[#002776]/10"
                  />
                </div>
              </div>

              <div className="flex items-start gap-2 pt-1 font-sans">
                <input
                  id="reg-terms-check"
                  type="checkbox"
                  required
                  className="mt-1 accent-[#009C3B] rounded border-slate-300"
                />
                <span className="text-[10px] text-slate-500 leading-tight">
                  Aceito os termos gerais de intermediação, taxas de 12% do marketplace e regras de envio por Sedex/Carta Registrada.
                </span>
              </div>

              <button
                id="reg-submit-btn"
                type="submit"
                className="w-full py-3 bg-[#009C3B] hover:bg-green-650 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md shadow-green-500/10 cursor-pointer"
              >
                Cadastrar Colecionador
              </button>
            </form>
          )}

          {/* Quick Access Area for Tests! */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <h4 className="text-[10px] font-black tracking-widest uppercase text-slate-500 text-center mb-4 flex items-center justify-center gap-1">
              <Key className="w-3.5 h-3.5" /> ACESSO RÁPIDO PARA TESTE
            </h4>

            <div className="space-y-2">
              <button
                id="prefill-buyer-btn"
                onClick={() => prefill('comprador')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors cursor-pointer text-left font-semibold"
              >
                <span>👤 Entrar como Comprador</span>
                <span className="text-[9px] font-mono opacity-80 bg-green-200/50 px-1.5 py-0.5 rounded">123456</span>
              </button>

              <button
                id="prefill-seller-btn"
                onClick={() => prefill('vendedor')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer text-left font-semibold"
              >
                <span>👨‍💼 Entrar como Vendedor</span>
                <span className="text-[9px] font-mono opacity-80 bg-amber-200/50 px-1.5 py-0.5 rounded">123456</span>
              </button>

              <button
                id="prefill-admin-btn"
                onClick={() => prefill('admin')}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer text-left font-semibold"
              >
                <span>🛡️ Entrar como Admin</span>
                <span className="text-[9px] font-mono opacity-80 bg-blue-200/50 px-1.5 py-0.5 rounded">123456</span>
              </button>
            </div>
            
            <p className="text-[10px] text-slate-400 text-center mt-3">
              * Clique em um dos botões e o formulário preencherá os dados de teste correspondentes.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};
