import { useState } from 'react'
import { Mail, Lock, Eye, EyeOff, User, Trophy, ArrowLeft } from 'lucide-react'
import type { User as UserType } from '../types'

interface LoginScreenProps {
  onLogin: (email: string, password: string) => Promise<UserType>
  onRegister: (payload: {
    name: string
    email: string
    password: string
    password_confirmation: string
    role: string
  }) => Promise<UserType>
  onNavigate: (view: string) => void
  loading: boolean
  error: string | null
  onClearError: () => void
}

export function LoginScreen({
  onLogin,
  onRegister,
  onNavigate,
  loading,
  error,
  onClearError,
}: LoginScreenProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [success, setSuccess] = useState('')

  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'comprador',
    terms: false,
  })

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    onClearError()
    const user = await onLogin(loginForm.email, loginForm.password)
    if (user.role === 'admin') onNavigate('admin')
    else if (user.role === 'vendedor') onNavigate('vendedor')
    else onNavigate('comprador')
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    onClearError()
    if (!registerForm.terms) return
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { terms, ...payload } = registerForm
    const user = await onRegister(payload)
    setSuccess('Conta criada com sucesso!')
    setTimeout(() => {
      if (user.role === 'admin') onNavigate('admin')
      else if (user.role === 'vendedor') onNavigate('vendedor')
      else onNavigate('comprador')
    }, 1000)
  }

  const fillCredentials = (email: string, password: string) => {
    setLoginForm({ email, password })
    setTab('login')
    onClearError()
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg, #001a4a 0%, #002776 50%, #003a1a 100%)' }}
    >
      <div className="absolute top-20 left-1/4 w-64 h-64 rounded-full opacity-20 blur-3xl" style={{ background: '#009C3B' }} />
      <div className="absolute bottom-20 right-1/4 w-64 h-64 rounded-full opacity-15 blur-3xl" style={{ background: '#FFDF00' }} />

      <div className="relative w-full max-w-md">
        <button
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2 text-white/50 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft size={16} />
          <span className="text-sm">Voltar ao início</span>
        </button>

        <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl shadow-2xl overflow-hidden">
          <div
            className="p-5 flex items-center gap-3"
            style={{ background: 'linear-gradient(135deg, #002776, #009C3B)' }}
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Trophy size={20} className="text-[#FFDF00]" />
            </div>
            <div>
              <p className="text-white font-black text-base">MINHA <span className="text-[#FFDF00]">FIGURINHA</span></p>
              <p className="text-white/60 text-xs">Marketplace da Copa do Mundo 2026</p>
            </div>
          </div>

          <div className="flex border-b border-white/10">
            {(['login', 'register'] as const).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); onClearError(); setSuccess('') }}
                className={`flex-1 py-3 text-sm font-bold transition-all ${
                  tab === t
                    ? 'text-white bg-white/10 border-b-2 border-[#009C3B]'
                    : 'text-white/50 hover:text-white/70'
                }`}
              >
                {t === 'login' ? 'Entrar' : 'Criar conta'}
              </button>
            ))}
          </div>

          <div className="p-6">
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm flex items-center gap-2">
                ❌ {error}
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-xl text-green-300 text-sm flex items-center gap-2">
                ✓ {success}
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                    E-mail
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input
                      type="email"
                      required
                      placeholder="seu@email.com"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-xl pl-9 pr-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#009C3B] focus:ring-1 focus:ring-[#009C3B]/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                    Senha
                  </label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-xl pl-9 pr-10 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#009C3B] focus:ring-1 focus:ring-[#009C3B]/30"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('forgot-password')}
                  className="text-xs text-white/40 hover:text-white/70 transition-colors"
                >
                  Esqueci minha senha
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl font-black text-white text-sm transition-all disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}
                >
                  {loading ? 'Entrando...' : 'Entrar'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                    Nome completo
                  </label>
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input
                      type="text"
                      required
                      placeholder="Seu nome completo"
                      value={registerForm.name}
                      onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-xl pl-9 pr-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#009C3B] focus:ring-1 focus:ring-[#009C3B]/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                    E-mail
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input
                      type="email"
                      required
                      placeholder="seu@email.com"
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-xl pl-9 pr-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#009C3B] focus:ring-1 focus:ring-[#009C3B]/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                    Tipo de conta
                  </label>
                  <select
                    value={registerForm.role}
                    onChange={(e) => setRegisterForm({ ...registerForm, role: e.target.value })}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#009C3B]"
                  >
                    <option value="comprador" className="bg-[#002776]">Comprador</option>
                    <option value="vendedor" className="bg-[#002776]">Vendedor</option>
                    <option value="ambos" className="bg-[#002776]">Comprador e Vendedor</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                      Senha
                    </label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        placeholder="••••••"
                        value={registerForm.password}
                        onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                        className="w-full bg-white/5 border border-white/15 rounded-xl pl-9 pr-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#009C3B] focus:ring-1 focus:ring-[#009C3B]/30"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                      Confirmar
                    </label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        placeholder="••••••"
                        value={registerForm.password_confirmation}
                        onChange={(e) => setRegisterForm({ ...registerForm, password_confirmation: e.target.value })}
                        className="w-full bg-white/5 border border-white/15 rounded-xl pl-9 pr-8 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#009C3B] focus:ring-1 focus:ring-[#009C3B]/30"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                      >
                        {showConfirmPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                    </div>
                  </div>
                </div>

                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={registerForm.terms}
                    onChange={(e) => setRegisterForm({ ...registerForm, terms: e.target.checked })}
                    className="mt-0.5 accent-[#009C3B]"
                  />
                  <span className="text-xs text-white/50">
                    Li e aceito os{' '}
                    <button type="button" className="text-[#009C3B] hover:underline">Termos de Uso</button>{' '}
                    e a{' '}
                    <button type="button" className="text-[#009C3B] hover:underline">Política de Privacidade</button>
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading || !registerForm.terms}
                  className="w-full py-3 rounded-xl font-black text-white text-sm transition-all disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}
                >
                  {loading ? 'Criando conta...' : 'Criar conta grátis'}
                </button>
              </form>
            )}
          </div>

          <div className="px-6 pb-6">
            <p className="text-white/30 text-[10px] uppercase tracking-widest text-center mb-3">
              Acesso rápido para testes
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Comprador', email: 'comprador@teste.com', color: 'border-green-500/30 text-green-400 bg-green-500/10' },
                { label: 'Vendedor', email: 'vendedor@teste.com', color: 'border-amber-500/30 text-amber-400 bg-amber-500/10' },
                { label: 'Admin', email: 'admin@teste.com', color: 'border-blue-500/30 text-blue-400 bg-blue-500/10' },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => fillCredentials(item.email, '123456')}
                  className={`p-2 rounded-xl border text-center transition-all hover:scale-105 ${item.color}`}
                >
                  <p className="font-bold text-xs">{item.label}</p>
                  <p className="font-mono text-[9px] opacity-60">123456</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
